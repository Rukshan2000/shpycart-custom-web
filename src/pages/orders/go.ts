import type { APIRoute } from 'astro';
export const GET: APIRoute = ({ url, redirect }) =>
  redirect(`/orders/${encodeURIComponent(url.searchParams.get('orderNo') ?? '')}?contact=${encodeURIComponent(url.searchParams.get('contact') ?? '')}`);
