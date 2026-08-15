import { db } from "@/utils/db";
import { branches, students } from "@/utils/schema";
import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";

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
    const { getUser } = getKindeServerSession();
    const user = await getUser();
    if (!user || !user.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
      .values({ name, createdBy: user.email })
      .returning();

    return NextResponse.json({ result });
  } catch (error) {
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
    const { getUser } = getKindeServerSession();
    const user = await getUser();
    if (!user) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        { status: 401 },
      );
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
      .set({ name })
      .where(and(eq(branches.id, id), isNull(branches.deletedAt)))
      .returning();
    return NextResponse.json({ result });
  } catch (error) {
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
    const { getUser } = getKindeServerSession();
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json(
        { error: "Course ID is required" },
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
