import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function POST(request) {
  const { requestId, reason } = await request.json();

  if (!requestId || !reason) {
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

  // التحقق من أن الطلب نشط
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

  // ✅ التحقق من أن المستخدم قد قبل هذا الطلب
  let assignment;
  let assignError;

  try {
    ({ data: assignment, error: assignError } = await supabase
      .from("request_support")
      .select("*") // يمكنك استخدام "1" إذا أردت، لكن "*" أكثر أمانًا مع single()
      .eq("request_id", requestId)
      .eq("worker_id", user.id)
      .single()); // ← تم التغيير من maybeSingle() إلى single()
  } catch (err) {
    console.error("Unexpected error during assignment check:", err);
    return NextResponse.json(
      { error: "فشل في التحقق من الصلاحية: " + err.message },
      { status: 500 }
    );
  }

  if (assignError) {
    // كود الخطأ PGRST116 يعني "لم يتم العثور على سجل"
    if (assignError.code === "PGRST116") {
      return NextResponse.json(
        { error: "ليس لديك صلاحية لإيقاف هذا الطلب" },
        { status: 403 }
      );
    }

    // أي خطأ آخر (مثل عمود غير موجود، إلخ)
    console.error("Database error during assignment check:", assignError);
    return NextResponse.json(
      { error: "فشل في التحقق من الصلاحية: " + assignError.message },
      { status: 500 }
    );
  }

  // ✅ الآن نتأكد أن المستخدم مخوّل

  // تنفيذ الإيقاف عبر RPC
  const { error: rpcError } = await supabase.rpc("hold_request", {
    p_request_id: requestId,
    p_hold_reason: reason.trim(),
  });

  if (rpcError) {
    console.error("RPC error in hold_request:", rpcError);
    return NextResponse.json(
      { error: rpcError.message || "فشل في إيقاف الطلب" },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
