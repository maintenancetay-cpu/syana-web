// components/ConfirmClosureRequests.jsx
"use client";

import { useState } from "react";
import { AlertTriangle, Star } from "lucide-react";
import { toast } from "react-toastify";

export default function ConfirmClosureRequests({
  workerName,
  isOpen,
  onClose,
  onConfirm,
}) {
  const [rating, setRating] = useState(0);
  const [comments, setComments] = useState("");
  const [ratingError, setRatingError] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (rating === 0) {
      setRatingError(true);
      toast.warn("⚠️ يرجى إضافة تقييم قبل الإغلاق");
      return;
    }

    onConfirm({ rating, comments });
    onClose();
    setRating(0);
    setComments("");
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface rounded-2xl shadow-lg w-full max-w-md border border-input-background">
        {/* رأس النافذة */}
        <div className="flex items-center gap-3 p-4 pb-2 border-b border-input-background">
          <AlertTriangle className="text-warning w-6 h-6 flex-shrink-0" />
          <h2 className="text-lg font-bold text-text">تأكيد إغلاق الطلب</h2>
        </div>

        <div className="p-4 pt-2">
          <p className="text-text">هل أنت متأكد أنك تريد إغلاق هذا الطلب؟</p>
          <p className="font-bold text-sm mt-1 text-text">
            سيتم وضع علامة على الطلب كمكتمل
          </p>

          {/* التقييم */}
          <div className="mt-4">
            <p className="font-bold mb-2 text-text">التقييم</p>
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setRating(i + 1);
                    setRatingError(false);
                  }}
                  className="focus:outline-none focus:ring-2 focus:ring-primary rounded"
                  aria-label={`تقييم ${i + 1} نجوم`}
                >
                  <Star
                    className={`w-6 h-6 transition-colors ${
                      i < rating
                        ? "text-warning fill-current"
                        : "text-hint fill-transparent"
                    }`}
                  />
                </button>
              ))}
            </div>
            {ratingError && (
              <p className="text-error text-sm mt-1">⚠️ يجب إضافة تقييم</p>
            )}
          </div>

          {/* التعليقات */}
          <div className="mt-4">
            <p className="font-bold mb-2 text-text">تعليقات</p>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder="اكتب تعليقاتك هنا..."
              className="w-full rounded-lg border border-input-background p-3 bg-input-background text-text placeholder-hint focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              rows={2}
            />
          </div>

          {/* الأزرار */}
          <div className="flex justify-end gap-3 mt-6 pt-2 border-t border-input-background">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-input-background text-text hover:bg-surface font-medium transition"
            >
              إلغاء
            </button>
            <button
              onClick={handleConfirm}
              className="px-5 py-2 rounded-lg bg-warning text-text-header font-medium hover:bg-warning/90 transition flex items-center gap-2"
            >
              تأكيد
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
