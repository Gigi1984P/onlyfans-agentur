import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/checkout',
  '/api/webhooks/(.*)',
  '/api/inngest',
  '/api/migrate',
  '/api/admin/migrate',
  '/api/health/(.*)',
  '/',
  '/for-creators',
  '/impressum',
  '/datenschutz',
  '/agb',
  '/verify-2fa',
  '/api/2fa/send',
  '/api/2fa/verify',
  '/api/2fa/status',
  '/demo',
  '/pricing',
  '/api/demo-request(.*)',
  '/migrate',
  '/partner',
  '/api/affiliate-apply',
  '/creator-portal',
  '/api/creator-portal(.*)',
  '/api/tenant/resolve',
  '/api/webhooks/stripe',
  '/api/checkout/guest',
  '/api/system/settings',
  '/api/public/(.*)',
  '/manifest.json',
  '/sw.js',
]);

export default clerkMiddleware(async (auth, req) => {
  // White-Label: Custom Domain → Tenant Lookup
  const host = req.headers.get('host') || '';
  const isMainDomain = host.includes('zylerio.com') || host.includes('localhost');
  if (!isMainDomain) {
    try {
      const resolveUrl = new URL('/api/tenant/resolve', req.url);
      resolveUrl.searchParams.set('domain', host);
      const res = await fetch(resolveUrl.toString(), {
        signal: AbortSignal.timeout(2000),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.tenant?.id) {
          req.headers.set('x-tenant-id', String(data.tenant.id));
        }
      }
    } catch {
      // Silent fallback — let API routes handle resolution
    }
    req.headers.set('x-custom-domain', host);
  }

  if (isPublicRoute(req)) {
    return NextResponse.next();
  }

  const { userId } = await auth();

  if (!userId) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }

  // TEMPORÄR DEAKTIVIERT: 2FA Check verursacht Redirect-Loop
  // const twoFactorVerified = req.cookies.get('2fa-verified')?.value;
  // if (!twoFactorVerified) {
  //   return NextResponse.redirect(new URL('/verify-2fa', req.url));
  // }

  return NextResponse.next();
});

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.svg$).*)',
    '/(api|trpc)(.*)',
  ],
};
