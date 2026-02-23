import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const { passcode } = await request.json();
        const correctPasscode = process.env.PASSCODE;

        if (!correctPasscode) {
            console.error("PASSCODE environment variable is not set on the server.");
            return NextResponse.json(
                { message: "Server configuration error" },
                { status: 500 }
            );
        }

        if (passcode === correctPasscode) {
            // Create a response and set an HTTP-only cookie
            const response = NextResponse.json(
                { message: "Authenticated successfully" },
                { status: 200 }
            );

            // Set secure cookie for 1 day
            response.cookies.set({
                name: 'auth_token',
                value: 'authenticated',
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 60 * 60 * 24, // 1 day
                path: '/',
            });

            return response;
        } else {
            return NextResponse.json(
                { message: "Invalid passcode" },
                { status: 401 }
            );
        }
    } catch (error) {
        return NextResponse.json(
            { message: "Bad request" },
            { status: 400 }
        );
    }
}
