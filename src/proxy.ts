import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export default function proxy(request: NextRequest) {
    const authToken = request.cookies.get('auth_token')?.value;
    const isLoginPage = request.nextUrl.pathname.startsWith('/login');

    // Exclude API routes and static files from middleware redirect logic
    if (request.nextUrl.pathname.startsWith('/api') ||
        request.nextUrl.pathname.includes('.')) {
        return NextResponse.next();
    }

    // If user is not authenticated and trying to access a protected route
    if (!authToken && !isLoginPage) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // If user is authenticated and trying to access the login page
    if (authToken && isLoginPage) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.next();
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
};
