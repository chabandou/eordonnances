// Puts Rx back the way a backup has it. Dry run by default; writes only with --apply.
//
//   node scripts/restoreRx.mjs backups/<file>.ejson
//   node scripts/restoreRx.mjs backups/<file>.ejson --apply
//
// Only documents still in the state the migration left them are restored, so a prescription
// edited since then is never overwritten.

import mongoose from 'mongoose';
import { config } from 'dotenv';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { isDeepStrictEqual } from 'util';
import { normalizeRx } from '../app/libs/rx.js';

const projectRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const apply = args.includes('--apply');
const [file, ...rest] = args.filter((arg) => arg !== '--apply');
if (!file || rest.length) {
  console.error('Usage: node scripts/restoreRx.mjs <backup.ejson> [--apply]');
  process.exit(1);
}

const { EJSON } = mongoose.mongo.BSON;
const text = readFileSync(file, 'utf8');
const plain = EJSON.parse(text); // for comparing
const typed = EJSON.parse(text, { relaxed: false }); // for writing, keeps BSON types

config({ path: join(projectRoot, '.env') });
if (!process.env.DB_URL) {
  console.error('DB_URL not found in .env');
  process.exit(1);
}
await mongoose.connect(process.env.DB_URL, { autoIndex: false, autoCreate: false });

try {
  const collection = mongoose.connection.db.collection('diseases');
  const current = new Map((await collection.find({}).toArray()).map((d) => [String(d._id), d]));
  const tally = { restorable: 0, alreadyOriginal: 0, changedSince: [], missing: 0 };
  const writes = [];

  plain.forEach((saved, index) => {
    const now = current.get(String(saved._id));
    if (!now) tally.missing++;
    else if (isDeepStrictEqual(now.Rx, saved.Rx)) tally.alreadyOriginal++;
    else if (isDeepStrictEqual(now.Rx, normalizeRx(saved.Rx))) {
      tally.restorable++;
      writes.push({ updateOne: { filter: { _id: typed[index]._id }, update: { $set: { Rx: typed[index].Rx } } } });
    } else tally.changedSince.push(saved.disease?.name);
  });

  console.log(tally);
  if (!apply) console.log('Dry run, nothing written. Re-run with --apply to restore.');
  else if (writes.length) console.log(`Restored: ${(await collection.bulkWrite(writes)).modifiedCount}`);
  else console.log('Nothing to restore.');
} finally {
  await mongoose.connection.close();
}
