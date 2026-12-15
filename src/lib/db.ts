import mysql from "mysql2/promise";

// Global Connection Pool Cache
const globalForDb = globalThis as unknown as {
  pool?: mysql.Pool;
  posColumnsChecked?: boolean;
};

const sslOption =
  process.env.DB_SSL === "true" || process.env.DB_SSL === "1"
    ? { rejectUnauthorized: false }
    : undefined;

export const dbPool =
  globalForDb.pool ||
  mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "ptp_user",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "nbs_pos_training",
    ssl: sslOption,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    // Stale Connection Guard
    maxIdle: 5,
    idleTimeout: 30_000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 10_000,
    connectTimeout: 8_000,
  });

globalForDb.pool = dbPool;

const RETRYABLE_DB_ERROR_CODES = new Set([
  "PROTOCOL_SEQUENCE_TIMEOUT",
  "PROTOCOL_CONNECTION_LOST",
  "ECONNRESET",
  "EPIPE",
  "ETIMEDOUT",
  "PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR",
]);

export async function query<T = any>(sql: string, params?: any[]): Promise<T> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const conn = await dbPool.getConnection();
    let destroyed = false;
    try {
      const [results] = await conn.execute({ sql, timeout: 15_000 }, params);
      return results as T;
    } catch (err: any) {
      const code = err?.code || "";
      if (RETRYABLE_DB_ERROR_CODES.has(code)) {
        // Destroy dead/stuck socket so it is never returned to the pool
        conn.destroy();
        destroyed = true;
        if (attempt === 0) {
          continue;
        }
      }
      throw err;
    } finally {
      if (!destroyed) {
        conn.release();
      }
    }
  }
  throw new Error("Database query failed after retry.");
}

export async function ensurePosCredentialColumns(): Promise<void> {
  if (globalForDb.posColumnsChecked) return;
  globalForDb.posColumnsChecked = true;
  try {
    const [cols] = await dbPool.query<any[]>({
      sql: "SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME IN ('pos_username', 'pos_password')",
      timeout: 5_000,
    });
    if (Array.isArray(cols) && cols.length >= 2) return;
    await dbPool.query({
      sql: "ALTER TABLE users ADD COLUMN IF NOT EXISTS pos_username VARCHAR(32) NULL AFTER employee_id, ADD COLUMN IF NOT EXISTS pos_password VARCHAR(64) NULL AFTER pos_username",
      timeout: 8_000,
    });
  } catch {
    // Non-fatal fallback
  }
}

export function generatePosCredentials(branchCode?: string): {
  posUsername: string;
  posPassword: string;
} {
  const prefix = (branchCode || "24").replace(/\D/g, "").slice(0, 2) || "24";
  const randUser = Math.floor(1000 + Math.random() * 9000).toString();
  const randPass = Math.floor(100000 + Math.random() * 900000).toString();
  return {
    posUsername: `${prefix}${randUser}`,
    posPassword: randPass,
  };
}

export async function testDbConnection(): Promise<{ connected: boolean; message: string }> {
  try {
    await dbPool.query("SELECT 1 AS connected");
    return { connected: true, message: "Database connection successful" };
  } catch (error: any) {
    return { connected: false, message: error?.message || "Database connection failed" };
  }
}
