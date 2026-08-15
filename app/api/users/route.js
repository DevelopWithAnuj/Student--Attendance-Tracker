import { NextResponse } from "next/server";
import { and, count, eq, isNull } from "drizzle-orm";
import { ensureCurrentUser, hasRole, ROLES } from "@/lib/auth";
import { db } from "@/utils/db";
import { users } from "@/utils/schema";

const userColumns = {
  id: users.id,
  kindeId: users.kindeId,
  email: users.email,
  role: users.role,
  createdAt: users.createdAt,
};

export async function GET() {
  try {
    const { appUser } = await ensureCurrentUser();

    if (!appUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!hasRole(appUser, ["admin"])) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const result = await db
      .select(userColumns)
      .from(users)
      .where(isNull(users.deletedAt))
      .orderBy(users.email);

    return NextResponse.json({ result });
  } catch (error) {
    console.error("Users API GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch users" },
      { status: 500 },
    );
  }
}

export async function PUT(req) {
  try {
    const { appUser } = await ensureCurrentUser();

    if (!appUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!hasRole(appUser, ["admin"])) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id, role } = await req.json();
    const userId = Number(id);

    if (!userId || !ROLES.includes(role)) {
      return NextResponse.json(
        { error: "Valid user ID and role are required" },
        { status: 400 },
      );
    }

    if (appUser.id === userId && role !== "admin") {
      const [adminCount] = await db
        .select({ value: count() })
        .from(users)
        .where(and(eq(users.role, "admin"), isNull(users.deletedAt)));

      if (Number(adminCount?.value || 0) <= 1) {
        return NextResponse.json(
          { error: "You cannot demote the last admin user" },
          { status: 400 },
        );
      }
    }

    const [updatedUser] = await db
      .update(users)
      .set({ role })
      .where(and(eq(users.id, userId), isNull(users.deletedAt)))
      .returning(userColumns);

    if (!updatedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ result: updatedUser });
  } catch (error) {
    console.error("Users API PUT error:", error);
    return NextResponse.json(
      { error: "Failed to update user role" },
      { status: 500 },
    );
  }
}
