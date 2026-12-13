/**
 * dsh-skills-studio — host half.
 *
 * یک سرویس کوچک HTTP روی همان سرور وب DSH که مدیریت مهارت‌ها را برای رابط
 * کاربری فراهم می‌کند: فهرست، خواندن، ذخیره، ساخت، حذف و نصب آرشیو (md/zip).
 * همهٔ مسیرها با همان سپر اعتماد Connection محافظت می‌شوند و هیچ مسیری بیرون
 * از ریشه‌های شناخته‌شدهٔ مهارت قابل خواندن یا نوشتن نیست.
 */
import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { inflateRawSync } from 'node:zlib'

export const name = 'skills-studio'
export const inject = ['webServer', 'connection']

const ROUTE = '/skills-studio/api'
const MAX_BODY_BYTES = 64 * 1024 * 1024
const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** خطای HTTP با کد وضعیت و پیام فارسی. */
class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

/** ریشهٔ پروژه: نزدیک‌ترین جد دارای `.git` از پوشهٔ کاری جاری. */
function findProjectRoot(from) {
  let current = resolve(from)
  for (let depth = 0; depth < 40; depth += 1) {
    if (existsSync(join(current, '.git'))) return current
    const parent = dirname(current)
    if (parent === current) break
    current = parent
  }
  return resolve(from)
}

/** ریشه‌های مهارت، هم‌راستا با ترتیب provider فایل‌سیستم. */
function skillRoots(ctx, config) {
  const dshHome = process.env.DSH_HOME || join(homedir(), '.dsh')
  const agentsHome = process.env.DSH_AGENTS_HOME || join(homedir(), '.agents')
  const projectRoots = collectProjectRoots(ctx, config)
  const roots = [
    { id: 'user', label: 'مهارت‌های من', hint: '~/.dsh/skills', path: join(dshHome, 'skills'), writable: true },
  ]
  for (const projectRoot of projectRoots) {
    const short = basename(projectRoot)
    roots.push({
      id: `project-agents:${projectRoot}`,
      label: `${short} — .agents`,
      hint: `${short}/.agents/skills`,
      path: join(projectRoot, '.agents', 'skills'),
      writable: true,
    })
    roots.push({
      id: `project-dsh:${projectRoot}`,
      label: `${short} — .dsh`,
      hint: `${short}/.dsh/skills`,
      path: join(projectRoot, '.dsh', 'skills'),
      writable: true,
    })
  }
  roots.push({ id: 'user-agents', label: 'پیکربندی ایجنت‌ها', hint: '~/.agents/skills', path: join(agentsHome, 'skills'), writable: true })
  return { projectRoots, dshHome, roots }
}

/**
 * پوشه‌های پروژه‌ای که مهارت‌هایشان نمایش داده می‌شود: پوشهٔ کاری فرایند،
 * پوشهٔ کاری پیش‌فرض DSH، همهٔ Workspaceهای ثبت‌شده و هر مسیر دلخواه در config.
 * @param ctx - context پلاگین.
 * @param config - پیکربندی پلاگین.
 * @returns فهرست یکتای ریشه‌های پروژه.
 */
function collectProjectRoots(ctx, config) {
  const found = new Set()
  const push = value => {
    if (typeof value !== 'string' || value === '') return
    try {
      found.add(findProjectRoot(value))
    } catch {
      /* مسیر نامعتبر نادیده گرفته می‌شود */
    }
  }
  push(process.cwd())
  try {
    const workingDirectory = ctx.get?.('workingDirectory')
    push(workingDirectory?.defaultDirectory)
  } catch {
    /* سرویس در دسترس نیست */
  }
  try {
    const registry = ctx.get?.('workspaceRegistry')
    for (const workspace of registry?.list?.() ?? []) push(workspace?.path)
  } catch {
    /* سرویس در دسترس نیست */
  }
  for (const extra of config?.projectRoots ?? []) push(extra)
  return [...found]
}

/** ریشهٔ نصب پیش‌فرض برای مهارت‌های تازه. */
function installRoot(ctx, config) {
  return skillRoots(ctx, config).roots[0]
}

