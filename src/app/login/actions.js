// app/login/actions.js
"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

/**
 * دالة مساعدة لتحويل أخطاء Supabase إلى رسائل عربية
 */
function getErrorMessage(error) {
  if (!error) return "حدث خطأ غير معروف";
  const msg = error.message?.toLowerCase() || "";
  if (msg.includes("invalid login credentials"))
    return "اسم المستخدم أو كلمة المرور غير صحيحة";
  if (msg.includes("email not confirmed"))
    return "البريد الإلكتروني لم يتم تفعيله بعد";
  if (msg.includes("user not found")) return "هذا المستخدم غير موجود";
  if (msg.includes("too many attempts"))
    return "تم حظر الحساب مؤقتًا. حاول لاحقًا";
  if (msg.includes("email")) return "البريد الإلكتروني غير صحيح";
  return "حدث خطأ أثناء تسجيل الدخول. حاول مرة أخرى";
}

export async function login(formData) {
  const username = formData.get("username")?.toString().trim();
  const password = formData.get("password")?.toString();

  if (!username || !password) {
    throw new Error("الرجاء إدخال اسم المستخدم وكلمة المرور");
  }

  // ✅ نفس منطق النظام القديم: إنشاء البريد تلقائيًا
  const email = `${username.toLowerCase()}@tay.com`;

  const supabase = await createClient();

  // ✅ تسجيل الدخول مباشرة باستخدام البريد المُنشأ
  const { error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) {
    throw new Error(getErrorMessage(authError));
  }

  // ✅ التوجيه إلى /redirect (حيث سيتم تحديد الدور لاحقًا)
  redirect("/redirect");
}
