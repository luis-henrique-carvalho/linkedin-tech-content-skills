#!/usr/bin/env node
/**
 * Standalone CLI for linkedin-tech-content-skills Starter Kit.
 * Commands: check | lint | render | icons | context
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { lintPost, lintSourcesFile, lintVisualHtml, loadEditorialContext } from './editorial.mjs';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const IGNORED_DIRS = new Set(['.git', '.venv', 'node_modules', '__pycache__']);
const STRAY_PREVIEW_RE = /(?:-(?:preview|mobile-390)|^slide-\d+)\.png$/i;

function parseFlags(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positionals.push(a);
    }
  }
  return { positionals, flags };
}

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

function runUvMedia(subArgs) {
  const res = spawnSync('uv', ['run', 'python', path.join(ROOT_DIR, 'scripts', 'media.py'), ...subArgs], {
    cwd: ROOT_DIR,
    stdio: 'inherit',
  });
  if (res.status !== 0) {
    process.exit(res.status || 1);
  }
}

function runCheck() {
  const problems = [];
  const allFiles = walkFiles(ROOT_DIR);

  for (const file of allFiles) {
    const rel = path.relative(ROOT_DIR, file);
    if (STRAY_PREVIEW_RE.test(path.basename(file))) {
      problems.push(`Preview PNG proibido no workspace (mantenha apenas em $TMPDIR): ${rel}`);
    }
  }

  const draftsDir = path.join(ROOT_DIR, 'rascunhos');
  const draftFiles = walkFiles(draftsDir);
  let checkedDrafts = 0;

  for (const file of draftFiles) {
    const base = path.basename(file);
    const rel = path.relative(ROOT_DIR, file);
    if (base === 'fontes.md') {
      const res = lintSourcesFile(fs.readFileSync(file, 'utf8'));
      if (!res.ok) problems.push(`${rel}: ${res.errors.join('; ')}`);
    } else if (base.endsWith('.md') && base.toLowerCase() !== 'readme.md') {
      checkedDrafts++;
      const res = lintPost(fs.readFileSync(file, 'utf8'), { hasMedia: true });
      if (!res.ok) problems.push(`${rel}: ${res.errors.join('; ')}`);
    } else if (base.endsWith('.html')) {
      const res = lintVisualHtml(fs.readFileSync(file, 'utf8'), { strictLegibility: true });
      if (!res.ok) problems.push(`${rel}: ${res.errors.join('; ')}`);
    }
  }

  if (problems.length) {
    for (const p of problems) console.error('ERROR:', p);
    process.exit(1);
  }

  const refsCount = walkFiles(path.join(ROOT_DIR, 'referencias')).filter((f) => f.endsWith('.md')).length;
  console.log(`CHECK PASS (${checkedDrafts} drafts, ${refsCount} refs, 0 stray previews)`);
}

function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (!cmd || cmd === '-h' || cmd === '--help') {
    console.log(
      [
        'Usage: node src/cli.mjs <command> [options]',
        '',
        'Commands:',
        '  check                          Validate drafts, fontes.md, HTML visuals, and zero stray PNGs',
        '  lint <file.md|file.html>       Run editorial, fontes.md, or visual gate on a single file',
        '  render <html_path> [out] ...   Render GIF/MP4/PDF via uv+media.py with previews in $TMPDIR',
        '  icons <names...>               Download SVG icons into assets/icons/ via Iconify',
        '  context                        Emit editorial context JSON from perfil/README.md',
      ].join('\n'),
    );
    return;
  }

  const { positionals, flags } = parseFlags(rest);

  if (cmd === 'check') {
    runCheck();
    return;
  }

  if (cmd === 'lint') {
    const target = positionals[0];
    if (!target) throw new Error('Pass a .md or .html file to lint.');
    const abs = path.resolve(ROOT_DIR, target);
    const content = fs.readFileSync(abs, 'utf8');
    const result = abs.endsWith('.html')
      ? lintVisualHtml(content, {
          isPublished: Boolean(flags.published),
          strictLegibility: Boolean(flags.strict),
        })
      : path.basename(abs) === 'fontes.md'
        ? lintSourcesFile(content)
        : lintPost(content, {
            hasMedia: !flags['no-media'],
            isPublished: Boolean(flags.published),
          });
    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) process.exit(1);
    return;
  }

  if (cmd === 'render') {
    runUvMedia(['render', ...rest]);
    return;
  }

  if (cmd === 'icons') {
    runUvMedia(['icons', ...rest]);
    return;
  }

  if (cmd === 'context') {
    console.log(JSON.stringify(loadEditorialContext(ROOT_DIR), null, 2));
    return;
  }

  throw new Error(`Unknown command: ${cmd}`);
}

main();
