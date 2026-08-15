import { NextResponse } from "next/server";
import { ensureCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const { appUser } = await ensureCurrentUser();

    if (!appUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json({
      result: {
        id: appUser.id,
        email: appUser.email,
        role: appUser.role,
      },
    });
  } catch (error) {
    console.error("Current user API error:", error);
    return NextResponse.json(
      { error: "Failed to load current user" },
      { status: 500 },
    );
  }
}
