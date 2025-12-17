// src/app/api/support/profile/user/route.js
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

  // جلب بيانات المستخدم من جدول users
  const { data: userData, error: userError } = await supabase
    .from("users")
    .select("arabic_name, english_name, img_url")
    .eq("id", user.id)
    .single();

  if (userError || !userData) {
    return NextResponse.json(
      { error: "فشل جلب بيانات المستخدم" },
      { status: 404 }
    );
  }

  // جلب التخصصات
  const { data: jobsData, error: jobsError } = await supabase
    .from("user_jobs")
    .select("jobs(job_name_ar)")
    .eq("user_id", user.id);

  if (jobsError) {
    return NextResponse.json({ error: "فشل جلب التخصصات" }, { status: 500 });
  }

  const jobNames = jobsData.map((j) => j.jobs?.job_name_ar).filter(Boolean);

  return NextResponse.json({
    user_name: userData.arabic_name || userData.english_name || "بدون اسم",
    username: user.email,
    img_url: userData.img_url,
    jobs: jobNames,
  });
}
