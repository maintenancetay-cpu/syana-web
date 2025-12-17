// src/app/api/client/user/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET() {
  const supabase = await createClient();

  // ✅ التحقق من الهوية
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "غير مصرح بالوصول" }, { status: 401 });
  }

  // ✅ جلب بيانات المستخدم (التي تشمل city_id مباشرةً)
  const { data: userData, error: userError } = await supabase
    .from("users")
    .select("arabic_name, img_url, city_id")
    .eq("id", user.id)
    .single();

  if (userError || !userData) {
    console.error("خطأ جلب بيانات المستخدم:", userError);
    return NextResponse.json(
      { error: "فشل جلب بيانات المستخدم" },
      { status: 404 }
    );
  }

  // ✅ جلب المهن (jobs)
  const { data: jobs, error: jobsError } = await supabase
    .from("jobs")
    .select("id, job_name_ar")
    .order("job_name_ar", { ascending: true });

  if (jobsError) {
    console.error("خطأ جلب المهن:", jobsError);
    return NextResponse.json(
      { error: "فشل جلب أنواع الصيانة" },
      { status: 500 }
    );
  }

  const formattedJobs = (jobs || []).map((job) => ({
    id: job.id,
    name: job.job_name_ar,
  }));

  return NextResponse.json({
    branchName: userData.arabic_name, // نستخدم الاسم كـ "اسم الفرع" مؤقتًا
    photoURL: userData.img_url,
    cityId: userData.city_id, // ← مباشرة من users
    jobs: formattedJobs,
  });
}
