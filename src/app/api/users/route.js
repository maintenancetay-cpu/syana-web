// src/app/api/users/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET() {
  const supabase = await createClient();

  // ✅ التحقق من الهوية (ضروري لأمان النظام)
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "غير مصرح بالوصول" }, { status: 401 });
  }

  // ✅ جلب المستخدمين (مع حماية البيانات الحساسة)
  const { data, error } = await supabase
    .from("users")
    .select("id, arabic_name, english_name, city_id")
    .order("arabic_name", { ascending: true });

  if (error) {
    return NextResponse.json({ error: "فشل جلب المستخدمين" }, { status: 500 });
  }

  return NextResponse.json(data);
}
