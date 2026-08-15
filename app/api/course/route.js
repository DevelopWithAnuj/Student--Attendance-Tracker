import { db } from "@/utils/db";
import { courses, students } from "@/utils/schema";
import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { ensureCurrentUser, hasRole } from "@/lib/auth";

const isUniqueConstraintError = (error) => error?.cause?.code === "23505";

export async function GET() {
  try {
    const result = await db
      .select()
      .from(courses)
      .where(isNull(courses.deletedAt));
    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch courses", details: error.message },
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
        { error: "Course name is required" },
        { status: 400 },
      );
    }

    const result = await db
      .insert(courses)
      .values({ name: name.trim(), createdBy: appUser.email })
      .returning();

    return NextResponse.json({ result });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: "Course already exists" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "Failed to create course", details: error.message },
      { status: 500 },
    );
  }
}

// UPDATE course
export async function PUT(req) {
  try {
    const { appUser } = await ensureCurrentUser();
    if (!appUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
      .update(courses)
      .set({ name: name.trim() })
      .where(and(eq(courses.id, id), isNull(courses.deletedAt)))
      .returning();

    if (result.length === 0) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    return NextResponse.json({ result });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { error: "Course already exists" },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "Failed to update course", details: error.message },
      { status: 500 },
    );
  }
}

// DELETE course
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
        { error: "Course ID is required" },
        { status: 400 },
      );
    }

    const result = await db.transaction(async (tx) => {
      const [deletedCourse] = await tx
        .update(courses)
        .set({ deletedAt: new Date() })
        .where(and(eq(courses.id, id), isNull(courses.deletedAt)))
        .returning();

      if (deletedCourse) {
        await tx
          .update(students)
          .set({ courseId: null })
          .where(eq(students.courseId, id));
      }

      return deletedCourse ? [deletedCourse] : [];
    });

    if (result.length === 0) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete course", details: error.message },
      { status: 500 },
    );
  }
}
