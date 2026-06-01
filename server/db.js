import pg from 'pg';

const { Pool } = pg;

export function createDatabase({ connectionString = process.env.DATABASE_URL } = {}) {
  validateConnectionString(connectionString);

  const pool = connectionString
    ? new Pool({
        connectionString,
        ssl: shouldUseSsl(connectionString) ? { rejectUnauthorized: false } : false
      })
    : null;

  async function query(text, params) {
    if (!pool) {
      throw new Error('DATABASE_URL is not configured.');
    }

    return pool.query(text, params);
  }

  return {
    async init() {
      await query(`
        CREATE TABLE IF NOT EXISTS messages (
          id SERIAL PRIMARY KEY,
          text TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);
    },

    async checkHealth() {
      try {
        await query('SELECT 1');
        return true;
      } catch {
        return false;
      }
    },

    async listMessages() {
      const result = await query(`
        SELECT id, text, created_at
        FROM messages
        ORDER BY created_at DESC, id DESC
        LIMIT 50
      `);

      return result.rows.map(formatMessage);
    },

    async createMessage(text) {
      const result = await query(
        `
          INSERT INTO messages (text)
          VALUES ($1)
          RETURNING id, text, created_at
        `,
        [text]
      );

      return formatMessage(result.rows[0]);
    },

    async close() {
      if (pool) {
        await pool.end();
      }
    }
  };
}

function validateConnectionString(connectionString) {
  if (!connectionString) {
    return;
  }

  const placeholderPattern = /\b(USER|PASSWORD|HOST|DATABASE)\b/;

  if (placeholderPattern.test(connectionString)) {
    throw new Error(
      'DATABASE_URL still contains placeholder values. Update .env with a real PostgreSQL connection string.'
    );
  }
}

function shouldUseSsl(connectionString) {
  return connectionString.includes('render.com') || connectionString.includes('sslmode=require');
}

function formatMessage(row) {
  return {
    id: row.id,
    text: row.text,
    created_at:
      row.created_at instanceof Date ? row.created_at.toISOString() : new Date(row.created_at).toISOString()
  };
}