/** خواندن frontmatter ساده (کلیدهای سطح اول) و بدنه. */
export function parseFrontmatter(text) {
  const source = String(text ?? '')
  if (!source.startsWith('---')) return { data: null, body: source }
  const end = source.indexOf('\n---', 3)
  if (end === -1) return { data: null, body: source }
  const raw = source.slice(3, end).replace(/^\r?\n/, '')
  const body = source.slice(end + 4).replace(/^\r?\n/, '')
  const data = {}
  for (const line of raw.split(/\r?\n/)) {
    const match = /^([A-Za-z0-9_.-]+):\s*(.*)$/.exec(line)
    if (match === null) continue
    let value = match[2].trim()
    if (value.length > 1 && ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'")))) {
      value = value.slice(1, -1)
    }
    data[match[1]] = value
  }
  return { data, body }
}

/** تفسیر مقادیر بولی frontmatter. */
function boolValue(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback
  const text = String(value).trim().toLowerCase()
  if (['true', 'yes', 'on', '1'].includes(text)) return true
  if (['false', 'no', 'off', '0'].includes(text)) return false
  return fallback
}

/** فهرست فایل‌های یک پوشهٔ مهارت (حداکثر ۳ سطح، حداکثر ۲۰۰ فایل). */
async function listFiles(dir, prefix = '', out = [], depth = 0) {
  if (depth > 3 || out.length >= 200) return out
  let entries
  try {
    entries = await readdir(dir, { withFileTypes: true })
  } catch {
    return out
  }
  for (const entry of entries) {
    if (entry.name === '.git' || entry.name === 'node_modules' || entry.name === '__MACOSX') continue
    const relative = prefix === '' ? entry.name : `${prefix}/${entry.name}`
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      await listFiles(full, relative, out, depth + 1)
    } else if (entry.isFile()) {
      let size = 0
      try {
        size = (await stat(full)).size
      } catch {
        size = 0
      }
      out.push({ path: relative, size })
    }
    if (out.length >= 200) break
  }
  return out
}

/** پیمایش یک ریشه و ساخت فهرست مهارت‌ها. */
async function scanRoot(root) {
  const skills = []
  let entries
  try {
    entries = await readdir(root.path, { withFileTypes: true })
  } catch {
    return skills
  }
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue
    const full = join(root.path, entry.name)
    if (entry.isDirectory()) {
      const skillFile = join(full, 'SKILL.md')
      if (!existsSync(skillFile)) continue
      let text = ''
      try {
        text = await readFile(skillFile, 'utf8')
      } catch {
        text = ''
      }
      const { data } = parseFrontmatter(text)
      const files = await listFiles(full)
      let mtime = 0
      try {
        mtime = (await stat(skillFile)).mtimeMs
      } catch {
        mtime = 0
      }
      skills.push({
        kind: 'bundle',
        name: (data?.name || entry.name).trim(),
        description: (data?.description || '').trim(),
        whenToUse: (data?.whenToUse || '').trim(),
        path: skillFile,
        dir: full,
        rootId: root.id,
        rootLabel: root.label,
        files: files.length,
        fileList: files,
        mtime,
        modelInvocable: !boolValue(data?.['disable-model-invocation'], false),
        userInvocable: boolValue(data?.['user-invocable'], true),
        valid: Boolean(data?.name && data?.description),
      })
    } else if (entry.name.toLowerCase().endsWith('.md')) {
      let text = ''
      try {
        text = await readFile(full, 'utf8')
      } catch {
        text = ''
      }
      const { data } = parseFrontmatter(text)
      if (data === null) continue
      let mtime = 0
      try {
        mtime = (await stat(full)).mtimeMs
      } catch {
        mtime = 0
      }
      skills.push({
        kind: 'file',
        name: (data.name || basename(entry.name, '.md')).trim(),
        description: (data.description || '').trim(),
        whenToUse: (data.whenToUse || '').trim(),
        path: full,
        dir: root.path,
        rootId: root.id,
        rootLabel: root.label,
        files: 1,
        fileList: [{ path: entry.name, size: 0 }],
        mtime,
        modelInvocable: !boolValue(data['disable-model-invocation'], false),
        userInvocable: boolValue(data['user-invocable'], true),
        valid: Boolean(data.name && data.description),
      })
    }
  }
  return skills
}

