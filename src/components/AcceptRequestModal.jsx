// src/components/AcceptRequestModal.jsx
"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import Dropdown from "@/components/Dropdown";

export default function AcceptRequestModal({
  isOpen,
  onClose,
  onConfirm,
  help,
}) {
  const [needsHelp, setNeedsHelp] = useState(false);
  const [helpCount, setHelpCount] = useState(1);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    onConfirm({
      needsHelp,
      helpCount: needsHelp ? helpCount : 0,
    });
  };

  const helpOptions = [
    { id: 1, name: "عامل واحد" },
    { id: 2, name: "عاملان" },
    { id: 3, name: "3 عمال" },
    { id: 4, name: "4 عمال" },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-surface rounded-2xl shadow-lg w-full max-w-md border border-input-background"
      >
        <div className="p-6">
          <h3 className="text-xl font-bold text-text mb-4 text-center">
            هل تحتاج مساعدة من عمال آخرين؟
          </h3>

          {help && (
            <div className="flex items-center justify-center gap-2 mb-5">
              <label
                htmlFor="needsHelp"
                className="text-text font-medium flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  id="needsHelp"
                  checked={needsHelp}
                  onChange={(e) => {
                    setNeedsHelp(e.target.checked);
                    if (!e.target.checked) setHelpCount(1); // إعادة التعيين عند الإلغاء
                  }}
                  className="w-5 h-5 accent-primary cursor-pointer"
                />
                <span>نعم</span>
              </label>
            </div>
          )}

          {needsHelp && (
            <div className="mb-6">
              <label className="block text-center text-secondary-text font-medium mb-2">
                عدد العمال الإضافيين المطلوبين:
              </label>
              <Dropdown
                items={helpOptions}
                selectedId={helpCount}
                onSelect={setHelpCount}
                placeholder="اختر عدد العمال"
                className="w-full"
              />
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-primary text-text-header rounded-lg font-bold flex items-center justify-center hover:bg-primary/90 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "تأكيد"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-input-background text-text rounded-lg font-bold hover:bg-surface transition"
            >
              إلغاء
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
