// Database connection for the bot dashboard (the bot's own database, e.g. Supabase).
// Set BOT_DATABASE_URL in Vercel to the bot's connection string. The shop keeps using
// POSTGRES_URL through _db.js, so the two never interfere.
// If BOT_DATABASE_URL is not set, this falls back to the old shared connection.
let pool = null;

function getPool() {
  if (pool) return pool;
  const { Pool } = require('pg');
  pool = new Pool({
    connectionString: process.env.BOT_DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 8000,
  });
  pool.on('error', (err) => console.error('[botdb] idle client error', err.message));
  return pool;
}

// Tagged template: sql`SELECT ... ${value}` -> { rows }
async function sql(strings, ...values) {
  let text = strings[0];
  for (let i = 0; i < values.length; i += 1) text += `$${i + 1}${strings[i + 1]}`;
  const r = await getPool().query(text, values);
  return { rows: r.rows };
}

function getBotSql() {
  if (process.env.BOT_DATABASE_URL) return sql;
  return require('./_db').sql; // fallback: previous behaviour
}

module.exports = { getBotSql, sql };
