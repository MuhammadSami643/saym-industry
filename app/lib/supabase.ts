import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const isServer = typeof window === 'undefined';

function cleanEnv(val?: string): string | undefined {
  const trimmed = val?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

function isPlaceholder(val?: string): boolean {
  if (!val) return true;
  const lower = val.toLowerCase();
  return (
    lower.includes('your_') ||
    lower.includes('your-') ||
    lower.includes('placeholder') ||
    lower.includes('example')
  );
}

function isValidSupabaseUrl(val?: string): val is string {
  if (!val || isPlaceholder(val)) return false;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidSupabaseKey(val?: string): val is string {
  return Boolean(val && !isPlaceholder(val));
}

function getResolvedUrl(): string | undefined {
  return cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL) || (isServer ? cleanEnv(process.env.SUPABASE_URL) : undefined);
}

function getPublicKey(): string | undefined {
  return (
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) ||
    (isServer ? cleanEnv(process.env.SUPABASE_API_KEY) : undefined)
  );
}

function getAdminKey(): string | undefined {
  if (!isServer) return undefined;
  return (
    cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY) ||
    cleanEnv(process.env.SUPABASE_API_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ||
    cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export const isSupabaseConfigured: boolean = (() => {
  const url = getResolvedUrl();
  const key = isServer ? getAdminKey() : getPublicKey();
  return isValidSupabaseUrl(url) && isValidSupabaseKey(key);
})();

export const hasServiceRoleKey: boolean =
  isServer && isValidSupabaseKey(cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY));

const timeoutFetch: typeof fetch = (url, options = {}) => {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), 25000);
  const signal =
    options.signal && typeof AbortSignal.any === 'function'
      ? AbortSignal.any([options.signal, controller.signal])
      : controller.signal;
  return fetch(url, {
    ...options,
    signal,
  }).finally(() => clearTimeout(id));
};

let cachedPublicClient: SupabaseClient | null = null;
let cachedAdminClient: SupabaseClient | null = null;

/**
 * Returns the public/browser-safe Supabase client using NEXT_PUBLIC_SUPABASE_ANON_KEY
 * or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Never accesses SUPABASE_SERVICE_ROLE_KEY.
 */
export function getSupabaseClient(): SupabaseClient {
  if (cachedPublicClient) return cachedPublicClient;

  const url = getResolvedUrl();
  const key = getPublicKey();

  if (!isValidSupabaseUrl(url) || !isValidSupabaseKey(key)) {
    throw new Error(
      '[Supabase] Public client is not configured. Ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) are set to valid project credentials.'
    );
  }

  cachedPublicClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: timeoutFetch },
  });

  return cachedPublicClient;
}

/**
 * Returns the server-side Supabase client for API routes, Server Actions, and Server Components.
 * Uses SUPABASE_SERVICE_ROLE_KEY when present, falling back to SUPABASE_API_KEY / anon key if configured.
 * Throws explicitly if called client-side or if environment variables are missing/invalid.
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (!isServer) {
    throw new Error('[Supabase] getSupabaseAdmin() must only be called on the server.');
  }
  if (cachedAdminClient) return cachedAdminClient;

  const url = getResolvedUrl();
  const key = getAdminKey();

  if (!isValidSupabaseUrl(url) || !isValidSupabaseKey(key)) {
    throw new Error(
      '[Supabase] Server client is not configured. Verify NEXT_PUBLIC_SUPABASE_URL / SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY / SUPABASE_API_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY.'
    );
  }

  cachedAdminClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: timeoutFetch },
  });

  return cachedAdminClient;
}

/**
 * Unified lazy-initialized Supabase client.
 * Never falls back to a fake placeholder URL — throws explicitly if env vars are missing/invalid.
 */
export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    const client = isServer ? getSupabaseAdmin() : getSupabaseClient();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});
