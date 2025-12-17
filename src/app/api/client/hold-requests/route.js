// src/app/api/client/hold-requests/route.js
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

  // جلب الطلبات المُوقَفة مع سبب الوقف
  const { data, error } = await supabase
    .from("requests")
    .select(
      `
      *,
      hold_reason,
      cities:city_id(city_name_ar),
      jobs:job_id(job_name_ar),
      users:branch_id(arabic_name)
      hold_reason,
      resume_time,
      resume_comment,
      solve_time
    `
    )
    .eq("branch_id", user.id)
    .eq("hold_used", true)
    .is("resume_time", null)
    .eq("status", true)
    .order("hold_start_time", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "فشل جلب الطلبات" }, { status: 500 });
  }

  const formatted = data.map((req) => ({
    ...req,
    branch_name: req.users?.arabic_name || "غير معروف",
    job_name: req.jobs?.job_name_ar || "غير محدد",
  }));

  return NextResponse.json(formatted);
}
