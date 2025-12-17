// src/app/api/support/details/approval-status/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const requestId = searchParams.get("id");

  if (!requestId) {
    return NextResponse.json({ error: "معرف الطلب مطلوب" }, { status: 400 });
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "غير مصرح بالوصول" }, { status: 401 });
  }

  const { count, error } = await supabase
    .from("request_support")
    .select("*", { count: "exact", head: true })
    .eq("request_id", requestId)
    .eq("worker_id", user.id);

  if (error) {
    return NextResponse.json(
      { error: "فشل التحقق من الحالة" },
      { status: 500 }
    );
  }

  return NextResponse.json({ isApproved: count > 0 });
}
