// One-off migration: rewrite Rx to the canonical section/item shape.
// Dry run by default; writes only with --apply (database mode only).
//
//   node scripts/migrateRx.mjs
//   node scripts/migrateRx.mjs --file assets/eOrdonnances.json
//   node scripts/migrateRx.mjs --apply

import mongoose from 'mongoose';
import { config } from 'dotenv';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { normalizeRx } from '../app/libs/rx.js';
import { rxSchema } from '../app/libs/validation/schemas.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, '..');
const SCRIPT_NAME = 'migrateRx';

const args = process.argv.slice(2);
let apply = false;
let file = null;
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--apply') apply = true;
  else if (args[i] === '--file') {
    file = args[++i];
    if (!file) {
      console.error('Missing path after --file');
      process.exit(1);
    }
  } else {
    console.error(`Unknown argument: ${args[i]}`);
    process.exit(1);
  }
}

if (apply && file) {
  console.error('--apply is only supported against the database, not with --file.');
  process.exit(1);
}

const redact = (url) => String(url).replace(/\/\/[^/@]*@/, '//<credentials>@');

const isSection = (value) =>
  Boolean(value) &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Array.isArray(value.items) &&
  'title' in value;

// Number of items that carry an `alternative`, in any container shape.
function countAlternativeItems(raw) {
  let count = 0;
  const visitItem = (item) => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return;
    if ('alternative' in item) {
      count++;
      const alternatives = Array.isArray(item.alternative) ? item.alternative : [item.alternative];
      alternatives.forEach(visitItem);
    }
  };
  const visitList = (list) => list.forEach(visitItem);

  if (raw == null) return 0;
  if (Array.isArray(raw)) {
    if (raw.every(isSection)) raw.forEach((section) => visitList(section.items));
    else visitList(raw);
  } else if (typeof raw === 'object') {
    for (const value of Object.values(raw)) visitList(Array.isArray(value) ? value : [value]);
  }
  return count;
}

function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every((key) => Object.prototype.hasOwnProperty.call(b, key) && deepEqual(a[key], b[key]));
}

const formatIssues = (error) =>
  error.issues
    .slice(0, 3)
    .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
    .join('; ');

async function loadDocuments() {
  if (file) {
    const docs = JSON.parse(readFileSync(file, 'utf8'));
    if (!Array.isArray(docs)) throw new Error('--file must contain an array of documents');
    return { docs, close: async () => {} };
  }

  config({ path: join(projectRoot, '.env') });
  if (!process.env.DB_URL) {
    console.error('DB_URL not found in .env');
    process.exit(1);
  }

  console.log('Connecting to MongoDB...');
  console.log('Using DB_URL:', redact(process.env.DB_URL));
  await mongoose.connect(process.env.DB_URL);

  // Imported after env is loaded, like scripts/createIndexes.mjs
  const Disease = (await import('../models/diseaseModel.js')).default;
  const docs = await Disease.find({}).lean();
  return {
    docs,
    close: async () => {
      await mongoose.connection.close();
    },
  };
}

async function run() {
  const source = await loadDocuments();
  const { docs } = source;

  try {
    let changedCount = 0;
    let skippedCount = 0;
    let failedCount = 0;
    let alternativesBefore = 0;
    let alternativesAfter = 0;
    let sectionsOk = true;
    const changes = [];
    const failures = [];

    for (const [index, doc] of docs.entries()) {
      const raw = doc?.Rx;
      alternativesBefore += countAlternativeItems(raw);

      if (raw == null) {
        skippedCount++;
        continue;
      }

      const next = normalizeRx(raw);
      alternativesAfter += countAlternativeItems(next);
      if (!Array.isArray(next) || !next.every(isSection)) sectionsOk = false;

      const parsed = rxSchema.safeParse(next);
      const label = doc?._id ?? doc?.disease?.name ?? `#${index}`;

      if (!parsed.success) {
        failedCount++;
        failures.push({ label, name: doc?.disease?.name, reason: formatIssues(parsed.error) });
        continue;
      }

      if (deepEqual(next, raw)) {
        skippedCount++;
      } else {
        changedCount++;
        changes.push({ doc, name: doc?.disease?.name, next });
      }
    }

    console.log(`\nMode: ${file ? `file ${file}` : 'database'}${apply ? ' (APPLY)' : ' (dry run, nothing written)'}`);
    console.log(`Items with alternative: before ${alternativesBefore}, after ${alternativesAfter}`);
    console.log(`Every Rx an array of sections: ${sectionsOk ? 'yes' : 'NO'}`);

    if (changes.length > 0) {
      console.log('\nDocuments to change:');
      for (const { name } of changes) console.log(`  ${name ?? '(no name)'}`);
    }

    if (failures.length > 0) {
      console.log('\nDocuments failing validation:');
      for (const { name, reason } of failures) console.log(`  ${name ?? '(no name)'}: ${reason}`);
    }

    console.log('\nSummary:');
    console.log(`  scanned: ${docs.length}`);
    console.log(`  changed: ${changedCount}`);
    console.log(`  skipped: ${skippedCount}`);
    console.log(`  failed: ${failedCount}`);

    if (!apply) {
      console.log('\nDry run complete. Re-run with --apply to write.');
      return 0;
    }

    if (failedCount > 0) {
      console.error('\nRefusing --apply: some documents failed validation. Nothing was written.');
      return 1;
    }

    if (changes.length === 0) {
      console.log('\nNothing to write.');
      return 0;
    }

    const stamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDir = join(projectRoot, 'backups');
    const backupPath = join(backupDir, `${SCRIPT_NAME}-${stamp}.json`);
    mkdirSync(backupDir, { recursive: true });
    writeFileSync(backupPath, JSON.stringify(changes.map(({ doc }) => doc), null, 2));
    console.log(`\nBackup written: ${backupPath}`);

    const Disease = (await import('../models/diseaseModel.js')).default;
    const result = await Disease.collection.bulkWrite(
      changes.map(({ doc, next }) => ({
        updateOne: {
          filter: { _id: doc._id },
          update: { $set: { Rx: next } },
        },
      })),
    );
    console.log(`Applied: ${result.modifiedCount} document(s) updated.`);
    return 0;
  } finally {
    await source.close();
  }
}

run()
  .then((code) => process.exit(code))
  .catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
  });
