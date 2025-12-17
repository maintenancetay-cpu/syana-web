// src/app/api/support/details/request/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const requestId = searchParams.get("id");

  if (!requestId || typeof requestId !== "string") {
    return NextResponse.json({ error: "معرف الطلب مطلوب" }, { status: 400 });
  }

  const supabase = await createClient();

  // التحقق من الهوية
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "غير مصرح بالوصول" }, { status: 401 });
  }

  // جلب بيانات الطلب
  const { data: reqData, error: reqError } = await supabase
    .from("requests")
    .select(
      `
      *,
      cities:city_id(city_name_ar),
      jobs:job_id(job_name_ar),
      users:branch_id(arabic_name)
    `
    )
    .eq("id", requestId)
    .single();

  if (reqError || !reqData || reqData.status === false) {
    return NextResponse.json(
      { error: "الطلب غير نشط أو غير موجود" },
      { status: 404 }
    );
  }

  // جلب الصور
  const { data: images, error: imgError } = await supabase
    .from("request_images")
    .select("image_url")
    .eq("request_id", requestId);

  return NextResponse.json({
    request: {
      ...reqData,
      branch_name: reqData.users?.arabic_name || "غير معروف",
      job_name: reqData.jobs?.job_name_ar || "غير محدد",
    },
    images: imgError ? [] : images || [],
    isResolved: !!reqData.solve_time,
  });
}
