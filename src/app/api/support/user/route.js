// src/app/api/support/user/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET() {
  const supabase = await createClient();

  // التحقق من الهوية
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "غير مصرح بالوصول" }, { status: 401 });
  }

  // جلب بيانات المستخدم
  const { data: userData, error: userError } = await supabase
    .from("users")
    .select("arabic_name, english_name, city_id, id")
    .eq("id", user.id)
    .single();

  if (userError || !userData) {
    return NextResponse.json(
      { error: "بيانات المستخدم غير متوفرة" },
      { status: 404 }
    );
  }

  // جلب الوظائف
  const { data: userJobsData, error: jobsError } = await supabase
    .from("user_jobs")
    .select("job_id")
    .eq("user_id", user.id);

  if (jobsError) {
    return NextResponse.json({ error: "فشل جلب الوظائف" }, { status: 500 });
  }

  const jobs = userJobsData.map((j) => j.job_id);

  return NextResponse.json({
    user: {
      id: user.id,
      name: userData.arabic_name || userData.english_name,
      city_id: userData.city_id,
      jobs,
    },
  });
}
