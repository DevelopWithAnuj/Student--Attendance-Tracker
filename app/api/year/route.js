import { db } from "@/utils/db";
import { students, years } from "@/utils/schema";
import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ensureCurrentUser, hasRole } from "@/lib/auth";

const isUniqueConstraintError = (error) => error?.cause?.code === "23505";

export async function GET(request) {
  try {
    const result = await db.select().from(years).where(isNull(years.deletedAt));
    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to fetch years",
        details: error.message,
      },
      {
        status: 500,
      },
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
    const { value } = await req.json();
    if (!value) {
      return NextResponse.json(
        { error: "Year value is required" },
        { status: 400 },
      );
    }
    const result = await db
      .insert(years)
      .values({ value: value.trim(), createdBy: appUser.email })
      .returning();
    return NextResponse.json({ result });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: "Year already exists" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      {
        error: "Failed to create year",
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
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!hasRole(appUser, ["admin"])) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { id, value } = await req.json();
    if (!id || !value) {
      return NextResponse.json(
        {
          error: "ID and Value are required",
        },
        { status: 400 },
      );
    }
    const result = await db
      .update(years)
      .set({ value: value.trim() })
      .where(and(eq(years.id, id), isNull(years.deletedAt)))
      .returning();
    if (result.length === 0) {
      return NextResponse.json({ error: "Year not found" }, { status: 404 });
    }
    return NextResponse.json({ result });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: "Year already exists" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      {
        error: "Failed to update year",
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
        { error: "Year ID is required" },
        { status: 400 },
      );
    }
    const result = await db.transaction(async (tx) => {
      const [deletedYear] = await tx
        .update(years)
        .set({ deletedAt: new Date() })
        .where(and(eq(years.id, id), isNull(years.deletedAt)))
        .returning();

      if (deletedYear) {
        await tx
          .update(students)
          .set({ yearId: null })
          .where(eq(students.yearId, id));
      }

      return deletedYear ? [deletedYear] : [];
    });
    if (result.length === 0) {
      return NextResponse.json({ error: "Year not found" }, { status: 404 });
    }

    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to delete year",
        details: error.message,
      },
      {
        status: 500,
      },
    );
  }
}
