import fs from 'fs';
import path from 'path';
import AdmZip from 'adm-zip';

const projectRoot = process.cwd();
const outputDir = path.join(projectRoot, 'public', 'downloads');
const outputFile = path.join(outputDir, 'NovelKita.zip');

const EXCLUDED_DIRS = new Set([
  'node_modules',
  '.git',
  '.next',
  '.trunk',
  'dist',
  'public',
]);

const EXCLUDED_FILES = new Set([
  '.DS_Store',
  'Thumbs.db',
  'NovelKita.zip',
]);

const zip = new AdmZip();

function addToZip(fullPath) {
  const relativePath = path.relative(projectRoot, fullPath).replace(/\\/g, '/');
  const name = path.basename(fullPath);

  if (!relativePath || EXCLUDED_FILES.has(name)) return;

  let stats;
  try {
    stats = fs.statSync(fullPath);
  } catch {
    return;
  }

  if (stats.isDirectory()) {
    if (EXCLUDED_DIRS.has(name)) return;
    const children = fs.readdirSync(fullPath);
    for (const child of children) {
      addToZip(path.join(fullPath, child));
    }
    return;
  }

  try {
    const fileData = fs.readFileSync(fullPath);
    zip.addFile(relativePath, fileData);
  } catch {
    // Ignore unreadable files to keep zip generation resilient.
  }
}

fs.mkdirSync(outputDir, { recursive: true });
for (const item of fs.readdirSync(projectRoot)) {
  addToZip(path.join(projectRoot, item));
}
zip.writeZip(outputFile);
console.log(`Generated download bundle: ${outputFile}`);
