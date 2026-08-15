import { db } from "@/utils/db";
import { attendance, students, branches, courses, years } from "@/utils/schema";
import { NextResponse } from "next/server";
import { eq, and, count, gte, lte, sql, isNull } from "drizzle-orm";
import moment from "moment";

export async function GET(req) {
    const searchParams = req.nextUrl.searchParams;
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
      
      // If the selected month is the current month, cap at today
      const today = moment().format("YYYY-MM-DD");
      if (moment(startDate).isSame(moment(), 'month')) {
          endDate = today;
      }

      conditions.push(
        and(gte(attendance.date, startDate), lte(attendance.date, endDate))
      );
    }

    try {
        const summary = await db
            .select({
                totalAttendanceRecords: count(attendance.id),
                totalPresentMarks: count(sql`case when status = 'Present' then 1 end`),
                totalAbsentMarks: count(sql`case when status = 'Absent' then 1 end`),
                totalLateMarks: count(sql`case when status = 'Late' then 1 end`),
                totalOnLeaveMarks: count(sql`case when status = 'On Leave' then 1 end`),
                totalHolidayMarks: count(sql`case when status = 'Holiday' then 1 end`),
            })
            .from(attendance)
            .leftJoin(students, eq(students.id, attendance.studentId))
            .leftJoin(
                branches,
                and(eq(branches.id, students.branchId), isNull(branches.deletedAt))
            )
            .leftJoin(
                courses,
                and(eq(courses.id, students.courseId), isNull(courses.deletedAt))
            )
            .leftJoin(
                years,
                and(eq(years.id, students.yearId), isNull(years.deletedAt))
            )
            .where(and(...conditions));

        return NextResponse.json({ result: summary[0] || {} });
    } catch (error) {
        console.error("Dashboard API Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
