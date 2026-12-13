const fs = require('fs');
const path = require('path');
const { query, closePool } = require('./pool');

async function runMigrations() {
  const sqlPath = path.join(__dirname, 'setup.sql');
  const sql = fs.readFileSync(sqlPath, 'utf8');
  await query(sql);
}

if (require.main === module) {
  const target = process.env.NODE_ENV === 'test' ? 'TEST' : 'PRIMARY';
  runMigrations()
    .then(() => {
      console.log(`Successfully ran setup.sql against ${target} database.`);
      return closePool();
    })
    .catch((err) => {
      console.error(`Migration failed (${target} database):`, err.message);
      return closePool().finally(() => process.exit(1));
    });
}

module.exports = { runMigrations };
