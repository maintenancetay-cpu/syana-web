// src/components/HoldRequestModal.jsx
"use client";

import { useState } from "react";
import { Loader2, X } from "lucide-react";

export default function HoldRequestModal({ isOpen, onClose, requestId }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!reason.trim()) {
      setError("⚠️ يرجى كتابة سبب الإيقاف");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/support/hold", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, reason: reason.trim() }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccessMsg("✅ تم إيقاف الطلب مؤقتًا بنجاح");
        setTimeout(() => {
          onClose();
        }, 1200);
      } else {
        if (data.error.includes("تم إيقافه مسبقًا")) {
          setError("❌ هذا الطلب تم إيقافه مسبقًا.");
        } else if (
          data.error.includes("غير موجود") ||
          data.error.includes("غير نشط")
        ) {
          setError("❌ الطلب غير موجود أو غير نشط.");
        } else if (data.error.includes("ليس لديك صلاحية")) {
          setError("❌ ليس لديك صلاحية لإيقاف هذا الطلب.");
        } else {
          setError("❌ فشل في إيقاف الطلب: " + data.error);
        }
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      setError("❌ حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-2xl shadow-lg w-full max-w-md border border-input-background">
        <div className="flex justify-between items-center p-4 pb-2 border-b border-input-background">
          <h2 className="text-lg font-bold text-text">إيقاف مؤقت</h2>
          <button
            onClick={onClose}
            className="text-secondary-text hover:text-error transition"
            aria-label="إغلاق"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-4 pt-2">
          <p className="text-text mb-3">يرجى كتابة سبب الإيقاف المؤقت للطلب:</p>
          <textarea
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError("");
            }}
            placeholder="اكتب السبب هنا..."
            className="w-full rounded-lg border border-input-background p-3 bg-input-background text-text placeholder-hint focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            rows={3}
          />
          {error && <p className="text-error text-sm mt-1">{error}</p>}
          {successMsg && (
            <p className="text-success text-sm mt-1">{successMsg}</p>
          )}

          <div className="flex justify-end gap-3 mt-5 pt-3 border-t border-input-background">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-input-background text-text hover:bg-surface font-medium transition"
            >
              إلغاء
            </button>
            <button
              onClick={handleSubmit}
              disabled={!reason.trim() || loading}
              className={`px-5 py-2 rounded-lg font-medium text-text-header flex items-center justify-center transition ${
                reason.trim() && !loading
                  ? "bg-primary hover:bg-primary/90"
                  : "bg-disabled cursor-not-allowed"
              }`}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "تأكيد"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
