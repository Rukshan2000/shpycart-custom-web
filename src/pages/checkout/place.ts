import type { APIRoute } from 'astro';
import { api, ApiError, cartToken, clearCart, SITE_URL } from '../../lib/api';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const f = await request.formData();
  const s = (k: string) => String(f.get(k) ?? '').trim() || null;
  const token = cartToken(cookies);
  if (!token) return redirect('/cart');
  const email = s('email'), phone = s('phone');
  const paymentMethod = s('paymentMethod');
  try {
    const { data } = await api<{ orderNo: string }>('/checkout', {
      method: 'POST',
      cart: token,
      body: {
        checkoutKey: s('checkoutKey'),
        paymentMethod,
        deliveryMethodId: s('deliveryMethodId'),
        couponCode: s('couponCode'),
        contact: { name: s('name'), email, phone },
        shippingAddress: { line1: s('line1'), line2: s('line2'), city: s('city'), postalCode: s('postalCode'), country: s('country') ?? 'LK' },
        notes: s('notes'),
      },
    });
    clearCart(cookies);
    const contact = encodeURIComponent((email ?? phone)!);
    const orderUrl = `/orders/${data.orderNo}?contact=${contact}`;
    // Online methods (e.g. Whop) hand back a hosted payment page; offline ones (COD, bank) just confirm.
    const methods = (await api<any[]>('/payment-methods')).data;
    if (methods.find((m) => m.provider === paymentMethod)?.online) {
      try {
        const pay = await api<{ url: string }>(`/orders/${data.orderNo}/pay?contact=${contact}`, {
          method: 'POST',
          body: { returnUrl: `${SITE_URL}${orderUrl}` },
        });
        return redirect(pay.data.url);
      } catch {
        return redirect(orderUrl + '&payError=1');
      }
    }
    return redirect(orderUrl);
  } catch (e) {
    return redirect(`/checkout?error=${encodeURIComponent(e instanceof ApiError ? e.message : 'Could not place the order')}`);
  }
};