/** فهرست کامل و مرتب مهارت‌ها از همهٔ ریشه‌ها. */
async function scanAll(ctx, config) {
  const { roots, projectRoots, dshHome } = skillRoots(ctx, config)
  const all = []
  for (const root of roots) {
    const skills = await scanRoot(root)
    all.push(...skills)
  }
  all.sort((a, b) => a.name.localeCompare(b.name, 'fa'))
  return {
    roots: roots.map(root => ({ ...root, exists: existsSync(root.path) })),
    skills: all,
    projectRoots,
    dshHome,
  }
}

/** اطمینان از اینکه مسیر داخل یکی از ریشه‌های مجاز است. */
function assertInside(target, ctx, config) {
  const absolute = resolve(String(target ?? ''))
  const { roots } = skillRoots(ctx, config)
  for (const root of roots) {
    const base = resolve(root.path)
    if (absolute === base || absolute.startsWith(base + sep)) return { absolute, root }
  }
  throw new HttpError(403, 'این مسیر بیرون از پوشه‌های مجاز مهارت است.')
}

/** خواندن بدنهٔ درخواست به‌صورت JSON با سقف حجم. */
async function readJson(req) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY_BYTES) throw new HttpError(413, 'حجم درخواست بیش از حد مجاز است.')
    chunks.push(chunk)
  }
  if (size === 0) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new HttpError(400, 'بدنهٔ درخواست JSON معتبر نیست.')
  }
}

/** ساخت متن کامل یک مهارت تازه. */
function composeSkill(name, description, body) {
  const safeDescription = String(description ?? '').replace(/\r?\n/g, ' ').trim()
  const safeBody = String(body ?? '').replace(/^\s+/, '')
  return `---\nname: ${name}\ndescription: ${safeDescription}\n---\n\n${safeBody}${safeBody.endsWith('\n') ? '' : '\n'}`
}

