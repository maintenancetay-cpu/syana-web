// src/app/api/support/requests/route.js
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "0");
    const limit = 10;
    const from = page * limit;
    const to = from + limit - 1;

    const supabase = await createClient();

    // 1. التحقق من الهوية
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "غير مصرح بالوصول" }, { status: 401 });
    }

    // 2. جلب بيانات المستخدم
    const { data: userData, error: userErr } = await supabase
      .from("users")
      .select("city_id, arabic_name, english_name")
      .eq("id", user.id)
      .single();

    if (userErr || !userData?.city_id) {
      return NextResponse.json(
        { error: "بيانات المستخدم غير مكتملة" },
        { status: 400 }
      );
    }

    const workerName = userData.arabic_name || userData.english_name;
    const city_id = userData.city_id;

    // 3. جلب وظائف المستخدم
    const { data: userJobs, error: jobsErr } = await supabase
      .from("user_jobs")
      .select("job_id")
      .eq("user_id", user.id);

    const jobIds = userJobs?.map((j) => j.job_id) || [];
    if (jobIds.length === 0) {
      return NextResponse.json({ workerName, requests: [], hasMore: false });
    }

    // 4. جلب الطلبات
    const { data: requestsData, error: reqErr } = await supabase
      .from("requests")
      .select("*")
      .eq("status", true)
      .eq("city_id", city_id)
      .in("job_id", jobIds)
      .order("start_time", { ascending: false })
      .range(from, to);

    if (reqErr) {
      console.error("Requests error:", reqErr);
      return NextResponse.json({ error: "فشل جلب الطلبات" }, { status: 500 });
    }

    const rawRequests = requestsData || [];

    // 5. فلترة الطلبات المقبولة
    const { data: acceptedData, error: acceptedErr } = await supabase
      .from("request_support")
      .select("request_id")
      .eq("worker_id", user.id);

    const acceptedIds = new Set(
      (acceptedData || []).map((item) => item.request_id)
    );
    const filteredRequests = rawRequests.filter(
      (req) => !acceptedIds.has(req.id)
    );

    // 6. جلب أسماء المهن
    const jobIdsInRequests = [
      ...new Set(filteredRequests.map((r) => r.job_id)),
    ];
    const jobsMap = {};
    if (jobIdsInRequests.length > 0) {
      const { data: jobs, error: jErr } = await supabase
        .from("jobs")
        .select("id, job_name_ar")
        .in("id", jobIdsInRequests);
      if (!jErr && jobs) {
        jobs.forEach((job) => {
          jobsMap[job.id] = job.job_name_ar;
        });
      }
    }

    // 7. جلب أسماء الفروع
    const branchIds = filteredRequests
      .map((r) => r.branch_id)
      .filter((id) => id != null && typeof id === "string" && id.length > 0);

    const branchesMap = {};
    if (branchIds.length > 0) {
      const { data: users, error: uErr } = await supabase
        .from("users")
        .select("id, arabic_name")
        .in("id", branchIds);
      if (!uErr && users) {
        users.forEach((u) => {
          branchesMap[u.id] = u.arabic_name;
        });
      }
    }

    // 8. دمج البيانات
    const enrichedRequests = filteredRequests.map((req) => ({
      ...req,
      job_name: jobsMap[req.job_id] || "غير محدد",
      branch_name: req.branch_id
        ? branchesMap[req.branch_id] || "غير معروف"
        : "غير محدد",
    }));

    const hasMore = rawRequests.length === limit;

    return NextResponse.json({
      workerName,
      requests: enrichedRequests,
      hasMore,
    });
  } catch (error) {
    console.error("Unified API Error:", error);
    return NextResponse.json({ error: "حدث خطأ داخلي" }, { status: 500 });
  }
}
