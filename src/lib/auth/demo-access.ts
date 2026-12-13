import { query } from "@/lib/db";

// Cached Demo Mode Setting
const CACHE_TTL_MS = 30_000;
const globalForSettings = globalThis as unknown as {
  demoAccessEnabled?: boolean;
  demoAccessCachedAt?: number;
};

export function setInMemoryDemoAccessEnabled(enabled: boolean): void {
  globalForSettings.demoAccessEnabled = enabled;
  globalForSettings.demoAccessCachedAt = Date.now();
}

export async function isDemoAccessEnabled(): Promise<boolean> {
  if (process.env.NODE_ENV !== "production" && process.env.LOCAL_DEMO_MODE === "true") {
    return true;
  }

  const now = Date.now();
  if (
    globalForSettings.demoAccessEnabled !== undefined &&
    globalForSettings.demoAccessCachedAt &&
    now - globalForSettings.demoAccessCachedAt < CACHE_TTL_MS
  ) {
    return globalForSettings.demoAccessEnabled;
  }

  try {
    const rows = await query<any[]>(
      "SELECT setting_value FROM app_settings WHERE setting_key = 'demo_access_enabled' LIMIT 1"
    );
    const enabled = rows && rows.length > 0 ? rows[0].setting_value !== "false" : false;
    globalForSettings.demoAccessEnabled = enabled;
    globalForSettings.demoAccessCachedAt = now;
    return enabled;
  } catch {
    return globalForSettings.demoAccessEnabled !== undefined
      ? globalForSettings.demoAccessEnabled
      : false;
  }
}
