// src/app/api/client/history/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const showArchive = searchParams.get("showArchive") === "true";
  const page = parseInt(searchParams.get("page") || "0");
  const limit = 10;
  const from = page * limit;
  const to = from + limit - 1;

  const supabase = await createClient();

  // ✅ التحقق من الهوية بشكل صحيح
  const { data: { user } = {}, error: authError } =
    await supabase.auth.getUser();
  if (authError || !user) {
    return NextResponse.json({ error: "غير مصرح بالوصول" }, { status: 401 });
  }

  let query = supabase
    .from("requests")
    .select(
      `
      *,
      job:jobs!job_id(job_name_ar),
      city:cities!city_id(city_name_ar),
      branch:users!branch_id(arabic_name)
    `
    )
    .eq("branch_id", user.id)
    .eq("status", false)
    .order("end_time", { ascending: false })
    .range(from, to);

  // ✅ عند عدم عرض الأرشيف: نُرجع الطلبات المغلقة في الشهر الحالي
  if (!showArchive) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59
    );

    query = query
      .gte("end_time", startOfMonth.toISOString())
      .lte("end_time", endOfMonth.toISOString());
  }

  const { data, error } = await query;

  if (error) {
    console.error("History API error:", error);
    return NextResponse.json({ error: "فشل جلب الطلبات" }, { status: 500 });
  }

  return NextResponse.json({ requests: data });
}
