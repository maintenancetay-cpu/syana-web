import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("jobs")
    .select("id, job_name_ar")
    .order("job_name_ar", { ascending: true });

  if (error) {
    console.error("Error fetching jobs:", error);
    return NextResponse.json({ error: "فشل جلب المهن" }, { status: 500 });
  }

  return NextResponse.json({ jobs: data });
}
