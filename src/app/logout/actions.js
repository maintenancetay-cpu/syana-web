// src/app/actions.js
"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export async function logout() {
  const supabase = await createClient();

  // ✅ إنهاء الجلسة من الخادم (آمن)
  await supabase.auth.signOut();

  // إعادة التوجيه إلى صفحة تسجيل الدخول
  redirect("/login");
}
