// components/EditRequest.jsx
"use client";

import { useState, useTransition } from "react";
import { X, Edit } from "lucide-react";
import { toast } from "react-toastify";
import { updateRequest } from "@/app/client/manage/actions"; // ← Server Action

export default function EditRequest({ request, onClose }) {
  if (!request) return null;

  const [title, setTitle] = useState(request.title || "");
  const [description, setDescription] = useState(request.description || "");
  const [isPending, startTransition] = useTransition();

  const hasUnsavedChanges =
    title !== request.title || description !== request.description;

  const handleClose = () => {
    if (
      hasUnsavedChanges &&
      !confirm("لديك تغييرات غير محفوظة. هل تريد الإغلاق؟")
    ) {
      return;
    }
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.set("id", request.id);
    formData.set("title", title);
    formData.set("description", description);

    startTransition(async () => {
      const result = await updateRequest(formData);
      if (result.success) {
        toast.success("✅ تم تعديل الطلب بنجاح");
        onClose();
      } else {
        toast.error(`❌ ${result.error}`);
      }
    });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 p-4">
      <div className="bg-surface rounded-2xl shadow-lg w-full max-w-md border border-input-background">
        <form onSubmit={handleSubmit}>
          <div className="flex items-center justify-between p-4 pb-2 border-b border-input-background">
            <div className="flex items-center">
              <Edit className="text-primary w-5 h-5 ml-2" />
              <h2 className="text-lg font-bold text-text">تعديل الطلب</h2>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="text-hint hover:text-error transition"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-4 pt-2 space-y-4">
            <div>
              <label className="block font-bold mb-1 text-text">العنوان</label>
              <input
                name="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={255}
                className="w-full p-3 rounded-lg border border-input-background bg-input-background text-text placeholder-hint focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>

            <div>
              <label className="block font-bold mb-1 text-text">الوصف</label>
              <textarea
                name="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full p-3 rounded-lg border border-input-background bg-input-background text-text placeholder-hint focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                required
              />
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-input-background">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-lg bg-input-background text-text hover:bg-surface font-medium transition"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={isPending || !hasUnsavedChanges}
                className="px-5 py-2 bg-primary text-text-header rounded-lg font-medium hover:bg-primary/90 disabled:opacity-60 disabled:cursor-not-allowed transition"
              >
                {isPending ? "جاري الحفظ..." : "تأكيد"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
