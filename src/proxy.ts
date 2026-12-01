import { jwtVerify } from 'jose';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Route protection runs before any page renders.
 * The JWT in the httpOnly cookie is *verified* (signature + expiry) with the
 * same secret the API uses — not just checked for presence — so a forged or
 * expired cookie never reaches a protected page. The API re-verifies on every
 * request, so this is defence in depth, not the only gate.
 */
const COOKIE = 'dt_token';
const PUBLIC_PATHS = ['/login'];

async function isValid(token: string | undefined) {
  if (!token || !process.env.JWT_SECRET) return false;
  try {
    await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET), { algorithms: ['HS256'] });
    return true;
  } catch {
    return false;
  }
}

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const authed = await isValid(req.cookies.get(COOKIE)?.value);
  const isPublic = PUBLIC_PATHS.some((p) => pathname.startsWith(p));

  if (!authed && !isPublic) {
    const url = new URL('/login', req.url);
    if (pathname !== '/') url.searchParams.set('next', pathname + search);
    const res = NextResponse.redirect(url);
    res.cookies.delete(COOKIE); // drop an expired/invalid cookie
    return res;
  }

  if (authed && isPublic) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}

export const config = {
  // Everything except API calls (proxied to Express), Next internals and static files
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:png|jpg|svg|webp)$).*)'],
};
