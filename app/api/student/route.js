import { db } from "@/utils/db";
import { students, branches, courses, years } from "@/utils/schema";
import { eq, and, sql, ne } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";

// CREATE Student
export async function POST(req) {
  try {
    const { getUser } = getKindeServerSession();
    const user = await getUser();
    const data = await req.json();

    if (!user || !user.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!data?.email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Check duplicate email (case-insensitive)
    const [existing] = await db
      .select()
      .from(students)
      .where(eq(sql`lower(${students.email})`, data.email.toLowerCase()));

    if (existing) {
      return NextResponse.json(
        { error: "Email already exists" },
        { status: 409 },
      );
    }

    const [created] = await db
      .insert(students)
      .values({
        name: data?.name ?? null,
        email: data.email.toLowerCase(),
        phone: data?.phone ?? null,
        courseId: data?.courseId ? Number(data.courseId) : null,
        branchId: data?.branchId ? Number(data.branchId) : null,
        yearId: data?.yearId ? Number(data.yearId) : null,
        address: data?.address ?? null,
        createdBy: user.email,
        createdAt: new Date(),
      })
      .returning();

    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    if (
      err?.cause?.code === "23505" ||
      String(err?.cause?.detail || "").includes("already exists")
    ) {
      return NextResponse.json({ error: "Duplicate entry" }, { status: 409 });
    }
    console.error("Error creating student:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// READ Students
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const branch = searchParams.get("branch");
    const course = searchParams.get("course");
    const year = searchParams.get("year");

    const conditions = [];
    if (branch) conditions.push(eq(branches.name, branch));
    if (course) conditions.push(eq(courses.name, course));
    if (year) conditions.push(eq(years.value, year));

    const query = db
      .select({
        id: students.id,
        name: students.name,
        email: students.email,
        phone: students.phone,
        address: students.address,
        course: courses.name,
        branch: branches.name,
        year: years.value,
      })
      .from(students)
      .leftJoin(branches, eq(students.branchId, branches.id))
      .leftJoin(courses, eq(students.courseId, courses.id))
      .leftJoin(years, eq(students.yearId, years.id));

    if (conditions.length > 0) {
      query.where(and(...conditions));
    }

    const result = await query;
    return NextResponse.json({ result });
  } catch (err) {
    console.error("Error fetching students:", err);
    return NextResponse.json(
      { error: "Failed to fetch students" },
      { status: 500 },
    );
  }
}

// UPDATE Student
export async function PUT(req) {
  try {
    const { getUser } = getKindeServerSession();
    const user = await getUser();
    if (!user || !user.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = req.nextUrl.searchParams;
    const id = searchParams.get("id");
    const data = await req.json();

    if (!id) {
      return NextResponse.json(
        { error: "Student ID is required" },
        { status: 400 },
      );
    }

    if (!data?.email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Check for duplicate email for other students using `ne`
    const [existing] = await db
      .select()
      .from(students)
      .where(
        and(
          eq(sql`lower(${students.email})`, data.email.toLowerCase()),
          ne(students.id, Number(id)),
        ),
      );

    if (existing) {
      return NextResponse.json(
        { error: "Email already exists for another student" },
        { status: 409 },
      );
    }

    const [updatedStudent] = await db
      .update(students)
      .set({
        name: data?.name ?? null,
        email: data.email.toLowerCase(),
        phone: data?.phone ?? null,
        courseId: data?.courseId ? Number(data.courseId) : null,
        branchId: data?.branchId ? Number(data.branchId) : null,
        yearId: data?.yearId ? Number(data.yearId) : null,
        address: data?.address ?? null,
      })
      .where(eq(students.id, Number(id)))
      .returning();

    if (!updatedStudent) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    return NextResponse.json(updatedStudent, { status: 200 });
  } catch (err) {
    console.error("Error updating student:", err);
    return NextResponse.json(
      { error: "Server error during update" },
      { status: 500 },
    );
  }
}

// DELETE Student
export async function DELETE(req) {
  try {
    const { getUser } = getKindeServerSession();
    const user = await getUser();
    if (!user || !user.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = req.nextUrl.searchParams;
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Student ID is required" },
        { status: 400 },
      );
    }

    const result = await db
      .delete(students)
      .where(eq(students.id, Number(id)))
      .returning();

    return NextResponse.json({ result });
  } catch (err) {
    console.error("Error deleting student:", err);
    return NextResponse.json(
      { error: "Failed to delete student" },
      { status: 500 },
    );
  }
}
