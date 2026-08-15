import { db } from "@/utils/db";
import { attendance, branches, courses, students, years } from "@/utils/schema";
import { NextResponse } from "next/server";
import { eq, and, gte, lte, isNull } from "drizzle-orm";
import moment from "moment";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const branchParam = searchParams.get("branch");
    const courseParam = searchParams.get("course");
    const yearParam = searchParams.get("year");
    const monthParam = searchParams.get("month");

    const conditions = [isNull(students.deletedAt)];

    if (branchParam) {
      conditions.push(eq(branches.name, branchParam));
      conditions.push(isNull(branches.deletedAt));
    }
    if (courseParam) {
      conditions.push(eq(courses.name, courseParam));
      conditions.push(isNull(courses.deletedAt));
    }
    if (yearParam) {
      conditions.push(eq(years.value, yearParam));
      conditions.push(isNull(years.deletedAt));
    }

    if (monthParam) {
      const [m, y] = monthParam.split("/");
      const startDate = moment(`${y}-${m}-01`).format("YYYY-MM-DD");
      let endDate = moment(startDate).endOf("month").format("YYYY-MM-DD");

      // If current month, cap at today
      if (moment(startDate).isSame(moment(), "month")) {
        endDate = moment().format("YYYY-MM-DD");
      }

      // Push conditions directly to array (avoid nested `and()`)
      conditions.push(gte(attendance.date, startDate));
      conditions.push(lte(attendance.date, endDate));
    }

    const query = db
      .select({
        students: {
          id: students.id,
          name: students.name,
          email: students.email,
          phone: students.phone,
          address: students.address,
          course: courses.name,
          branch: branches.name,
          year: years.value,
        },
        attendance: {
          id: attendance.id,
          date: attendance.date,
          status: attendance.status,
        },
      })
      .from(attendance)
      .innerJoin(students, eq(students.id, attendance.studentId))
      .leftJoin(
        branches,
        and(eq(branches.id, students.branchId), isNull(branches.deletedAt)),
      )
      .leftJoin(
        courses,
        and(eq(courses.id, students.courseId), isNull(courses.deletedAt)),
      )
      .leftJoin(
        years,
        and(eq(years.id, students.yearId), isNull(years.deletedAt)),
      );

    query.where(and(...conditions));

    const result = await query;

    return NextResponse.json({ result });
  } catch (error) {
    console.error("Attendance API GET Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { getUser } = getKindeServerSession();
    const user = await getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();

    if (!data?.studentId || !data?.date) {
      return NextResponse.json(
        { error: "Student ID and date are required" },
        { status: 400 },
      );
    }

    const studentId = Number(data.studentId);

    const [existing] = await db
      .select()
      .from(attendance)
      .where(
        and(
          eq(attendance.studentId, studentId),
          eq(attendance.date, data.date),
        ),
      );

    if (existing) {
      const [updated] = await db
        .update(attendance)
        .set({ status: data.status })
        .where(eq(attendance.id, existing.id))
        .returning();
      return NextResponse.json({ data: updated });
    }

    const [created] = await db
      .insert(attendance)
      .values({
        studentId,
        date: data.date,
        status: data.status,
        createdAt: new Date(),
      })
      .returning();

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    console.error("Attendance API POST Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
