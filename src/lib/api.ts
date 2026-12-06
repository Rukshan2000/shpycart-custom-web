import type { AstroCookies } from 'astro';

const BASE = (import.meta.env.SHOPYCART_API_URL ?? 'http://localhost:5000/api/v1').replace(/\/$/, '');
const KEY = import.meta.env.SHOPYCART_API_KEY as string | undefined;
export const SITE_URL = (import.meta.env.SITE_URL ?? 'http://localhost:4321').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

/** Call the ShofyCart storefront API. Throws ApiError on any failure. */
export async function api<T = any>(
  path: string,
  opts: { method?: string; body?: unknown; cart?: string } = {},
): Promise<{ data: T; meta: any }> {
  if (!KEY) throw new ApiError('SHOPYCART_API_KEY is not set. Copy .env.example to .env.', 500);
  let res: Response;
  try {
    res = await fetch(`${BASE}/storefront${path}`, {
      method: opts.method ?? 'GET',
      headers: {
        'x-api-key': KEY,
        ...(opts.body !== undefined && { 'content-type': 'application/json' }),
        ...(opts.cart && { 'x-cart-token': opts.cart }),
      },
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError(`Cannot reach the ShofyCart API at ${BASE}`, 502);
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) throw new ApiError(json?.message ?? res.statusText, res.status);
  return { data: json.data as T, meta: json.meta };
}

const COOKIE = 'cart';
const cookieOpts = { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 30 } as const;

export const cartToken = (c: AstroCookies) => c.get(COOKIE)?.value;
export const clearCart = (c: AstroCookies) => c.delete(COOKIE, { path: '/' });

/** The shopper's cart token, starting a cart if there is none. */
export async function ensureCart(c: AstroCookies): Promise<string> {
  const t = cartToken(c);
  if (t) return t;
  const { data } = await api<{ token: string }>('/cart', { method: 'POST' });
  c.set(COOKIE, data.token, cookieOpts);
  return data.token;
}

/** Cart contents; an expired/unknown cart is dropped and shown as empty. */
export async function loadCart(c: AstroCookies) {
  const t = cartToken(c);
  const empty = { lines: [] as any[], totals: { subtotal: '0', grandTotal: '0' } as Record<string, string>, couponError: null };
  if (!t) return empty;
  try {
    return (await api<typeof empty>('/cart', { cart: t })).data;
  } catch (e) {
    if (e instanceof ApiError && e.status < 500) {
      clearCart(c);
      return empty;
    }
    throw e;
  }
}

export const getContext = () => api<{ store: any; modules: string[] }>('/context').then((r) => r.data);

export function money(amount: string | number | null | undefined, currency = 'USD') {
  if (amount == null) return '';
  try {
    return new Intl.NumberFormat('en', { style: 'currency', currency }).format(Number(amount));
  } catch {
    return `${currency} ${Number(amount).toFixed(2)}`;
  }
}
