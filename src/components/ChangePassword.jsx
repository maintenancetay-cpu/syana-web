// src/components/ChangePassword.jsx
"use client";

import { useState, useTransition } from "react";
import { Loader2, X, Eye, EyeOff } from "lucide-react";
import { changePassword } from "@/app/support/profile/actions"; // ← Server Action

export default function ChangePasswordDialog({ onClose }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!newPassword || !confirmPassword) {
      setErrorMsg("⚠️ يجب ملء جميع الحقول");
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg("⚠️ كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("⚠️ كلمة المرور غير متطابقة");
      return;
    }

    const formData = new FormData();
    formData.set("newPassword", newPassword);

    startTransition(async () => {
      const result = await changePassword(formData);
      if (result.success) {
        setSuccessMsg("✅ تم تغيير كلمة المرور بنجاح!");
        setTimeout(onClose, 1500);
      } else {
        setErrorMsg(`❌ ${result.error}`);
      }
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-surface w-full max-w-md rounded-2xl shadow-lg p-6 relative border border-input-background">
        <button
          className="absolute top-3 left-3 text-secondary-text hover:text-error transition"
          onClick={onClose}
          aria-label="إغلاق"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="text-lg font-bold text-text text-center mb-5">
          تغيير كلمة المرور
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* New Password */}
          <div>
            <label className="block font-bold text-text mb-1">
              كلمة المرور الجديدة
            </label>
            <div className="relative">
              <input
                type={showNew ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="أدخل كلمة المرور الجديدة"
                className="w-full p-3 rounded-lg bg-input-background border border-input-background text-text placeholder-hint focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
              <button
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-hint hover:text-text"
              >
                {showNew ? (
                  <Eye className="w-5 h-5" />
                ) : (
                  <EyeOff className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block font-bold text-text mb-1">
              تأكيد كلمة المرور الجديدة
            </label>
            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="أعد إدخال كلمة المرور الجديدة"
                className="w-full p-3 rounded-lg bg-input-background border border-input-background text-text placeholder-hint focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-hint hover:text-text"
              >
                {showConfirm ? (
                  <Eye className="w-5 h-5" />
                ) : (
                  <EyeOff className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {errorMsg && <p className="text-error text-sm">{errorMsg}</p>}
          {successMsg && <p className="text-success text-sm">{successMsg}</p>}

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 bg-primary text-text-header rounded-lg font-bold hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center"
          >
            {isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              "حفظ التغييرات"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
