// src/app/api/upload-images/route.js
import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request) {
  const supabase = await createClient();

  // ✅ التحقق من هوية المستخدم (كما في الدليل)
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const requestId = formData.get("requestId");
    const images = formData.getAll("images");

    if (!requestId || images.length === 0) {
      return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
    }

    // ✅ التحقق من أن الطلب يخص هذا المستخدم
    const { data: existing, error: fetchError } = await supabase
      .from("requests")
      .select("id")
      .eq("id", requestId)
      .eq("branch_id", user.id)
      .single();

    if (fetchError || !existing) {
      return NextResponse.json(
        { error: "الطلب غير موجود أو غير مصرّح به" },
        { status: 403 }
      );
    }

    // ✅ رفع الصور واحدة تلو الأخرى
    for (const file of images) {
      if (!file || typeof file === "string") continue;

      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random()
        .toString(36)
        .substring(2)}.${fileExt}`;
      const filePath = `requests/${requestId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("request-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        console.error("فشل رفع الصورة:", uploadError);
        continue; // أو يمكنك إيقاف العملية كليًا
      }

      const { publicUrl } = supabase.storage
        .from("request-images")
        .getPublicUrl(filePath);

      await supabase.from("request_images").insert({
        request_id: requestId,
        image_url: publicUrl,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("خطأ في رفع الصور:", error);
    return NextResponse.json({ error: "فشل رفع الصور" }, { status: 500 });
  }
}
