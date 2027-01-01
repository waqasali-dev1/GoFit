const stores: Record<string, string | undefined> = {
  android: 'https://play.google.com/store/apps/details?id=com.gofitgym',
  // Pin the verified GoFit App Store listing before enabling iOS enforcement.
  ios: undefined,
};

export type Update = { url: string; latestVersion?: string };

function parts(value: unknown, platform: string) {
  if (typeof value !== 'string' || !/^[1-9]\d{0,9}(\.\d{1,9}){0,2}$/.test(value)) return null;
  const numbers = value.split('.').map(Number);
  if (platform === 'android' && (numbers.length !== 1 || numbers[0] > 2100000000)) return null;
  return numbers;
}

export function belowMinimum(platform: string, installed: unknown, minimum: unknown) {
  const current = parts(installed, platform);
  const required = parts(minimum, platform);
  if (!current || !required) return false;
  for (let i = 0; i < 3; i++) {
    const diff = (required[i] ?? 0) - (current[i] ?? 0);
    if (diff) return diff > 0;
  }
  return false;
}

export function requiredUpdate(policy: unknown, platform: string, installed: string | null): Update | null {
  if (platform !== 'android' && platform !== 'ios') return null;
  const url = stores[platform];
  if (!url || !policy || typeof policy !== 'object') return null;
  const rule = (policy as Record<string, unknown>)[platform];
  if (!rule || typeof rule !== 'object' || !('enabled' in rule) || rule.enabled !== true ||
      !('minimumBuild' in rule) || !belowMinimum(platform, installed, rule.minimumBuild)) return null;
  const latestVersion = 'latestVersion' in rule ? rule.latestVersion : undefined;
  if (latestVersion !== undefined && (typeof latestVersion !== 'string' ||
      !/^\d{1,5}(\.\d{1,5}){0,2}$/.test(latestVersion))) return null;
  return { url, latestVersion };
}

const endpoint = 'https://gofit-coach.com/files/app-version.json';

export async function checkVersion(platform: string, installed: string | null) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const url = endpoint + '?t=' + Date.now();
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { 'Cache-Control': 'no-cache', Accept: 'application/json' },
    });
    if (!response.ok || (response.url && response.url !== url)) return null;
    return requiredUpdate(await response.json(), platform, installed);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
