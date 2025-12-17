// src/app/api/support/accept/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request) {
  const { requestId, needsHelp, helpCount } = await request.json();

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

  // التحقق من وجود الطلب وكونه نشطًا
  const { data: existingRequest, error: reqError } = await supabase
    .from("requests")
    .select("id, status")
    .eq("id", requestId)
    .eq("status", true)
    .single();

  if (reqError || !existingRequest) {
    return NextResponse.json(
      { error: "الطلب غير موجود أو غير نشط" },
      { status: 404 }
    );
  }

  // التحقق من أن المستخدم لم يقبل الطلب مسبقًا
  const { data: existingAssignment, error: assignmentError } = await supabase
    .from("request_support")
    .select("id")
    .eq("request_id", requestId)
    .eq("worker_id", user.id)
    .maybeSingle(); // ← استخدام maybeSingle() أفضل لأن single() يُرجع خطأ إذا لم يوجد سجل

  // إذا وُجد تعيين سابق، نُرجع خطأ
  if (existingAssignment) {
    return NextResponse.json(
      { error: "لقد قبلت هذا الطلب مسبقًا" },
      { status: 400 }
    );
  }

  // تنفيذ القبول عبر دالة RPC
  const { data, error: rpcError } = await supabase.rpc("accept_request", {
    p_request_id: requestId,
    p_worker_id: user.id,
    p_needs_help: needsHelp,
    p_help_count: helpCount || 0,
  });

  if (rpcError) {
    console.error("RPC Error:", rpcError);
    return NextResponse.json({ error: rpcError.message }, { status: 500 });
  }

  const result = data?.[0];
  if (!result?.success) {
    return NextResponse.json(
      { error: result?.message || "فشل في قبول الطلب" },
      { status: 400 }
    );
  }

  return NextResponse.json({ success: true });
}
