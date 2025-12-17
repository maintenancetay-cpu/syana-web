// src/app/api/requests/close/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request) {
  const { requestId, rating, comments } = await request.json();

  if (!requestId) {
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

  // ✅ تحديث باستخدام الأسماء الصحيحة للحقول
  const { error: updateError } = await supabase
    .from("requests")
    .update({
      status: false, // ✅ صحيح (boolean)
      end_time: new Date().toISOString(), // ✅ استخدم end_time (موجود في الجدول)
      rate: rating || null, // ✅ rate بدل rating
      comments: comments || null, // ✅ comments موجود
    })
    .eq("id", requestId);

  if (updateError) {
    console.error("Update error:", updateError); // ← مهم للتصحيح
    return NextResponse.json({ error: "فشل إغلاق الطلب" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
