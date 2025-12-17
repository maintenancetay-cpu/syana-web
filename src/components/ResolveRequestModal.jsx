// src/components/ResolveRequestModal.jsx
"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";

export default function ResolveRequestModal({ isOpen, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  const handleConfirmClick = async () => {
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      await onConfirm();
      setSuccessMsg("✅ تم حل الطلب بنجاح");
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      console.error("Modal confirm error:", err);
      setErrorMsg("❌ حدث خطأ أثناء تنفيذ عملية الحل");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-2xl shadow-lg w-full max-w-md border border-input-background">
        <div className="p-6">
          <h3 className="text-xl font-bold text-text mb-4">تأكيد الحل</h3>
          <p className="text-text mb-6">
            هل أنت متأكد أن المشكلة قد تم حلها بالكامل؟
          </p>

          {errorMsg && <p className="text-error text-sm mb-2">{errorMsg}</p>}
          {successMsg && (
            <p className="text-success text-sm mb-2">{successMsg}</p>
          )}

          <div className="flex gap-3">
            <button
              onClick={handleConfirmClick}
              disabled={loading}
              className="flex-1 py-2.5 bg-success text-text-header rounded-lg font-bold flex items-center justify-center transition hover:bg-success/90 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                "نعم، تم الحل"
              )}
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-2.5 bg-input-background text-text rounded-lg font-medium hover:bg-surface transition"
            >
              إلغاء
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
