require('dotenv').config();
const app = require('./app');
const { runMigrations } = require('./db/migrate');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await runMigrations();
    app.listen(PORT, () => {
      console.log(`Backend server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

startServer();
