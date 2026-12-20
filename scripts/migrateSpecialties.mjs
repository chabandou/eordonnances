// One-off migration: rewrite disease.specialty to its canonical name.
// Dry run by default; writes only with --apply (database mode only).
//
//   node scripts/migrateSpecialties.mjs
//   node scripts/migrateSpecialties.mjs --file assets/eOrdonnances.json
//   node scripts/migrateSpecialties.mjs --apply

import mongoose from 'mongoose';
import { config } from 'dotenv';
import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { canonicalSpecialty, SPECIALTY_NAMES } from '../app/libs/specialties.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, '..');
const SCRIPT_NAME = 'migrateSpecialties';
const VALID = new Set(SPECIALTY_NAMES);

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

// Returns { next, changed, unmapped, reason }. Invalid documents keep their
// original value (`next === value`) and are never written.
function planSpecialty(value) {
  if (typeof value === 'string') {
    const canonical = canonicalSpecialty(value);
    if (!canonical) return { next: value, changed: false, unmapped: [value], reason: 'unmapped value' };
    return { next: canonical, changed: canonical !== value, unmapped: [], reason: null };
  }

  if (Array.isArray(value)) {
    const unmapped = [];
    const mapped = [];
    for (const item of value) {
      const canonical = canonicalSpecialty(item);
      if (!canonical) {
        unmapped.push(typeof item === 'string' ? item : JSON.stringify(item));
      } else if (!mapped.includes(canonical)) {
        mapped.push(canonical);
      }
    }
    if (unmapped.length > 0) return { next: value, changed: false, unmapped, reason: 'unmapped value' };
    if (mapped.length === 0) return { next: value, changed: false, unmapped, reason: 'empty specialty array' };
    const changed = mapped.length !== value.length || mapped.some((v, i) => v !== value[i]);
    return { next: mapped, changed, unmapped: [], reason: null };
  }

  return { next: value, changed: false, unmapped: [], reason: 'specialty missing or not a string/array' };
}

const countValues = (counts, value) => {
  const items = Array.isArray(value) ? value : [value];
  for (const item of items) {
    const key = typeof item === 'string' ? item : JSON.stringify(item);
    counts.set(key, (counts.get(key) || 0) + 1);
  }
};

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
    const changes = [];
    const failures = [];
    const beforeCounts = new Map();
    const afterCounts = new Map();
    const unmappedCounts = new Map();

    docs.forEach((doc, index) => {
      const value = doc?.disease?.specialty;
      countValues(beforeCounts, value);
      const plan = planSpecialty(value);
      countValues(afterCounts, plan.next);

      for (const bad of plan.unmapped) {
        unmappedCounts.set(bad, (unmappedCounts.get(bad) || 0) + 1);
      }

      const label = doc?._id ?? doc?.disease?.name ?? `#${index}`;
      if (plan.reason) {
        failedCount++;
        failures.push({ label, name: doc?.disease?.name, reason: plan.reason, value });
      } else if (plan.changed) {
        changedCount++;
        changes.push({ doc, label, name: doc?.disease?.name, next: plan.next, value });
      } else {
        skippedCount++;
      }
    });

    console.log(`\nMode: ${file ? `file ${file}` : 'database'}${apply ? ' (APPLY)' : ' (dry run, nothing written)'}`);

    console.log('\nDistinct values with counts (before -> after):');
    for (const [raw, count] of [...beforeCounts.entries()].sort((a, b) => a[0].localeCompare(b[0], 'fr'))) {
      const canonical = canonicalSpecialty(raw);
      console.log(`  ${raw} (${count}) -> ${canonical ?? 'UNMAPPED'}`);
    }

    console.log('\nAfter distinct values with counts:');
    for (const [raw, count] of [...afterCounts.entries()].sort((a, b) => a[0].localeCompare(b[0], 'fr'))) {
      console.log(`  ${raw} (${count})`);
    }

    if (unmappedCounts.size > 0) {
      console.log('\nUnmapped values (left untouched):');
      for (const [value, count] of unmappedCounts) console.log(`  ${value} (${count})`);
    }

    if (changes.length > 0) {
      console.log('\nDocuments to change:');
      for (const { name, value, next } of changes) {
        console.log(`  ${name ?? '(no name)'}: ${JSON.stringify(value)} -> ${JSON.stringify(next)}`);
      }
    }

    if (failures.length > 0) {
      console.log('\nDocuments failing validation:');
      for (const { name, reason, value } of failures) {
        console.log(`  ${name ?? '(no name)'}: ${reason} ${JSON.stringify(value)}`);
      }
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
          update: { $set: { 'disease.specialty': next } },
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
