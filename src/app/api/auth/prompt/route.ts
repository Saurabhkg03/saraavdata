import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const { passcode } = await request.json();

        const validPasscode = process.env.PROMPT_PASSCODE;

        if (!validPasscode) {
            console.error("PROMPT_PASSCODE environment variable is not set.");
            return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
        }

        if (passcode === validPasscode) {
            return NextResponse.json({ success: true }, { status: 200 });
        } else {
            return NextResponse.json({ error: "Invalid passcode" }, { status: 401 });
        }
    } catch (error) {
        return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }
}
