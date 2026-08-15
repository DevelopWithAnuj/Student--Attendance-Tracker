import { db } from "@/utils/db";
import { attendance, branches, courses, students, years } from "@/utils/schema";
import { NextResponse } from "next/server";
import { eq, and, gte, lte, isNull } from "drizzle-orm";
import moment from "moment";
import Papa from "papaparse";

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
      const endDate = moment(startDate).endOf("month").format("YYYY-MM-DD");

      // Push date boundaries directly into conditions
      conditions.push(gte(attendance.date, startDate));
      conditions.push(lte(attendance.date, endDate));
    }

    const query = db
      .select({
        "Student Name": students.name,
        "Student Email": students.email,
        "Phone": students.phone,
        "Course": courses.name,
        "Branch": branches.name,
        "Year": years.value,
        "Date": attendance.date,
        "Status": attendance.status,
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

    const attendances = await query;

    // Convert data to CSV format
    const csv = Papa.unparse(attendances);

    // Format filename dynamically based on month param if present
    const fileName = monthParam
      ? `attendance_${monthParam.replace("/", "-")}.csv`
      : "attendance.csv";

    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error("CSV Export Error:", error);
    return NextResponse.json(
      { error: "Failed to export CSV file", details: error.message },
      { status: 500 }
    );
  }
}
