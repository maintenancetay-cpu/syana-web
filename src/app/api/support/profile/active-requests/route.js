// src\app\api\support\profile\active-requests\route.js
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

  // جلب الطلبات النشطة مع حقول الإيقاف
  const { data, error } = await supabase
    .from("request_support")
    .select(
      `
  requests (
    id,
    title,
    description,
    job_id,
    city_id,
    start_time,
    update_time,
    status,
    hold_start_time,
    hold_reason,
    resume_time,
    branch_id,
    resume_comment,
    solve_time
  )
`
    )

    .eq("worker_id", user.id);

  if (error) {
    console.error("Error fetching active requests:", error);
    return NextResponse.json({ error: "فشل جلب الطلبات" }, { status: 500 });
  }

  // استخراج الطلبات وفلترتها
  const activeRequests = data
    .map((r) => r.requests)
    .filter((req) => req && req.status === true && req.solve_time === null)
    .sort((a, b) => new Date(b.start_time) - new Date(a.start_time));

  return NextResponse.json(activeRequests);
}
