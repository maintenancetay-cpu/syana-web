// src/app/support/profile/page.js
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, User as UserIcon, Inbox } from "lucide-react";
import Image from "next/image";
import Header from "@/components/Header";
import BasicCard from "@/components/BasicCard";
import ChangePasswordDialog from "@/components/ChangePassword";

export default function ProfilePage() {
  const router = useRouter();
  const [userData, setUserData] = useState(null);
  const [activeRequests, setActiveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showChangePassword, setShowChangePassword] = useState(false);

  // ✅ جلب بيانات المستخدم من API
  const fetchUserData = useCallback(async () => {
    try {
      const res = await fetch("/api/support/profile/user");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل التحميل");
      setUserData(data);
    } catch (err) {
      console.error("خطأ في جلب بيانات المستخدم:", err);
      setError(err.message);
    }
  }, []);

  // ✅ جلب الطلبات النشطة مع اسم الفرع
  const fetchActiveRequests = useCallback(async () => {
    try {
      const res = await fetch("/api/support/profile/active-requests");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل جلب الطلبات");

      const usersRes = await fetch("/api/users");
      const usersData = await usersRes.json();
      if (!usersRes.ok) throw new Error("فشل جلب أسماء الفروع");

      const branchesMap = {};
      usersData.forEach((user) => {
        branchesMap[user.id] = user.arabic_name;
      });

      const requestsWithBranchNames = data.map((req) => ({
        ...req,
        branch_name: branchesMap[req.branch_id] || "غير معروف",
      }));

      setActiveRequests(requestsWithBranchNames);
    } catch (err) {
      console.error("خطأ في جلب الطلبات:", err);
      setError(err.message);
    }
  }, []);

  // 🔁 Realtime (يظل في العميل)
  useEffect(() => {
    if (activeRequests.length === 0) return;

    const { createClient } = require("@/utils/supabase/client");
    const supabase = createClient();

    const requestIds = activeRequests.map((r) => `'${r.id}'`).join(",");
    const requestsChannel = supabase
      .channel("worker-requests")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "requests",
          filter: requestIds ? `id=in.(${requestIds})` : "id=eq.null",
        },
        () => fetchActiveRequests()
      )
      .subscribe();

    const supportChannel = supabase
      .channel("worker-support")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "request_support",
          filter: `worker_id=eq.${userData?.id || "null"}`,
        },
        () => fetchActiveRequests()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(requestsChannel);
      supabase.removeChannel(supportChannel);
    };
  }, [activeRequests, userData?.id, fetchActiveRequests]);

  // 🔄 تحميل أولي
  useEffect(() => {
    fetchUserData();
    fetchActiveRequests();
  }, [fetchUserData, fetchActiveRequests]);

  // 🧭 التنقل
  const handleDetails = (requestId) => {
    router.push(`/support/details?id=${requestId}`);
  };

  // 🖼️ الواجهة
  if (loading && !userData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header pageTitle="الملف الشخصي">
          <button onClick={() => router.back()}>
            <ArrowRight className="text-text-header" />
          </button>
        </Header>
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-error p-6">
          <div className="text-5xl">❌</div>
          <p className="font-bold text-lg">حدث خطأ في تحميل البيانات</p>
          <p className="text-center">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header pageTitle="الملف الشخصي">
        <button onClick={() => router.back()}>
          <ArrowRight className="text-text-header" />
        </button>
      </Header>

      <div className="flex-1 p-4 sm:p-6">
        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-input-background">
          {userData && (
            <div className="flex items-center gap-4 mb-8">
              <div className="w-20 h-20 rounded-full bg-input-background flex items-center justify-center overflow-hidden relative">
                {userData.img_url ? (
                  <Image
                    src={userData.img_url}
                    alt="User"
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                ) : (
                  <UserIcon className="text-hint w-10 h-10" />
                )}
              </div>
              <div>
                <h2 className="text-xl font-bold text-text">
                  {userData.user_name}
                </h2>
                <p className="text-sm text-secondary-text">
                  {userData.username}
                </p>
                <p className="text-sm text-secondary-text">
                  {userData.jobs.length > 0
                    ? `التخصص: ${userData.jobs.join(" - ")}`
                    : "لا يوجد تخصصات"}
                </p>
                <button
                  onClick={() => setShowChangePassword(true)}
                  className="text-primary text-sm underline mt-1 hover:text-primary/80 transition"
                >
                  تغيير كلمة المرور
                </button>
              </div>
            </div>
          )}

          <h3 className="text-lg font-bold text-text mb-4">
            أعمال الصيانة النشطة
          </h3>

          {activeRequests.length === 0 ? (
            <div className="flex flex-col items-center gap-3 text-text">
              <Inbox size={48} className="text-hint" />
              <p className="font-medium text-lg">⚠️ لا يوجد طلبات نشطة</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeRequests.map((req) => (
                <div key={req.id} className="space-y-3">
                  <BasicCard
                    key={req.id}
                    item={req}
                    requestId={req.id}
                    showDescription={true}
                    showLiveTimer={true}
                    showLastUpdate={!!req.update_time}
                    actionButtonLabel="التفاصيل"
                    onActionButtonClick={handleDetails}
                    showHoldSection={true}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showChangePassword && (
        <ChangePasswordDialog onClose={() => setShowChangePassword(false)} />
      )}
    </div>
  );
}
