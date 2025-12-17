import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET() {
  const supabase = await createClient();

  // ✅ لا حاجة للمصادقة لعرض المهن العامة
  const { data, error } = await supabase
    .from("jobs")
    .select("id, job_name_ar")
    .order("job_name_ar");

  if (error) {
    console.error("Supabase jobs error:", error);
    return NextResponse.json({ error: "فشل جلب المهن" }, { status: 500 });
  }

  // ✅ إعادة البيانات بصيغة متوافقة مع الواجهة الأمامية
  const jobs = data.map((job) => ({
    id: job.id,
    name: job.job_name_ar, // ← مهم جدًا
  }));

  return NextResponse.json({ jobs });
}
