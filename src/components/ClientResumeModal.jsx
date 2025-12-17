// src/components/ClientResumeModal.jsx
"use client";

import { useState } from "react";
import { Send, X } from "lucide-react";
import { toast } from "react-toastify";

export default function ClientResumeModal({
  isOpen,
  onClose,
  requestId,
  onResumed,
}) {
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!comment.trim()) {
      setError("⚠️ يرجى كتابة رد قبل الإرسال");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/client/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, comment: comment.trim() }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("✅ تم إرسال الرد بنجاح");
        onResumed();
        onClose();
      } else {
        toast.error(data.error || "فشل إرسال الطلب");
      }
    } catch (err) {
      console.error("Reopen error:", err);
      toast.error("❌ فشل الاتصال بالخادم. يرجى المحاولة لاحقًا.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-2xl shadow-lg w-full max-w-md border border-input-background">
        <div className="flex justify-between items-center p-4 border-b border-input-background">
          <h3 className="text-lg font-bold text-text">إرسال رد</h3>
          <button
            onClick={onClose}
            className="text-secondary-text hover:text-error transition"
            aria-label="إغلاق"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-4">
          <p className="text-text mb-3">يرجى كتابة رد:</p>
          <textarea
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (error) setError("");
            }}
            placeholder="اكتب سبب إعادة الفتح..."
            className="w-full rounded-lg border border-input-background p-3 bg-input-background text-text placeholder-hint focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            rows={3}
          />
          {error && <p className="text-error text-sm mt-1">{error}</p>}
        </div>

        <div className="flex justify-end gap-3 p-4 border-t border-input-background">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-input-background text-text hover:bg-surface font-medium transition"
          >
            إلغاء
          </button>
          <button
            onClick={handleSubmit}
            disabled={!comment.trim() || loading}
            className={`px-5 py-2 rounded-lg font-medium text-text-header flex items-center gap-2 transition ${
              comment.trim() && !loading
                ? "bg-success hover:bg-success/90"
                : "bg-disabled cursor-not-allowed"
            }`}
          >
            {loading ? (
              <span className="animate-spin h-4 w-4 border-2 border-text-header border-t-transparent rounded-full" />
            ) : (
              <>
                <Send size={16} />
                إرسال
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
