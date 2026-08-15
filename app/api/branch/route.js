import { db } from "@/utils/db";
import { branches, students } from "@/utils/schema";
import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ensureCurrentUser, hasRole } from "@/lib/auth";

const isUniqueConstraintError = (error) => error?.cause?.code === "23505";

export async function GET(request) {
  try {
    const result = await db
      .select()
      .from(branches)
      .where(isNull(branches.deletedAt));
    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch branches", details: error.message },
      { status: 500 },
    );
  }
}

export async function POST(req) {
  try {
    const { appUser } = await ensureCurrentUser();
    if (!appUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!hasRole(appUser, ["admin"])) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { name } = await req.json();
    if (!name) {
      return NextResponse.json(
        { error: "Branch name is requierd" },
        { status: 400 },
      );
    }

    const result = await db
      .insert(branches)
      .values({ name: name.trim(), createdBy: appUser.email })
      .returning();

    return NextResponse.json({ result });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: "Branch already exists" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      {
        error: "Failed to create branch",
        details: error.message,
      },
      {
        status: 500,
      },
    );
  }
}

export async function PUT(req) {
  try {
    const { appUser } = await ensureCurrentUser();
    if (!appUser) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        { status: 401 },
      );
    }
    if (!hasRole(appUser, ["admin"])) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { id, name } = await req.json();
    if (!id || !name) {
      return NextResponse.json(
        { error: "ID and name are required" },
        { status: 400 },
      );
    }
    const result = await db
      .update(branches)
      .set({ name: name.trim() })
      .where(and(eq(branches.id, id), isNull(branches.deletedAt)))
      .returning();
    if (result.length === 0) {
      return NextResponse.json({ error: "Branch not found" }, { status: 404 });
    }
    return NextResponse.json({ result });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: "Branch already exists" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      {
        error: "Failed to update branch",
        details: error.message,
      },
      {
        status: 500,
      },
    );
  }
}

export async function DELETE(req) {
  try {
    const { appUser } = await ensureCurrentUser();
    if (!appUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!hasRole(appUser, ["admin"])) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json(
        { error: "Branch ID is required" },
        { status: 400 },
      );
    }
    const result = await db.transaction(async (tx) => {
      const [deletedBranch] = await tx
        .update(branches)
        .set({ deletedAt: new Date() })
        .where(and(eq(branches.id, id), isNull(branches.deletedAt)))
        .returning();

      if (deletedBranch) {
        await tx
          .update(students)
          .set({ branchId: null })
          .where(eq(students.branchId, id));
      }

      return deletedBranch ? [deletedBranch] : [];
    });
    if (result.length === 0) {
      return NextResponse.json({ error: "Branch not found" }, { status: 404 });
    }

    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to delete branch",
        details: error.message,
      },
      {
        status: 500,
      },
    );
  }
}
