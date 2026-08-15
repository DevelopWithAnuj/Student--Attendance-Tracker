import { db } from "@/utils/db";
import { attendance, students } from "@/utils/schema";
import { NextResponse } from "next/server";
import { and, inArray, isNull, sql } from "drizzle-orm";
import { ensureCurrentUser, hasRole } from "@/lib/auth";

const VALID_STATUSES = ["Present", "Absent", "Late", "On Leave", "Holiday"];

export async function POST(req) {
  try {
    const { appUser } = await ensureCurrentUser();

    if (!appUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (!hasRole(appUser, ["admin", "faculty"])) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const data = await req.json();

    if (!Array.isArray(data) || data.length === 0) {
      return NextResponse.json({ error: "Payload must be a non-empty array" }, { status: 400 });
    }

    const invalidRow = data.find(
      (row) =>
        !Number.isInteger(Number(row?.studentId)) ||
        Number(row?.studentId) <= 0 ||
        !row?.date ||
        !VALID_STATUSES.includes(row?.status),
    );

    if (invalidRow) {
      return NextResponse.json(
        { error: "Every attendance row needs a student ID, date, and valid status" },
        { status: 400 },
      );
    }

    const attendanceRows = data.map((row) => ({
        studentId: Number(row.studentId),
        date: row.date,
        status: row.status,
        createdAt: new Date(),
    }));

    if (attendanceRows.length === 0) {
      return NextResponse.json(
        { error: "No valid attendance rows provided" },
        { status: 400 },
      );
    }

    const studentIds = [...new Set(attendanceRows.map((row) => row.studentId))];
    const activeStudents = await db
      .select({ id: students.id })
      .from(students)
      .where(and(inArray(students.id, studentIds), isNull(students.deletedAt)));

    if (activeStudents.length !== studentIds.length) {
      return NextResponse.json(
        { error: "Attendance contains unknown or deleted students" },
        { status: 400 },
      );
    }

    await db
      .insert(attendance)
      .values(attendanceRows)
      .onConflictDoUpdate({
        target: [attendance.studentId, attendance.date],
        set: { status: sql`EXCLUDED.status` },
      });

    return NextResponse.json({ message: "Attendance saved successfully" });
  } catch (error) {
    console.error("Attendance Batch POST Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
