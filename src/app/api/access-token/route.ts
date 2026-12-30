import { cookies } from "next/headers";
import { NextResponse } from "next/server";

/** Lets the browser call the API directly with the user's own token. */
export async function GET() {
  const token = cookies().get("accessToken")?.value ?? null;
  return NextResponse.json(
    { token },
    { headers: { "Cache-Control": "no-store" } }
  );
}
