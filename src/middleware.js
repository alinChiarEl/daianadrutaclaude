import { defineMiddleware } from 'astro:middleware';
import { hasAccount, isLoggedIn } from './lib/auth.js';

const open = ['/admin/login', '/admin/setup']; // reachable without being logged in

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, params, url, cookies } = context;

  // Only /... and /fr/... exist; any other first folder is an unknown page.
  if (params.lang !== undefined && params.lang !== 'fr') return context.rewrite('/404');

  const path = url.pathname.replace(/\/+$/, '');
  if (path !== '/admin' && !path.startsWith('/admin/')) return next();

  // Changes may only be sent from this website itself.
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const origin = request.headers.get('origin');
    if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get('host')) {
      return new Response('Not allowed.', { status: 403 });
    }
  }

  let response;
  if (open.includes(path) || isLoggedIn(cookies)) response = await next();
  else response = context.redirect(hasAccount() || !import.meta.env.DEV ? '/admin/login' : '/admin/setup');

  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Robots-Tag', 'noindex');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  return response;
});
