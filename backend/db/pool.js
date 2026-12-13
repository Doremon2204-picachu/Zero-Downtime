const { Pool } = require('pg');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const isTest = process.env.NODE_ENV === 'test';

function getConnectionString() {
  if (isTest) {
    if (!process.env.DATABASE_URL_TEST) {
      throw new Error(
        'DATABASE_URL_TEST is required when NODE_ENV=test. Never run tests against your production database!'
      );
    }
    if (
      process.env.DATABASE_URL &&
      process.env.DATABASE_URL_TEST === process.env.DATABASE_URL
    ) {
      throw new Error(
        'Safety check failed: DATABASE_URL_TEST must NOT match DATABASE_URL!'
      );
    }
    return process.env.DATABASE_URL_TEST;
  }

  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is not set.');
  }
  return process.env.DATABASE_URL;
}

let poolInstance = null;

function getPool() {
  if (!poolInstance) {
    const connectionString = getConnectionString();
    const isLocal =
      connectionString.includes('localhost') ||
      connectionString.includes('127.0.0.1');

    poolInstance = new Pool({
      connectionString,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }
  return poolInstance;
}

async function query(text, params) {
  return getPool().query(text, params);
}

async function closePool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = null;
  }
}

module.exports = {
  getPool,
  query,
  closePool,
};
