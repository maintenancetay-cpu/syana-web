// src/app/client/manage/actions.js
"use server";

import { createClient } from "@/utils/supabase/server";

export async function updateRequest(formData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { error: "غير مصرّح به" };
  }

  const id = formData.get("id");
  const title = formData.get("title")?.trim();
  const description = formData.get("description")?.trim();

  if (!id || !title || !description) {
    return { error: "بيانات ناقصة" };
  }

  if (title.length > 255) {
    return { error: "العنوان لا يجب أن يتجاوز 255 حرفًا" };
  }

  // ✅ التصحيح هنا: تفكيك data و error بشكل صحيح
  const { data: existing, error: checkError } = await supabase
    .from("requests")
    .select("id")
    .eq("id", id)
    .eq("branch_id", user.id)
    .single();

  if (checkError || !existing) {
    return { error: "الطلب غير موجود أو غير مصرّح به" };
  }

  const { error } = await supabase
    .from("requests")
    .update({ title, description, update_time: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    return { error: error.message || "فشل الحفظ" };
  }

  return { success: true };
}
