import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get("jobId");

  const supabase = await createClient();

  // ✅ التحقق من الهوية
  const { data: { user } = {}, error: authError } =
    await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "غير مصرح بالوصول" }, { status: 401 });
  }

  // ✅ جلب اسم الفرع (أي اسم المستخدم الحالي)
  const { data: userData, error: userError } = await supabase
    .from("users")
    .select("arabic_name")
    .eq("id", user.id)
    .single();

  if (userError) {
    console.error("Failed to fetch user data:", userError);
    return NextResponse.json(
      { error: "فشل تحميل بيانات الفرع" },
      { status: 500 }
    );
  }

  const branchName = userData?.arabic_name || "غير معروف";

  // ✅ جلب الطلبات
  let query = supabase
    .from("requests")
    .select(
      `
      id,
      title,
      description,
      job_id,
      start_time,
      update_time,
      status,
      hold_reason,
      city_id,
      branch_id,
      hold_used,
      hold_start_time,
      hold_reason,
      resume_time,
      resume_comment,
      resume_time
    `
    )
    .eq("branch_id", user.id)
    .eq("status", true); // status boolean
  if (jobId) {
    const jobIdNum = parseInt(jobId, 10);
    if (!isNaN(jobIdNum)) {
      query = query.eq("job_id", jobIdNum);
    }
  }

  const { data, error } = await query.order("start_time", { ascending: false });

  if (error) {
    console.error("Database error:", error);
    return NextResponse.json({ error: "فشل جلب الطلبات" }, { status: 500 });
  }

  // ✅ إضافة اسم الفرع لكل طلب
  const requests = data
    .map((req) => ({
      ...req,
      worker: "غير معروف", // كما كان
      branch_name: branchName, // 👈 هنا نضيف اسم الفرع
    }))
    .filter(
      (req) =>
        !(
          req.resume_time === null &&
          req.hold_start_time !== null &&
          req.hold_used == true
        )
    );
  return NextResponse.json({ requests });
}
