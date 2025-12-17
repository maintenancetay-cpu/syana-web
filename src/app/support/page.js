// src/app/support/page.js
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { User } from "lucide-react";
import Header from "@/components/Header";
import BasicCard from "@/components/BasicCard";

const STORAGE_KEY = "support_requests_cache";

export default function SupportHome() {
  const router = useRouter();
  const [workerName, setWorkerName] = useState("Loading...");
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const isRealtimeUpdate = useRef(false);

  // ✅ 1. استعادة الحالة من sessionStorage عند التحميل الأولي
  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const { workerName, requests, page, hasMore } = JSON.parse(saved);
        setWorkerName(workerName || "Loading...");
        setRequests(requests || []);
        setPage(page || 0);
        setHasMore(hasMore !== undefined ? hasMore : true);
        setLoading(false);
      } catch (e) {
        console.warn("Failed to restore cache");
      }
    }
  }, []);

  // ✅ 2. حفظ الحالة في sessionStorage عند التغيير
  useEffect(() => {
    if (!loading && workerName !== "Loading...") {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ workerName, requests, page, hasMore })
      );
    }
  }, [workerName, requests, page, hasMore, loading]);

  const fetchRequests = useCallback(
    async (pageNumber = 0, isInitial = false) => {
      try {
        console.log(`🚀 Fetching requests for page: ${pageNumber}`); // ✅ Log للتأكد من التنفيذ

        setLoading(true);
        const res = await fetch(`/api/support/requests?page=${pageNumber}`);
        console.log(`📡 Response status: ${res.status}`); // ✅ Log حالة الاستجابة

        if (!res.ok) {
          const errorData = await res
            .json()
            .catch(() => ({ error: "Unknown error" }));
          throw new Error(errorData.error || "فشل تحميل البيانات");
        }

        const data = await res.json();
        console.log("📦 Received data:", data); // ✅ Log البيانات الواردة

        if (pageNumber === 0 && isInitial) {
          setWorkerName(data.workerName || "عامل");
        }

        setHasMore(data.hasMore);

        setRequests((prev) => {
          const existingIds = new Set(prev.map((r) => r.id));
          const newOnes = data.requests.filter((r) => !existingIds.has(r.id));

          let updatedRequests;
          if (pageNumber === 0 && isRealtimeUpdate.current) {
            updatedRequests = [...prev, ...newOnes];
          } else if (pageNumber === 0) {
            updatedRequests = data.requests;
          } else {
            updatedRequests = [...prev, ...newOnes];
          }

          return updatedRequests.sort(
            (a, b) => new Date(b.start_time) - new Date(a.start_time)
          );
        });

        if (isRealtimeUpdate.current) {
          isRealtimeUpdate.current = false;
        }
      } catch (err) {
        console.error("❌ Error in fetchRequests:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ✅ 3. التحميل الأولي (بدون اعتماد على sessionStorage فقط)
  useEffect(() => {
    // دائمًا نحاول تحميل الصفحة 0 أولًا، حتى لو كان هناك بيانات محفوظة
    fetchRequests(0, true);
  }, [fetchRequests]); // ⚠️ تأكد أن fetchRequests مُعرّفة بشكل صحيح

  // ✅ 4. Infinite scroll
  useEffect(() => {
    if (page > 0) {
      fetchRequests(page);
    }
  }, [page, fetchRequests]);

  // ✅ 5. Realtime
  useEffect(() => {
    const { createClient } = require("@/utils/supabase/client");
    const supabase = createClient();

    const channel = supabase
      .channel("support-requests-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "requests" },
        () => {
          console.log("🔄 Realtime update triggered");
          isRealtimeUpdate.current = true;
          fetchRequests(0);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchRequests]);

  // ✅ 6. scroll listener
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >=
          document.body.offsetHeight - 200 &&
        !loading &&
        hasMore
      ) {
        setPage((prev) => prev + 1);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, hasMore]);

  const handleDetails = (requestId) => {
    router.push(`/support/details?id=${requestId}`);
  };

  const goToProfile = () => {
    router.push("/support/profile");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header pageTitle="طلبات الدعم">
        <button
          onClick={goToProfile}
          className="flex flex-col items-center focus:outline-none"
        >
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-input-background overflow-hidden flex items-center justify-center">
            <User className="text-text-header" size={28} />
          </div>
          <p className="text-xs sm:text-sm font-bold text-text-header mt-1 hover:underline transition">
            {workerName}
          </p>
        </button>
      </Header>

      <div className="flex-1 p-4 sm:p-6">
        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-input-background">
          {loading && requests.length === 0 ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center gap-3 text-error py-8">
              <div className="text-5xl">❌</div>
              <p className="font-bold text-center">حدث خطأ</p>
              <p className="text-center text-sm">{error}</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 text-text py-8">
              <p className="font-medium text-center text-lg">
                لا توجد طلبات متوافقة مع وظائفك في مدينتك
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((req) => (
                <BasicCard
                  key={req.id}
                  item={req}
                  requestId={req.id}
                  showDescription={true}
                  showLiveTimer={true}
                  showLastUpdate={!!req.update_time}
                  actionButtonLabel="التفاصيل"
                  onActionButtonClick={handleDetails}
                />
              ))}
              {loading && requests.length > 0 && (
                <div className="flex justify-center items-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
