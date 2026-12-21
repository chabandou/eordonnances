// Run this script once to create database indexes
// This will make queries 10-100x faster!

import mongoose from 'mongoose';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { FR_COLLATION } from '../app/libs/collation.js';

// Get the directory name in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env file
config({ path: join(__dirname, '..', '.env') });

// Verify DB_URL is loaded
if (!process.env.DB_URL) {
  console.error('❌ Error: DB_URL environment variable not found in .env file');
  console.error('Please make sure you have a .env file with DB_URL=your_mongodb_connection_string');
  process.exit(1);
}

// Import Disease model after env is loaded
const Disease = (await import('../models/diseaseModel.js')).default;

const UNUSED_INDEXES = [
  'disease_name_text',
  'disease_specialty',
  'specialty_name_compound',
  'rx_index',
];

async function createIndexes() {
  try {
    console.log('Connecting to MongoDB...');
    console.log('Using DB_URL:', process.env.DB_URL.replace(/\/\/[^/@]*@/, '//<credentials>@'));

    await mongoose.connect(process.env.DB_URL);
    console.log('✅ Connected to MongoDB');

    // Check duplicate names under the same collation as the unique index before creating
    // anything. Never delete data; the owner resolves duplicates and re-runs this script.
    const duplicates = await Disease.aggregate([
      { $group: { _id: '$disease.name', count: { $sum: 1 }, ids: { $push: '$_id' } } },
      { $match: { count: { $gt: 1 } } },
      { $sort: { _id: 1 } },
    ]).collation(FR_COLLATION);

    if (duplicates.length > 0) {
      console.error('\n❌ Duplicate disease names found under French collation:');
      for (const duplicate of duplicates) {
        console.error(
          `  - "${duplicate._id}" (${duplicate.count}): ${duplicate.ids.map((id) => id.toString()).join(', ')}`,
        );
      }
      console.error('\nNo indexes were created. Resolve the duplicates and run this script again.');
      await mongoose.connection.close();
      process.exit(1);
    }
    console.log('✅ No duplicate disease names under French collation');

    console.log('\n📊 Creating indexes...');

    // 1. Unique index for case- and accent-insensitive duplicate checks
    await Disease.collection.createIndex(
      { 'disease.name': 1 },
      {
        name: 'disease_name_unique_ci',
        unique: true,
        collation: FR_COLLATION,
      }
    );
    console.log('✅ Created unique index disease_name_unique_ci on disease.name');

    // 2. Compound index for filtered + sorted list queries under the same collation
    await Disease.collection.createIndex(
      { 'disease.specialty': 1, 'disease.name': 1 },
      {
        name: 'specialty_name_fr',
        collation: FR_COLLATION,
      }
    );
    console.log('✅ Created compound index specialty_name_fr on disease.specialty + disease.name');

    console.log('\nℹ️  Now-unused indexes were left in place. The project owner can drop them with:');
    for (const indexName of UNUSED_INDEXES) {
      console.log(`  db.${Disease.collection.collectionName}.dropIndex("${indexName}")`);
    }

    console.log('\n✨ All indexes created successfully!');

    // Show all indexes
    const indexes = await Disease.collection.getIndexes();
    console.log('\n📋 Current indexes:');
    Object.keys(indexes).forEach(indexName => {
      console.log(`  - ${indexName}`);
    });

    // Get collection stats using the correct method
    try {
      const db = mongoose.connection.db;
      const stats = await db.command({ collStats: Disease.collection.collectionName });
      console.log(`\n📈 Collection stats:`);
      console.log(`  - Total documents: ${stats.count}`);
      console.log(`  - Total size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
      console.log(`  - Index size: ${(stats.totalIndexSize / 1024 / 1024).toFixed(2)} MB`);
    } catch (statsError) {
      // If stats fail, just count documents
      const count = await Disease.countDocuments();
      console.log(`\n📈 Collection stats:`);
      console.log(`  - Total documents: ${count}`);
    }

    await mongoose.connection.close();
    console.log('\n✅ Done! Database connection closed.');

  } catch (error) {
    console.error('❌ Error creating indexes:', error);
    process.exit(1);
  }
}

createIndexes();
