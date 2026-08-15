import { db } from "@/utils/db";
import { attendance } from "@/utils/schema";
import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";

export async function POST(req) {
  try {
    const { getUser } = getKindeServerSession();
    const user = await getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();

    if (!Array.isArray(data) || data.length === 0) {
      return NextResponse.json({ error: "Payload must be a non-empty array" }, { status: 400 });
    }

    const attendanceRows = data
      .filter((row) => row?.studentId && row?.date && row?.status)
      .map((row) => ({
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
