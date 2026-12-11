#!/usr/bin/env node
// Scaffold a new film project from the starter template.
//   node new-project.mjs <targetDir> [--style starter]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const target = path.resolve(args[0] || 'my-film');
const style = (args.includes('--style') ? args[args.indexOf('--style') + 1] : 'starter') || 'starter';
const src = path.join(here, '..', 'assets', style);

if (!fs.existsSync(src)) { console.error('error: template not found: ' + src); process.exit(1); }
if (fs.existsSync(target) && fs.readdirSync(target).length) {
  console.error('error: target exists and is not empty: ' + target); process.exit(1);
}
fs.mkdirSync(target, { recursive: true });
fs.cpSync(src, target, { recursive: true });

console.log(`created ${target} from template "${style}"`);
console.log('\nnext:');
console.log(`  node "${path.join(here, 'doctor.mjs')}"            # check ffmpeg + browser`);
console.log(`  # edit ${path.join(target, 'film.js')} then:`);
console.log(`  node "${path.join(here, 'render-html.mjs')}" "${target}" --duration 3 --scale 0.5`);