/** پاک‌سازی مسیرهای داخل آرشیو (جلوگیری از path traversal). */
function safeArchivePath(entryName) {
  const normalized = String(entryName).replaceAll('\\', '/').replace(/^\.\//, '')
  if (normalized.startsWith('/') || /^[A-Za-z]:/.test(normalized)) return null
  const parts = normalized.split('/').filter(part => part !== '' && part !== '.')
  if (parts.length === 0 || parts.includes('..')) return null
  return parts.join('/')
}

/**
 * خواندن یک آرشیو ZIP در حافظه: پیمایش End Of Central Directory، سپس هر
 * ورودی از Central Directory و باز کردن دادهٔ فشرده با zlib.
 * @param {Buffer} buffer - بایت‌های فایل zip.
 * @returns {Array<{ name: string, data: Buffer }>} ورودی‌های فایل (بدون پوشه‌ها).
 */
export function readZip(buffer) {
  const EOCD_SIGNATURE = 0x06054b50
  const CENTRAL_SIGNATURE = 0x02014b50
  const LOCAL_SIGNATURE = 0x04034b50

  let eocd = -1
  const lowest = Math.max(0, buffer.length - 66_000)
  for (let index = buffer.length - 22; index >= lowest; index -= 1) {
    if (buffer.readUInt32LE(index) === EOCD_SIGNATURE) {
      eocd = index
      break
    }
  }
  if (eocd === -1) throw new HttpError(400, 'این فایل یک آرشیو ZIP معتبر نیست.')

  const entryCount = buffer.readUInt16LE(eocd + 10)
  let pointer = buffer.readUInt32LE(eocd + 16)
  const files = []

  for (let index = 0; index < entryCount; index += 1) {
    if (pointer + 46 > buffer.length || buffer.readUInt32LE(pointer) !== CENTRAL_SIGNATURE) {
      throw new HttpError(400, 'ساختار فهرست مرکزی آرشیو خراب است.')
    }
    const method = buffer.readUInt16LE(pointer + 10)
    const compressedSize = buffer.readUInt32LE(pointer + 20)
    const uncompressedSize = buffer.readUInt32LE(pointer + 24)
    const nameLength = buffer.readUInt16LE(pointer + 28)
    const extraLength = buffer.readUInt16LE(pointer + 30)
    const commentLength = buffer.readUInt16LE(pointer + 32)
    const localOffset = buffer.readUInt32LE(pointer + 42)
    const rawName = buffer.toString('utf8', pointer + 46, pointer + 46 + nameLength)
    pointer += 46 + nameLength + extraLength + commentLength

    if (rawName.endsWith('/')) continue
    if (compressedSize === 0xffffffff || localOffset === 0xffffffff) {
      throw new HttpError(400, 'آرشیوهای ZIP64 پشتیبانی نمی‌شوند؛ آرشیو را بدون ZIP64 بسازید.')
    }
    if (localOffset + 30 > buffer.length || buffer.readUInt32LE(localOffset) !== LOCAL_SIGNATURE) {
      throw new HttpError(400, 'سرصفحهٔ محلی یکی از فایل‌های آرشیو خراب است.')
    }
    const localNameLength = buffer.readUInt16LE(localOffset + 26)
    const localExtraLength = buffer.readUInt16LE(localOffset + 28)
    const dataStart = localOffset + 30 + localNameLength + localExtraLength
    const raw = buffer.subarray(dataStart, dataStart + compressedSize)

    let data
    if (method === 0) {
      data = Buffer.from(raw)
    } else if (method === 8) {
      try {
        data = inflateRawSync(raw)
      } catch (error) {
        throw new HttpError(400, `باز کردن فایل «${rawName}» ناموفق بود: ${error instanceof Error ? error.message : String(error)}`)
      }
    } else {
      throw new HttpError(400, `روش فشرده‌سازی ${method} در آرشیو پشتیبانی نمی‌شود.`)
    }
    if (uncompressedSize !== 0 && data.length !== uncompressedSize) {
      throw new HttpError(400, `اندازهٔ فایل «${rawName}» با فهرست آرشیو نمی‌خواند.`)
    }
    files.push({ name: rawName, data })
  }
  return files
}

/** نصب یک بستهٔ مهارت (پوشه) در ریشهٔ مقصد. */
async function installBundle(targetRoot, dirName, files) {
  const targetDir = join(targetRoot, dirName)
  const existed = existsSync(targetDir)
  if (existed) await rm(targetDir, { recursive: true, force: true })
  for (const [relative, bytes] of files) {
    const target = join(targetDir, ...relative.split('/'))
    if (!resolve(target).startsWith(resolve(targetDir) + sep) && resolve(target) !== resolve(targetDir)) {
      throw new HttpError(400, 'مسیر غیرمجاز در آرشیو.')
    }
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, Buffer.from(bytes))
  }
  return { dir: targetDir, existed }
}

