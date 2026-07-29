import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    );

    // Replace 'your_table_name' with any table in your database
    const { data, error } = await supabase.from("courses").select("*").limit(1);
    console.log(
      process.env.DATABASE_URL ? "Database URL Loaded" : "Database URL Missing",
    );
    if (error) {
      return NextResponse.json(
        { connected: false, error: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({ connected: true, data });
  } catch (err) {
    return NextResponse.json(
      { connected: false, error: err.message },
      { status: 500 },
    );
  }
}
