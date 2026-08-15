import { db } from "@/utils/db";
import { students, years } from "@/utils/schema";
import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";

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
    const { getUser } = getKindeServerSession();
    const user = await getUser();
    if (!user || !user.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
      .values({ value, createdBy: user.email })
      .returning();
    return NextResponse.json({ result });
  } catch (error) {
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
    const { getUser } = getKindeServerSession();
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
      .set({ value })
      .where(and(eq(years.id, id), isNull(years.deletedAt)))
      .returning();
    return NextResponse.json({ result });
  } catch (error) {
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
    const { getUser } = getKindeServerSession();
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