/** استخراج و نصب آرشیو ZIP یا فایل MD. */
async function installArchive(filename, base64, ctx, config) {
  const root = installRoot(ctx, config)
  await mkdir(root.path, { recursive: true })
  const buffer = Buffer.from(String(base64 ?? ''), 'base64')
  if (buffer.length === 0) throw new HttpError(400, 'فایل ارسالی خالی است.')
  const lower = String(filename ?? '').toLowerCase()

  if (lower.endsWith('.md')) {
    const text = buffer.toString('utf8')
    const { data } = parseFrontmatter(text)
    const rawName = data?.name || basename(String(filename), '.md')
    const skillName = String(rawName).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    if (!NAME_PATTERN.test(skillName)) throw new HttpError(400, 'نام مهارت باید با حروف کوچک انگلیسی و خط تیره باشد.')
    const target = join(root.path, `${skillName}.md`)
    const existed = existsSync(target)
    await writeFile(target, text)
    return { installed: [{ name: skillName, kind: 'file', path: target, files: 1, existed }], root: root.path }
  }

  if (!lower.endsWith('.zip')) {
    throw new HttpError(400, 'فقط فایل‌های .md یا .zip پشتیبانی می‌شوند.')
  }

  let unzipped
  try {
    unzipped = readZip(buffer)
  } catch (error) {
    if (error instanceof HttpError) throw error
    throw new HttpError(400, `آرشیو ZIP خوانده نشد: ${error instanceof Error ? error.message : String(error)}`)
  }

  const entries = []
  for (const file of unzipped) {
    if (file.name.startsWith('__MACOSX/') || file.name.endsWith('.DS_Store')) continue
    const safe = safeArchivePath(file.name)
    if (safe === null) continue
    entries.push([safe, file.data])
  }
  if (entries.length === 0) throw new HttpError(400, 'آرشیو خالی است.')

  // گروه‌بندی بر اساس نزدیک‌ترین SKILL.md
  const prefixes = [...new Set(entries
    .map(([relative]) => {
      const parts = relative.split('/')
      const index = parts.findIndex(part => part.toLowerCase() === 'skill.md')
      return index === -1 ? null : parts.slice(0, index).join('/')
    })
    .filter(prefix => prefix !== null))].sort((a, b) => b.length - a.length)

  const bundles = new Map()
  const flatMarkdown = []
  for (const [relative, bytes] of entries) {
    let matched
    for (const prefix of prefixes) {
      if (prefix === '') continue
      if (relative === `${prefix}/SKILL.md` || relative.startsWith(`${prefix}/`)) {
        matched = prefix
        break
      }
    }
    if (matched === undefined && prefixes.includes('')) matched = ''
    if (matched === undefined) {
      if (relative.split('/').length === 1 && relative.toLowerCase().endsWith('.md')) flatMarkdown.push([relative, bytes])
      continue
    }
    const inner = matched === '' ? relative : relative.slice(matched.length + 1)
    if (!bundles.has(matched)) bundles.set(matched, [])
    bundles.get(matched).push([inner, bytes])
  }

  const installed = []
  for (const [prefix, files] of bundles) {
    const skillEntry = files.find(([relative]) => relative.toLowerCase() === 'skill.md')
    const text = skillEntry === undefined ? '' : Buffer.from(skillEntry[1]).toString('utf8')
    const { data } = parseFrontmatter(text)
    const fallback = prefix === '' ? basename(String(filename), '.zip') : basename(prefix)
    const rawName = data?.name || fallback
    const skillName = String(rawName).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    if (!NAME_PATTERN.test(skillName)) throw new HttpError(400, `نام مهارت «${rawName}» معتبر نیست.`)
    const result = await installBundle(root.path, skillName, files)
    installed.push({ name: skillName, kind: 'bundle', path: join(result.dir, 'SKILL.md'), dir: result.dir, files: files.length, existed: result.existed })
  }

  for (const [relative, bytes] of flatMarkdown) {
    const text = Buffer.from(bytes).toString('utf8')
    const { data } = parseFrontmatter(text)
    const rawName = data?.name || basename(relative, '.md')
    const skillName = String(rawName).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    if (!NAME_PATTERN.test(skillName)) continue
    const target = join(root.path, `${skillName}.md`)
    const existed = existsSync(target)
    await writeFile(target, text)
    installed.push({ name: skillName, kind: 'file', path: target, files: 1, existed })
  }

  if (installed.length === 0) {
    throw new HttpError(400, 'در آرشیو هیچ SKILL.md یا فایل مهارت تکی پیدا نشد.')
  }
  return { installed, root: root.path }
}

