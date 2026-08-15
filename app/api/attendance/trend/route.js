import { db } from "@/utils/db";
import { attendance, students, branches, courses, years } from "@/utils/schema";
import { NextResponse } from "next/server";
import { and, eq, gte, lte, sql, inArray, isNull } from "drizzle-orm";
import moment from "moment";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const branchParam = searchParams.get("branch");
    const courseParam = searchParams.get("course");
    const yearParam = searchParams.get("year");
    const monthParam = searchParams.get("month");

    if (!monthParam) {
      return NextResponse.json(
        { error: "Month parameter is required (format: MM/YYYY)" },
        { status: 400 },
      );
    }

    const [m, y] = monthParam.split("/");
    const startDate = moment(`${y}-${m}-01`).format("YYYY-MM-DD");
    let endDate = moment(startDate).endOf("month").format("YYYY-MM-DD");

    // If selected month is the current month, cap at today
    if (moment(startDate).isSame(moment(), "month")) {
      endDate = moment().format("YYYY-MM-DD");
    }

    const conditions = [
      gte(attendance.date, startDate),
      lte(attendance.date, endDate),
    ];

    const studentConditions = [isNull(students.deletedAt)];
    if (branchParam) {
      studentConditions.push(eq(branches.name, branchParam));
      studentConditions.push(isNull(branches.deletedAt));
    }
    if (courseParam) {
      studentConditions.push(eq(courses.name, courseParam));
      studentConditions.push(isNull(courses.deletedAt));
    }
    if (yearParam) {
      studentConditions.push(eq(years.value, yearParam));
      studentConditions.push(isNull(years.deletedAt));
    }

    const studentSubQuery = db
      .select({ id: students.id })
      .from(students)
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
      )
      .where(and(...studentConditions));

    conditions.push(inArray(attendance.studentId, studentSubQuery));

    const dailyAttendance = await db
      .select({
        date: attendance.date,
        presentCount: sql`count(case when status = 'Present' then 1 end)`,
        totalCount: sql`count(*)`,
      })
      .from(attendance)
      .where(and(...conditions))
      .groupBy(attendance.date)
      .orderBy(attendance.date);

    const trendData = dailyAttendance.map((day) => {
      const present = Number(day.presentCount) || 0;
      const total = Number(day.totalCount) || 0;
      const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

      return {
        date: moment(day.date).format("DD"),
        percentage,
      };
    });

    return NextResponse.json({ result: trendData });
  } catch (error) {
    console.error("Trend API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
