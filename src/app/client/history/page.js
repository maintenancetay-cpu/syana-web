// src/app/client/history/page.js
"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { ArrowRight, Inbox } from "lucide-react";
import Header from "@/components/Header";
import BasicCard from "@/components/BasicCard";

export default function RepairsHistoryPage() {
  const [showArchive, setShowArchive] = useState(false);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const loaderRef = useRef(null);
  const limit = 10;

  // ✅ جلب الطلبات + دمج أسماء الفروع (branch_name)
  const fetchRequests = useCallback(
    async (pageNumber = 0, reset = false) => {
      try {
        const url = new URL("/api/client/history", window.location.origin);
        url.searchParams.set("showArchive", showArchive.toString());
        url.searchParams.set("page", pageNumber.toString());

        const res = await fetch(url);
        const data = await res.json();

        if (!res.ok) {
          if (data.error === "غير مصرح بالوصول") {
            window.location.href = "/login";
            return;
          }
          throw new Error(data.error || "فشل التحميل");
        }

        // ✅ جلب أسماء الفروع من /api/users
        const usersRes = await fetch("/api/users");
        const usersData = await usersRes.json();
        if (!usersRes.ok) throw new Error("فشل جلب أسماء الفروع");

        const branchesMap = {};
        usersData.forEach((user) => {
          branchesMap[user.id] = user.arabic_name;
        });

        const requestsWithBranchNames = data.requests.map((req) => ({
          ...req,
          branch_name: branchesMap[req.branch_id] || "غير معروف",
        }));

        if (data.requests.length < limit) {
          setHasMore(false);
        }

        setRequests((prev) => {
          if (reset) return requestsWithBranchNames;
          const existingIds = new Set(prev.map((r) => r.id));
          const newOnes = requestsWithBranchNames.filter(
            (r) => !existingIds.has(r.id)
          );
          return [...prev, ...newOnes];
        });
      } catch (err) {
        console.error("❌ خطأ في جلب الطلبات:", err);
        setError("فشل تحميل سجل الطلبات");
      } finally {
        setLoading(false);
      }
    },
    [showArchive]
  );

  // ✅ إعادة تحميل عند تغيير الأرشيف
  useEffect(() => {
    setLoading(true);
    setError(null);
    setRequests([]);
    setPage(0);
    setHasMore(true);
    fetchRequests(0, true);
  }, [showArchive, fetchRequests]);

  // ✅ تحميل المزيد عند التمرير
  useEffect(() => {
    if (page > 0) {
      fetchRequests(page, false);
    }
  }, [page, fetchRequests]);

  // ✅ Intersection Observer للتحميل عند الوصول للنهاية
  useEffect(() => {
    if (!hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold: 1.0 }
    );

    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }

    return () => {
      if (loaderRef.current) observer.unobserve(loaderRef.current);
    };
  }, [hasMore, loading]);

  const now = new Date();
  const monthYear = new Intl.DateTimeFormat("ar-EG", {
    month: "long",
    year: "numeric",
  }).format(now);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header pageTitle="سجل الطلبات">
        <button onClick={() => history.back()}>
          <ArrowRight className="text-text-header" />
        </button>
      </Header>

      <div className="p-4 flex justify-between items-center">
        <h2 className="font-bold text-text">
          {showArchive ? "📂 الأرشيف" : `طلبات ${monthYear}`}
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-text">الأرشيف</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={showArchive}
              onChange={(e) => setShowArchive(e.target.checked)}
            />
            <div className="w-11 h-6 bg-hint rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
          </label>
        </div>
      </div>

      <div className="flex-1 p-4 sm:p-6">
        <div className="bg-surface rounded-2xl shadow-lg p-6 border border-input-background">
          {loading && requests.length === 0 ? (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center gap-3 text-error py-8">
              <div className="text-5xl">❌</div>
              <p className="font-bold text-center">حدث خطأ في تحميل البيانات</p>
              <p className="text-center text-sm">{error}</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 text-text py-8">
              <Inbox size={48} className="text-hint" />
              <p className="font-medium text-center text-lg">
                {showArchive
                  ? "لا توجد طلبات منتهية في الأرشيف"
                  : `لا توجد طلبات منتهية في ${monthYear}`}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {requests.map((req) => (
                  <BasicCard
                    key={req.id}
                    item={req}
                    requestId={req.id}
                    showEndDate={true}
                    showDuration={true}
                    showDescription={true}
                    showComments={true}
                    showRating={true}
                    showLastUpdate={true}
                    customStyle="border-r-4 border-success"
                  />
                ))}
              </div>

              {hasMore && (
                <div
                  ref={loaderRef}
                  className="flex justify-center items-center py-6"
                >
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
