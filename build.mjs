/**
 * ساخت هر دو نیمهٔ پلاگین بدون هیچ وابستگی بیرونی.
 *
 * - نیمهٔ Host: همان فایل ESM است و فقط کپی می‌شود (فقط از ماژول‌های داخلی Node استفاده می‌کند).
 * - نیمهٔ مرورگر: به قالب lazy-CJS سیستم ماژول کلاینت DSH پیچیده می‌شود
 *   (`window.__ModuleLoader__.load({ id, factory })`) و `import`/`export` آن
 *   به `require`/`exports` تبدیل می‌شود.
 */
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = join(here, 'lib')
const PACKAGE_NAME = 'dsh-skills-studio'

await mkdir(outDir, { recursive: true })

// ── نیمهٔ Host ────────────────────────────────────────────────────────────
const hostSource = await readFile(join(here, 'src/host/index.js'), 'utf8')
await writeFile(join(outDir, 'index.js'), hostSource, 'utf8')

// ── نیمهٔ مرورگر ──────────────────────────────────────────────────────────
let client = await readFile(join(here, 'src/client/index.js'), 'utf8')

// دیکشنری‌های locale: این بیلد تک‌فایلی است، پس dict.js را عیناً داخل باندل
// تزریق می‌کنیم (هیچ fetch یا فایل دوم در زمان اجرا وجود ندارد).
let dict = await readFile(join(here, 'src/client/dict.js'), 'utf8')
dict = dict.replace(/^export\s+/gm, '')
if (/^\s*(import|export)\s/m.test(dict)) {
  throw new Error('dict.js still contains an ESM statement after stripping exports')
}

const DICT_IMPORT = /^import \{ EN_DICT, FA_DICT, AR_DICT \} from '\.\/dict\.js'\s*$/m
if (!DICT_IMPORT.test(client)) {
  throw new Error("client source does not import './dict.js'; cannot inline the dictionaries")
}
client = client.replace(DICT_IMPORT, () => dict)

client = client.replace(
  /^import React, \{([^}]+)\} from 'react'\s*$/m,
  (_match, names) => `const React = require('react')\nconst {${names}} = React`,
)

const exported = []
client = client.replace(/^export (const|function|class) ([A-Za-z0-9_$]+)/gm, (_match, kind, name) => {
  exported.push(name)
  return `${kind} ${name}`
})

if (/^\s*(import|export)\s/m.test(client)) {
  throw new Error('client bundle still contains an ESM statement; the wrapper would be invalid')
}

const body = [
  `window.__ModuleLoader__.load({id:${JSON.stringify(PACKAGE_NAME)},factory:require=>{`,
  'var module={exports:{}};var exports=module.exports;',
  client,
  ...exported.map(name => `exports.${name}=${name};`),
  'return module.exports}});',
].join('\n')

await writeFile(join(outDir, 'client.js'), body, 'utf8')

// فایل JSX قدیمی حذف می‌شود تا منبع حقیقت یکی بماند.
await rm(join(here, 'src/client/index.jsx'), { force: true })

console.log(`built lib/index.js and lib/client.js (exports: ${exported.join(', ')})`)
