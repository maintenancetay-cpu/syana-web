// src/app/branch/manage-requests/page.jsx
"use client";

import { useState, useEffect } from "react";
import { ArrowRight, Inbox } from "lucide-react";
import { toast } from "react-toastify";

import Header from "@/components/Header";
import Dropdown from "@/components/Dropdown";
import BasicCard from "@/components/BasicCard";
import EditRequest from "@/components/EditRequest";
import ConfirmClosureRequests from "@/components/ConfirmClosureRequests";

export default function ManageRequests() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [requests, setRequests] = useState([]);
  const [loadingReqs, setLoadingReqs] = useState(true);
  const [editingRequest, setEditingRequest] = useState(null);
  const [confirmRequest, setConfirmRequest] = useState(null);

  // ✅ جلب المهن من API
  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await fetch("/api/jobs");
        const data = await res.json();
        if (res.ok) {
          setJobs(data.jobs || []);
        } else {
          toast.error("فشل جلب قائمة المهن");
        }
      } catch (err) {
        console.error("Error loading jobs:", err);
        toast.error("حدث خطأ أثناء تحميل المهن");
      } finally {
        setLoadingJobs(false);
      }
    };
    loadJobs();
  }, []);

  // ✅ جلب الطلبات من API
  const loadRequests = async () => {
    setLoadingReqs(true);
    try {
      const url = selectedJobId
        ? `/api/requests/list?jobId=${selectedJobId}`
        : "/api/requests/list";

      const res = await fetch(url);
      const data = await res.json();

      if (res.ok) {
        setRequests(data.requests || []);
      } else {
        if (data.error === "غير مصرح بالوصول" || data.error === "غير مصرح به") {
          window.location.href = "/login";
        } else {
          toast.error(data.error || "فشل جلب الطلبات");
        }
      }
    } catch (err) {
      console.error("Error loading requests:", err);
      toast.error("حدث خطأ أثناء تحميل الطلبات");
    } finally {
      setLoadingReqs(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [selectedJobId]);

  // ✅ Polling كل 30 ثانية لتحديث الطلبات (بديل مؤقت لـ Realtime)
  useEffect(() => {
    const interval = setInterval(() => {
      loadRequests();
    }, 300000); // كل 30 ثانية

    return () => clearInterval(interval);
  }, [selectedJobId]);

  // ✅ تعديل الطلب
  const handleEditRequest = (request) => {
    setEditingRequest(request);
  };

  const handleEditClose = () => {
    setEditingRequest(null);
  };

  const handleEditUpdated = (updatedRequest) => {
    setRequests((prev) =>
      prev.map((req) => (req.id === updatedRequest.id ? updatedRequest : req))
    );
    setEditingRequest(null);
  };

  // ✅ إغلاق الطلب
  const handleConfirmOpen = (requestId) => {
    const request = requests.find((req) => req.id === requestId);
    if (request) {
      setConfirmRequest(request);
    }
  };

  const handleConfirmClose = async ({ rating, comments }) => {
    if (!confirmRequest) return;

    try {
      const res = await fetch(`/api/requests/close`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          requestId: confirmRequest.id,
          rating,
          comments,
        }),
      });

      const result = await res.json();

      if (res.ok) {
        toast.success("✅ تم إغلاق الطلب بنجاح");
        setRequests((prev) =>
          prev.filter((req) => req.id !== confirmRequest.id)
        );
        setConfirmRequest(null);
      } else {
        toast.error(result.error || "فشل إغلاق الطلب");
      }
    } catch (err) {
      console.error("❌ فشل في إغلاق الطلب:", err);
      toast.error("حدث خطأ أثناء إغلاق الطلب");
    }
  };

  const handleConfirmCancel = () => {
    setConfirmRequest(null);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col font-cairo">
      <Header pageTitle="إدارة الطلبيات">
        <button onClick={() => history.back()}>
          <ArrowRight className="text-white" />
        </button>
      </Header>

      <div className="p-4">
        <div className="bg-surface shadow rounded-xl px-3 py-2">
          {loadingJobs ? (
            <p className="text-center text-secondary-text font-medium">
              جار التحميل...
            </p>
          ) : (
            <Dropdown
              items={jobs}
              selectedId={selectedJobId}
              onSelect={setSelectedJobId}
              placeholder="جميع المهن"
              className="w-full"
            />
          )}
        </div>
      </div>

      <div className="flex-1 p-6">
        <div className="bg-surface rounded-2xl shadow-lg p-6">
          {loadingReqs ? (
            <p className="text-center text-secondary-text font-medium">
              جار التحميل...
            </p>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center gap-3 text-text">
              <Inbox size={48} className="text-hint" />
              <p className="font-medium text-lg">
                {selectedJobId
                  ? "لا توجد طلبات للمهنة المحددة"
                  : "لا توجد طلبات حالياً ✅"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map((req) => (
                <BasicCard
                  key={req.id}
                  requestId={req.id}
                  item={req}
                  showLiveTimer={true}
                  showDescription={true}
                  showLastUpdate={!!req.update_time}
                  actionButtonLabel="إغلاق الطلب"
                  onActionButtonClick={handleConfirmOpen}
                  onEditRequest={handleEditRequest}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* نافذة تعديل الطلب */}
      {editingRequest && (
        <EditRequest
          request={editingRequest}
          onClose={handleEditClose}
          onUpdated={handleEditUpdated}
        />
      )}

      {/* نافذة تأكيد الإغلاق */}
      {confirmRequest && (
        <ConfirmClosureRequests
          workerName={confirmRequest.worker || ""}
          isOpen={true}
          onClose={handleConfirmCancel}
          onConfirm={handleConfirmClose}
        />
      )}
    </div>
  );
}
