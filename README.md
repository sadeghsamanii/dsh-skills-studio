# dsh-skills-studio

**English** | [Persian](README.fa.md)

List, create, edit, upload and delete DSH skills from the web UI — including `.zip` bundles with scripts and templates.

## Features

| Feature | What it does |
|---|---|
| Skill list | A dedicated panel (sidebar icon ✨ → Skills) with counters (skills, multi-file bundles, companion files, roots), search, and filtering by root |
| Edit | The whole `SKILL.md` — or any file inside a bundle — in a text editor, saved straight to disk |
| Upload `.md` | Installs a single-file skill |
| Upload `.zip` | Unpacks the archive, finds `SKILL.md`, and installs the skill folder with every script, template and companion file in the right structure; nested archives (`repo-main/my-skill/SKILL.md`) and multi-skill archives are supported |
| Create | A new skill from a name, description and instruction body |
| Delete | With confirmation — the whole folder for a bundle, the file for a single-file skill |
| Bundle files | Lists the files of each multi-file skill and opens any of them for editing |

## Requirements

| | |
|---|---|
| **DSH** | `0.2.x` — `engines.dsh` is `>=0.2.0 <0.3.0` (built and tested against `0.2.2-rc.5`) |
| **Node.js** | 18 or newer (whatever your DSH install already uses) |
| **npm packages** | none — the plugin ships zero dependencies |
| **Build step** | none — `lib/` is committed |
| **External service** | none — it edits files on the DSH host |

## Install

### Scripted (recommended)

From the repository root:

```bash
./install.sh --only dsh-skills-studio
```

```powershell
powershell -ExecutionPolicy Bypass -File install.ps1 -Only dsh-skills-studio
```

Both installers accept the same options:

| `install.sh` | `install.ps1` | Meaning |
|---|---|---|
| `--list` | `-List` | list the bundled plugins and exit |
| `--dry-run` | `-DryRun` | print what would change, change nothing |
| `--only a,b` | `-Only a,b` | install only the named plugin folders |
| `--profile web` | `-Profile web` | target profile (default: `web`, then `desktop`, then the first one found) |
| `--data ~/.dsh` | `-Data <path>` | DSH data directory |

The data directory is auto-detected as `$DSH_HOME` → `$DSH_DATA` → `~/.dsh` → `/home/dsh/.dsh`; on Windows `%USERPROFILE%\.dsh` → `%APPDATA%\dsh`.

Omit `--only` / `-Only` to install all seven plugins. Re-running is safe: a plugin that is already registered is left alone.

For each plugin the installer:

1. copies `packages/<folder>/` to `<dsh>/plugins/<folder>/`
2. links `<dsh>/profiles/<profile>/node_modules/<package-name>` to that folder (a symlink; on Windows it falls back to a junction, then to a plain copy)
3. inserts one block into `<dsh>/profiles/<profile>/cordis.patch.yml`, immediately **before** the `# reload-marker:` line

```yaml
- insert:
 - id: skills-studio
 name: dsh-skills-studio
```

`<dsh>` is `~/.dsh` on Linux/macOS and `%USERPROFILE%\.dsh` on Windows.

### Manual

1. **Copy** the folder into the DSH data directory:

```bash
cp -a packages/dsh-skills-studio ~/.dsh/plugins/
```

2. **Link** it into the profile so DSH resolves the package by name:

```bash
ln -s ~/.dsh/plugins/dsh-skills-studio ~/.dsh/profiles/web/node_modules/dsh-skills-studio
```

```powershell
New-Item -ItemType SymbolicLink `
 -Path "$env:USERPROFILE\.dsh\profiles\web\node_modules\dsh-skills-studio" `
 -Target "$env:USERPROFILE\.dsh\plugins\dsh-skills-studio"
```

3. **Register** it in `<dsh>/profiles/<profile>/cordis.patch.yml` — add the block shown above **before** the `# reload-marker:` line. The `id` must be unique: a duplicate `id` replaces the earlier block and breaks the configuration.

4. **Restart DSH.** The host half is loaded at startup.

### After installing

Restart DSH once. After that, **UI changes need no restart**: DSH serves plugin client bundles from disk, so a browser refresh is enough.

## Usage

- **Sidebar panel** — Skills, plus its main view. Search, filter by root, open a skill, edit and save.
- **Upload** — a `.md` file becomes a single-file skill; a `.zip` is unpacked and installed as a bundle.
- **Create** — name, description and body produce a new `SKILL.md`.
- **Delete** — removes the bundle folder or the single file, after confirmation.

New skills are installed into the first root, `<dsh>/skills`.

### Scanned roots

| Root | Path |
|---|---|
| My skills (install target) | `<dsh>/skills` |
| Project — `.agents` | `<project>/.agents/skills` |
| Project — `.dsh` | `<project>/.dsh/skills` |
| Agent configuration | `<agents home>/skills` (`~/.agents/skills` by default) |

`<project>` covers the process working directory, DSH's default working directory, and every registered workspace. Add more roots with the `projectRoots` key in this row's config:

```yaml
- id: skills-studio
 name: dsh-skills-studio
 config:
 projectRoots:
 - /srv/projects/other-repo
```

### HTTP API

All routes live under `/skills-studio/api`, behind the connection trust guard (a request without a valid browser session is rejected with `401/403`):

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/state` | roots plus the full skill list |
| `GET` | `/file?path=` | read one file |
| `GET` | `/files?path=` | list the files of a skill folder |
| `POST` | `/save` | save `{ path, content }` |
| `POST` | `/create` | create `{ name, description, body, kind }` |
| `POST` | `/delete` | delete `{ path }` |
| `POST` | `/install` | install `{ filename, data }` (base64 of a `.md` or `.zip`) |

**Path safety:** every read and write path is normalised with `resolve` and must stay inside one of the roots above, otherwise `403`. Paths inside an archive are sanitised against `../` and absolute paths. Requests are capped at 64 MB.

## Configuration

| Variable | Meaning |
|---|---|
| `DSH_HOME` | DSH data directory; defaults to `~/.dsh` (`%USERPROFILE%\.dsh` on Windows) |
| `DSH_AGENTS_HOME` | agents configuration directory; defaults to `~/.agents` |

Plus the optional `projectRoots` list in the plugin's `config` block (see above).

## Troubleshooting

1. **The panel does not appear.** Check that the `- insert:` block is present with `id: skills-studio` and `name: dsh-skills-studio`, that the symlink exists in `profiles/<profile>/node_modules/`, and that DSH was restarted.
2. **A request returns `403`.** The path resolves outside every configured root. Use a path inside one of the roots listed above, or add the directory through `projectRoots`.
3. **A `.zip` upload is rejected.** The archive must contain a `SKILL.md` (at the top level or inside a single wrapper folder). Archives larger than 64 MB are refused.
4. **A skill you installed in another tool does not show up.** That tool's directory is not one of the scanned roots — add it with `projectRoots`, then reload the panel.
5. **Saving appears to succeed but the skill is unchanged.** Make sure you are editing the file inside the skill root (not a symlink target outside it) and check that the DSH process can write to that directory.

## Notes and limitations

- **The UI is currently Persian (RTL).** Strings live in `src/client/index.js`.
- New skills always land in `<dsh>/skills`; the other roots are editable but are not install targets.
- Only `SKILL.md`-based skills are recognised.
- `lib/` is committed. If you edit `src/`, run `node build.mjs` (it writes `lib/index.js` and `lib/client.js`) and commit the output.

## License

[MIT](../../LICENSE)
