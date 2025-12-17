// src/app/client/hold-requests/page.js
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, PauseCircle } from "lucide-react";
import Header from "@/components/Header";
import BasicCard from "@/components/BasicCard";
import ClientResumeModal from "@/components/ClientResumeModal";
import { toast } from "react-toastify";

export default function ClientHoldRequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const [selectedRequestId, setSelectedRequestId] = useState(null);

  // ✅ جلب معرف المستخدم من جلسة العميل
  useEffect(() => {
    const { createClient } = require("@/utils/supabase/client");
    const supabase = createClient();

    const fetchUser = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();
      if (error || !user) {
        toast.error("يجب تسجيل الدخول لعرض الطلبات.");
        router.push("/login");
        return;
      }
      setUserId(user.id);
    };
    fetchUser();
  }, [router]);

  // ✅ جلب الطلبات المُوقَفة من API
  const fetchHoldRequests = useCallback(async () => {
    if (!userId) return;

    try {
      const res = await fetch("/api/client/hold-requests");
      const data = await res.json();
      if (!res.ok) {
        if (data.error === "غير مصرح بالوصول") {
          router.push("/login");
          return;
        }
        throw new Error(data.error || "فشل التحميل");
      }
      setRequests(data);
    } catch (err) {
      console.error("Error fetching hold requests:", err);
      toast.error("❌ فشل في تحميل الطلبات المُوقَفة.");
    } finally {
      setLoading(false);
    }
  }, [userId, router]);

  // 🔁 Realtime
  useEffect(() => {
    if (!userId) return;

    fetchHoldRequests();

    const { createClient } = require("@/utils/supabase/client");
    const supabase = createClient();

    const channel = supabase
      .channel("client-hold-requests")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "requests",
          filter: `branch_id=eq.${userId}`,
        },
        () => {
          fetchHoldRequests();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, fetchHoldRequests]);

  const openResumeModal = (requestId) => {
    setSelectedRequestId(requestId);
  };

  const handleResumed = () => {
    fetchHoldRequests();
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header pageTitle="الطلبات المُوقَفة">
        <button onClick={() => router.back()}>
          <ArrowRight className="text-text-header" />
        </button>
      </Header>

      <main className="flex-1 p-4 sm:p-6">
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center py-10 text-text">
            <PauseCircle className="w-12 h-12 mx-auto text-hint mb-3" />
            <p className="text-lg">لا توجد طلبات مُوقَفة حاليًا</p>
          </div>
        ) : (
          <div className="space-y-6">
            {requests.map((request) => (
              <div key={request.id} className="space-y-3">
                <BasicCard
                  requestId={request.id}
                  customStyle="border-r-4 border-error"
                  showDescription={true}
                  showComments={true}
                  item={request}
                  showLiveTimer={true}
                  showLastUpdate={true}
                />
                <button
                  onClick={() => openResumeModal(request.id)}
                  className="w-full py-2.5 bg-success text-text-header rounded-lg font-bold hover:bg-success/90 transition"
                >
                  إرسال رد
                </button>
              </div>
            ))}
          </div>
        )}
      </main>

      <ClientResumeModal
        isOpen={!!selectedRequestId}
        onClose={() => setSelectedRequestId(null)}
        requestId={selectedRequestId}
        onResumed={handleResumed}
      />
    </div>
  );
}