/** مسیریابی و پاسخ‌دهی. */
async function handle(ctx, config, req, res) {
  const rejection = ctx.connection.requestRejection({ headers: req.headers })
  if (rejection !== undefined) {
    res.writeHead(rejection, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    res.end(JSON.stringify({ error: 'دسترسی به این سرویس مجاز نیست.' }))
    return
  }

  const url = new URL(req.url ?? '/', 'http://localhost')
  const route = url.pathname.slice(ROUTE.length) || '/'
  const method = req.method ?? 'GET'

  const send = (status, payload) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
    res.end(JSON.stringify(payload))
  }

  try {
    if (method === 'GET' && (route === '/state' || route === '/')) {
      send(200, await scanAll(ctx, config))
      return
    }
    if (method === 'GET' && route === '/file') {
      const target = url.searchParams.get('path') ?? ''
      const { absolute } = assertInside(target, ctx, config)
      let content
      try {
        content = await readFile(absolute, 'utf8')
      } catch {
        throw new HttpError(404, 'این فایل پیدا نشد.')
      }
      send(200, { path: absolute, content })
      return
    }
    if (method === 'POST' && route === '/save') {
      const body = await readJson(req)
      const { absolute } = assertInside(body.path, ctx, config)
      if (typeof body.content !== 'string') throw new HttpError(400, 'محتوای فایل ارسال نشده است.')
      await mkdir(dirname(absolute), { recursive: true })
      await writeFile(absolute, body.content, 'utf8')
      send(200, { ok: true, path: absolute })
      return
    }
    if (method === 'POST' && route === '/create') {
      const body = await readJson(req)
      const skillName = String(body.name ?? '').trim()
      if (!NAME_PATTERN.test(skillName)) {
        throw new HttpError(400, 'نام مهارت باید فقط حروف کوچک انگلیسی، رقم و خط تیره باشد (مثل my-skill).')
      }
      if (!String(body.description ?? '').trim()) throw new HttpError(400, 'توضیح مهارت الزامی است.')
      const root = installRoot(ctx, config)
      await mkdir(root.path, { recursive: true })
      const content = composeSkill(skillName, body.description, body.body)
      const kind = body.kind === 'file' ? 'file' : 'bundle'
      const target = kind === 'file' ? join(root.path, `${skillName}.md`) : join(root.path, skillName, 'SKILL.md')
      if (existsSync(target)) throw new HttpError(409, 'مهارتی با این نام از قبل وجود دارد.')
      await mkdir(dirname(target), { recursive: true })
      await writeFile(target, content, 'utf8')
      send(200, { ok: true, path: target, name: skillName, kind })
      return
    }
    if (method === 'POST' && route === '/delete') {
      const body = await readJson(req)
      const { absolute } = assertInside(body.path)
      if (!existsSync(absolute)) throw new HttpError(404, 'این مهارت پیدا نشد.')
      const info = await stat(absolute)
      if (info.isDirectory()) {
        await rm(absolute, { recursive: true, force: true })
      } else if (basename(absolute).toLowerCase() === 'skill.md') {
        await rm(dirname(absolute), { recursive: true, force: true })
      } else {
        await rm(absolute, { force: true })
      }
      send(200, { ok: true })
      return
    }
    if (method === 'POST' && route === '/install') {
      const body = await readJson(req)
      const result = await installArchive(body.filename, body.data, ctx, config)
      send(200, { ok: true, ...result })
      return
    }
    if (method === 'GET' && route === '/files') {
      const target = url.searchParams.get('path') ?? ''
      const { absolute } = assertInside(target)
      const info = await stat(absolute).catch(() => null)
      const dir = info !== null && info.isDirectory() ? absolute : dirname(absolute)
      send(200, { dir, files: await listFiles(dir) })
      return
    }
    throw new HttpError(404, 'این مسیر وجود ندارد.')
  } catch (error) {
    const status = error instanceof HttpError ? error.status : 500
    if (status === 500) ctx.logger?.warn?.('skills-studio: %s', error instanceof Error ? error.stack : String(error))
    send(status, { error: error instanceof Error ? error.message : 'خطای ناشناخته' })
  }
}

/**
 * ثبت مسیر HTTP مدیریت مهارت‌ها روی سرور وب همین Host.
 * @param ctx - context پلاگین.
 * @param config - پیکربندی اختیاری؛ `projectRoots` مسیرهای پروژهٔ بیشتری را اسکن می‌کند.
 */
export function apply(ctx, config) {
  ctx.effect(
    () => ctx.webServer.register({ kind: 'prefix', path: ROUTE, handler: (req, res) => handle(ctx, config, req, res) }),
    'skills-studio: routes',
  )
}
