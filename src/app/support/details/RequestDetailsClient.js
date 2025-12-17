// src/app/support/details/RequestDetailsClient.js
"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Header from "@/components/Header";
import ButtonSection from "@/components/ButtonSection";
import AcceptRequestModal from "@/components/AcceptRequestModal";
import HoldRequestModal from "@/components/HoldRequestModal";
import ResolveRequestModal from "@/components/ResolveRequestModal";
import { toast } from "react-toastify";

export default function RequestDetailsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestId = searchParams.get("id");

  const [request, setRequest] = useState(null);
  const [requestImages, setRequestImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isApproved, setIsApproved] = useState(false);
  const [isResolved, setIsResolved] = useState(false);
  const [showHoldModal, setShowHoldModal] = useState(false);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  // ✅ جلب بيانات الطلب من API
  const fetchRequestData = useCallback(async () => {
    if (!requestId) {
      toast.error("❌ رابط غير صالح: معرف الطلب مفقود.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/support/details/request?id=${requestId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل التحميل");

      setRequest(data.request);
      setRequestImages(data.images);
      setIsResolved(data.isResolved);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching request data:", err);
      toast.error("❌ حدث خطأ أثناء تحميل البيانات.");
      setLoading(false);
    }
  }, [requestId]);

  // ✅ التحقق من القبول من API
  const checkApproval = useCallback(async () => {
    if (!requestId) return;

    try {
      const res = await fetch(
        `/api/support/details/approval-status?id=${requestId}`
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل التحقق");
      setIsApproved(data.isApproved);
    } catch (err) {
      console.error("Error in checkApproval:", err);
      setIsApproved(false);
    }
  }, [requestId]);

  // 🔁 Realtime (يظل في العميل)
  useEffect(() => {
    if (!requestId) return;

    const { createClient } = require("@/utils/supabase/client");
    const supabase = createClient();

    const requestChannel = supabase
      .channel(`request-${requestId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "requests",
          filter: `id=eq.${requestId}`,
        },
        (payload) => {
          setRequest((prev) => ({ ...prev, ...payload.new }));
          if (payload.new.solve_time) setIsResolved(true);
        }
      )
      .subscribe();

    const supportChannel = supabase
      .channel(`support-${requestId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "request_support",
          filter: `request_id=eq.${requestId}`,
        },
        () => checkApproval()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(requestChannel);
      supabase.removeChannel(supportChannel);
    };
  }, [requestId, checkApproval]);

  // 🔄 تحميل أولي
  useEffect(() => {
    fetchRequestData();
    checkApproval();
  }, [fetchRequestData, checkApproval]);

  // ✅ قبول الطلب عبر API آمن
  const handleAcceptDecision = async (decision) => {
    setShowAcceptModal(false);

    try {
      const res = await fetch("/api/support/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId,
          needsHelp: decision.needsHelp,
          helpCount: decision.helpCount,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        await checkApproval();
        toast.success("✅ تم قبول الطلب بنجاح.");
      } else {
        toast.error(data.error || "فشل في قبول الطلب");
      }
    } catch (err) {
      console.error("Exception in handleAcceptDecision:", err);
      toast.error("❌ حدث خطأ غير متوقع.");
    }
  };

  const handleResume = async () => {
    const { createClient } = require("@/utils/supabase/client");
    const supabase = createClient();
    try {
      await supabase
        .from("requests")
        .update({ resume_time: new Date() })
        .eq("id", requestId);
      toast.success("▶️ تم استئناف الطلب.");
    } catch (err) {
      console.error("Resume error:", err);
      toast.error("❌ فشل في استئناف الطلب.");
    }
  };

  const handleResolve = async () => {
    const { createClient } = require("@/utils/supabase/client");
    const supabase = createClient();
    try {
      const { error } = await supabase
        .from("requests")
        .update({ solve_time: new Date().toISOString() })
        .eq("id", requestId);
      if (error) throw error;
      setIsResolved(true);
      setShowResolveModal(false);
      toast.success("🎉 تم تسجيل وقت الحل بنجاح.");
    } catch (err) {
      console.error("Resolve error:", err);
      toast.error("❌ فشل في تسجيل وقت الحل.");
    }
  };

  const openImageModal = (imageUrl) => {
    setSelectedImage(imageUrl);
    setIsImageModalOpen(true);
  };

  const closeImageModal = () => {
    setIsImageModalOpen(false);
    setSelectedImage(null);
  };

  // 🖼️ الواجهة
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header pageTitle="تفاصيل الطلب">
          <button onClick={() => router.back()}>
            <ArrowRight className="text-text-header" />
          </button>
        </Header>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header pageTitle="تفاصيل الطلب">
          <button onClick={() => router.back()}>
            <ArrowRight className="text-text-header" />
          </button>
        </Header>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-error text-lg font-semibold">
            ❌ لم يتم العثور على الطلب.
          </p>
        </div>
      </div>
    );
  }

  const isOnHold = !!request.hold_reason && !request.resume_time;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header pageTitle="تفاصيل الطلب">
        <button onClick={() => router.back()}>
          <ArrowRight className="text-text-header" />
        </button>
      </Header>

      <div className="flex-1 p-4 sm:p-6 space-y-6">
        <div className="bg-surface rounded-xl shadow border border-input-background p-5 flex flex-col gap-4 font-medium">
          <p className="font-bold text-text">فرع: {request.branch_name}</p>
          <p className="text-text">
            تاريخ النشر:{" "}
            {new Date(request.start_time).toLocaleDateString("ar-EG")}
          </p>
          {request.update_time && (
            <p className="text-text">
              تاريخ التعديل:{" "}
              {new Date(request.update_time).toLocaleDateString("ar-EG")}
            </p>
          )}
          {request.job_name && (
            <p className="text-text">نوع المشكلة: {request.job_name}</p>
          )}
          <p className="font-semibold text-text">العنوان: {request.title}</p>
          {request.description && (
            <p className="text-text">الوصف: {request.description}</p>
          )}
          {request.hold_reason && (
            <p className="text-error font-medium">
              مُوقَف مؤقتًا: {request.hold_reason}
            </p>
          )}
        </div>

        {Array.isArray(requestImages) && requestImages.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {requestImages.slice(0, 3).map((img, index) => (
              <div
                key={index}
                className="rounded-xl overflow-hidden cursor-pointer hover:opacity-90 transition-opacity aspect-square flex items-center justify-center bg-input-background"
                onClick={() => openImageModal(img.image_url)}
              >
                <Image
                  src={img.image_url}
                  alt={`صورة طلب ${index + 1}`}
                  width={200}
                  height={200}
                  className="w-full h-full object-cover"
                  priority={index === 0}
                />
              </div>
            ))}
          </div>
        )}

        <div className="pt-4">
          {!isApproved ? (
            <ButtonSection
              label="قبول الطلب"
              onClick={() => setShowAcceptModal(true)}
            />
          ) : isResolved ? (
            <div className="text-center py-3 text-success text-lg font-bold">
              ✅ تم حل المشكلة
            </div>
          ) : isOnHold ? (
            <ButtonSection
              label="استئناف"
              onClick={handleResume}
              customStyle="w-full py-4 bg-success text-text-header hover:bg-success/90 text-xl font-bold rounded-lg"
            />
          ) : (
            <div className="flex gap-3">
              <ButtonSection
                label="تم الحل"
                onClick={() => setShowResolveModal(true)}
                customStyle="flex-1 py-4 bg-success text-text-header hover:bg-success/90 text-xl font-bold rounded-lg"
              />
              {!request.hold_used && (
                <ButtonSection
                  label="إيقاف مؤقت"
                  onClick={() => setShowHoldModal(true)}
                  customStyle="flex-1 py-4 bg-error text-text-header hover:bg-error/90 text-xl font-bold rounded-lg"
                />
              )}
            </div>
          )}
        </div>
      </div>

      <AcceptRequestModal
        isOpen={showAcceptModal}
        onClose={() => setShowAcceptModal(false)}
        onConfirm={handleAcceptDecision}
        help={!request.needs_help}
      />
      <HoldRequestModal
        isOpen={showHoldModal}
        onClose={() => setShowHoldModal(false)}
        requestId={requestId}
      />
      <ResolveRequestModal
        isOpen={showResolveModal}
        onClose={() => setShowResolveModal(false)}
        onConfirm={handleResolve}
      />

      {isImageModalOpen && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur z-50 flex items-center justify-center p-4"
          onClick={closeImageModal}
        >
          <div className="relative max-w-4xl max-h-[90vh] w-full">
            <button
              className="absolute top-4 left-4 text-white text-2xl z-10 bg-black/30 rounded-full w-8 h-8 flex items-center justify-center"
              onClick={closeImageModal}
              aria-label="إغلاق"
            >
              ✕
            </button>
            <Image
              src={selectedImage}
              alt="صورة مكبرة"
              width={800}
              height={600}
              className="w-full h-auto max-h-[80vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
}
