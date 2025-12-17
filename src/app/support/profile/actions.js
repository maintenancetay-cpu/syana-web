// src/app/client/profile/actions.js
"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export async function changePassword(formData) {
  const supabase = await createClient();

  // ✅ التحقق الآمن من هوية المستخدم (كما يوصي الدليل)
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: "غير مصرّح به" };
  }

  const newPassword = formData.get("newPassword")?.trim();

  if (!newPassword) {
    return { error: "كلمة المرور الجديدة مطلوبة" };
  }

  if (newPassword.length < 6) {
    return { error: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" };
  }

  // ✅ تغيير كلمة المرور عبر Supabase
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    // Supabase يُرجع أخطاء واضحة (مثل: كلمة المرور ضعيفة)
    return { error: error.message || "فشل تغيير كلمة المرور" };
  }

  return { success: true };
}
