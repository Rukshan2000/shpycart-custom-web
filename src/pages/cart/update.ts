import type { APIRoute } from 'astro';
import { api, ApiError, cartToken, ensureCart, loadCart } from '../../lib/api';

/** Set a cart line. mode=add adds to the current quantity; otherwise quantity is absolute (0 removes). */
export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const f = await request.formData();
  const variantId = String(f.get('variantId') ?? '');
  const to = String(f.get('redirect') ?? '/cart');
  const back = to.startsWith('/') && !to.startsWith('//') ? to : '/cart';
  let qty = Math.max(0, Math.min(999, parseInt(String(f.get('quantity') ?? '1')) || 0));
  try {
    const token = await ensureCart(cookies);
    if (f.get('mode') === 'add') {
      const cur = (await loadCart(cookies)).lines.find((l: any) => l.variantId === variantId)?.quantity ?? 0;
      qty += cur;
    }
    await api('/cart/items', { method: 'PUT', cart: token, body: { variantId, quantity: qty } });
    return redirect(back);
  } catch (e) {
    const msg = e instanceof ApiError ? e.message : 'Could not update the cart';
    return redirect(`${back.split('?')[0] === '/cart' ? '/cart' : request.headers.get('referer') ?? '/cart'}?error=${encodeURIComponent(msg)}`);
  }
};
