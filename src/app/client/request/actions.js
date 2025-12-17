// src/app/client/request/actions.js
"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function createRequest(formData) {
  const supabase = await createClient();

  // ✅ التحقق من هوية المستخدم
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return { success: false, error: "غير مصرّح به" };
  }

  // ✅ جلب دور المستخدم
  const { data: userData, error: userError } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (userError || !userData) {
    return { success: false, error: "فشل جلب بيانات الحساب" };
  }

  if (userData.role !== "branch") {
    return { success: false, error: "ليس لديك صلاحية إنشاء طلبات الصيانة" };
  }

  const cityId = formData.get("cityId");
  const jobId = formData.get("jobId");
  const title = formData.get("title")?.trim();
  const description = formData.get("description")?.trim();

  if (!cityId || !jobId || !title || !description) {
    return { success: false, error: "جميع الحقول مطلوبة" };
  }

  if (title.length < 5) {
    return { success: false, error: "العنوان يجب أن يكون 5 أحرف على الأقل" };
  }

  if (description.length < 10) {
    return { success: false, error: "الوصف يجب أن يكون 10 أحرف على الأقل" };
  }

  // ✅ جمع الصور
  const images = [];
  for (let [key, value] of formData.entries()) {
    if (key === "images") {
      images.push(value);
    }
  }

  // if (images.length === 0) {
  //   return { success: false, error: "يجب إضافة صورة واحدة على الأقل" };
  // }

  try {
    // ✅ رفع الصور إلى Supabase Storage — التصحيح هنا!
    const uploadedUrls = [];
    for (const image of images) {
      // التحقق من أن القيمة ملف فعلي (اختياري لكن موصى به)
      if (!(image instanceof File) || image.size === 0) {
        continue; // أو أَعِد خطأ إذا أردت التشدّد
      }

      const fileName = `requests/${user.id}/${Date.now()}_${Math.random()
        .toString(36)
        .substring(2, 10)}_${image.name}`;

      // ⚠️ تم تغيير "requests" إلى "request-images"
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("request-images") // ← التصحيح الأول
        .upload(fileName, image);

      if (uploadError) {
        console.error("فشل رفع الصورة:", uploadError);
        return { success: false, error: "فشل رفع إحدى الصور" };
      }

      // ⚠️ نفس التصحيح هنا
      const { data: publicUrlData } = supabase.storage
        .from("request-images") // ← التصحيح الثاني
        .getPublicUrl(uploadData.path);

      uploadedUrls.push(publicUrlData.publicUrl);
    }

    // if (uploadedUrls.length === 0) {
    //   return { success: false, error: "لم يتم رفع أي صور صالحة" };
    // }

    // ✅ استدعاء الدالة مع الصور
    const { data: result, error: createError } = await supabase.rpc(
      "create_request_with_images",
      {
        p_branch_id: user.id,
        p_city_id: cityId,
        p_job_id: jobId,
        p_title: title,
        p_description: description,
        p_images: uploadedUrls,
      }
    );

    if (createError) {
      console.error("خطأ في إنشاء الطلب:", createError);
      return { success: false, error: "فشل إنشاء الطلب. حاول لاحقًا." };
    }

    revalidatePath("/client/manage");
    return { success: true, requestId: result };
  } catch (err) {
    console.error("استثناء غير متوقع:", err);
    return { success: false, error: "حدث خطأ غير متوقع" };
  }
}
