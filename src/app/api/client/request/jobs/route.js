// src/app/api/client/request/jobs/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET() {
  const supabase = await createClient();

  // التحقق من الهوية (اختياري هنا لأن المهن عامة، لكن نبقيه للاتساق)
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "غير مصرح بالوصول" }, { status: 401 });
  }

  const { data, error } = await supabase
    .from("jobs")
    .select("id, job_name_ar")
    .order("job_name_ar");

  if (error) {
    return NextResponse.json({ error: "فشل جلب المهن" }, { status: 500 });
  }

  const jobs = data.map((job) => ({
    id: job.id,
    name: job.job_name_ar || "بدون اسم",
  }));

  return NextResponse.json(jobs);
}
