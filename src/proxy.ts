import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(req: NextRequest) {
  const url = req.nextUrl.clone();
  const hostname = req.headers.get('host');
  
  if (hostname?.startsWith('app.')) {
    if (url.pathname === '/login' || url.pathname === '/signup') {
      return NextResponse.next();
    }
    if (url.pathname === '/') {
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }
    url.pathname = `/app_subdomain${url.pathname}`;
    return NextResponse.rewrite(url);
  } else if (hostname) {
    if (url.pathname === '/login' || url.pathname === '/signup') {
      const protocol = req.headers.get('x-forwarded-proto') || 'http';
      url.href = `${protocol}://app.${hostname}${url.pathname}`;
      return NextResponse.redirect(url);
    }
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, sitemap.xml, robots.txt (metadata files)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}
