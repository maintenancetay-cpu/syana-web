// src/app/api/client/resume/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request) {
  const { requestId, comment } = await request.json();

  if (!requestId || !comment) {
    return NextResponse.json({ error: "بيانات غير كافية" }, { status: 400 });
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

  // التحقق من أن الطلب يخص هذا الفرع
  const { data: existing, error: checkError } = await supabase
    .from("requests")
    .select("id")
    .eq("id", requestId)
    .eq("branch_id", user.id)
    .single();

  if (checkError || !existing) {
    return NextResponse.json(
      { error: "الطلب غير موجود أو لا يخصك" },
      { status: 403 }
    );
  }

  // تحديث الطلب
  const { error: updateError } = await supabase
    .from("requests")
    .update({
      resume_comment: comment.trim(),
      resume_time: new Date().toISOString(),
    })
    .eq("id", requestId);

  if (updateError) {
    return NextResponse.json({ error: "فشل تحديث الطلب" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
