// src/components/BasicCard.jsx
"use client";

import { useEffect, useState } from "react";
import LiveTimer from "@/components/LiveTimer";
import DurationDisplay from "@/components/DurationDisplay";
import { CheckCircle, PauseCircle, RefreshCw, Star } from "lucide-react";
import ButtonSection from "@/components/ButtonSection";

// ✅ تنسيق التاريخ بتوقيت مصر
const formatDateTimeEgypt = (date) => {
  if (!date) return "—";
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("ar-EG", {
    timeZone: "Africa/Cairo",
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
};

// ✅ حساب مدة الإيقاف
const calculateHoldDuration = (start, end) => {
  if (!start || !end) return null;
  const s = start instanceof Date ? start : new Date(start);
  const e = end instanceof Date ? end : new Date(end);
  if (isNaN(s.getTime()) || isNaN(e.getTime())) return null;
  const diffMs = e.getTime() - s.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return { hours: diffHours, minutes: diffMinutes };
};

export default function BasicCard({
  item,
  requestId,
  customStyle = "",
  showLiveTimer = false,
  showDuration = false,
  showDescription = false,
  showComments = false,
  showRating = false,
  showLastUpdate = false,
  showEndDate = false,
  showHoldSection = false,
  actionButtonLabel,
  onActionButtonClick,
  onEditRequest,
}) {
  const [localItem, setLocalItem] = useState(item);
  const [loading, setLoading] = useState(!item);

  useEffect(() => {
    if (item) {
      setLocalItem(item);
      setLoading(false);
    }
  }, [item]);

  // ✅ تحديث فوري عبر Supabase
  useEffect(() => {
    if (!requestId) return;
    const { createClient } = require("@/utils/supabase/client");
    const supabase = createClient();

    const channel = supabase
      .channel(`request-${requestId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "requests",
          filter: `id=eq.${requestId}`,
        },
        (payload) => {
          setLocalItem((prev) => ({
            ...prev,
            ...payload.new,
            start_time: payload.new.start_time
              ? new Date(payload.new.start_time)
              : prev.start_time,
            end_time: payload.new.end_time
              ? new Date(payload.new.end_time)
              : prev.end_time,
            update_time: payload.new.update_time
              ? new Date(payload.new.update_time)
              : prev.update_time,
            solve_time: payload.new.solve_time
              ? new Date(payload.new.solve_time)
              : prev.solve_time,
            hold_start_time: payload.new.hold_start_time
              ? new Date(payload.new.hold_start_time)
              : prev.hold_start_time,
            resume_time: payload.new.resume_time
              ? new Date(payload.new.resume_time)
              : prev.resume_time,
          }));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [requestId]);

  if (loading) {
    return <div className="p-4 bg-surface rounded-xl">جارٍ التحميل...</div>;
  }
  if (!localItem) return null;

  const startTime =
    localItem.start_time instanceof Date
      ? localItem.start_time
      : new Date(localItem.start_time);
  const endTime = localItem.end_time ? new Date(localItem.end_time) : null;
  const updateTime = localItem.update_time
    ? new Date(localItem.update_time)
    : null;
  const holdStartTime = localItem.hold_start_time
    ? new Date(localItem.hold_start_time)
    : null;
  const resumeTime = localItem.resume_time
    ? new Date(localItem.resume_time)
    : null;

  const holdDuration = holdStartTime
    ? calculateHoldDuration(holdStartTime, resumeTime || new Date())
    : null;

  return (
    <div
      className={`p-4 bg-surface rounded-xl shadow border border-input-background flex flex-col gap-2 font-medium ${customStyle}`}
    >
      {/* ✅ فرع */}
      <div className="flex justify-between items-center">
        <p className="font-bold text-text">
          فرع: {localItem.branch_name || "غير معروف"}
        </p>
        {onEditRequest &&
          (localItem.update_time ? (
            <CheckCircle size={18} className="text-success flex-shrink-0" />
          ) : (
            <button
              onClick={() => onEditRequest(localItem)}
              className="p-1 rounded hover:bg-input-background transition"
              aria-label="تعديل"
            >
              <RefreshCw size={18} className="text-warning" />
            </button>
          ))}
      </div>

      {startTime && (
        <p className="text-text">
          تاريخ النشر: {formatDateTimeEgypt(startTime)}
        </p>
      )}

      {showLastUpdate && updateTime && (
        <p className="text-text">
          آخر تعديل: {formatDateTimeEgypt(updateTime)}
        </p>
      )}

      {showEndDate && endTime && (
        <p className="text-text">
          تاريخ الانتهاء: {formatDateTimeEgypt(endTime)}
        </p>
      )}

      {localItem.job_name && (
        <p className="text-text">نوع المشكلة: {localItem.job_name}</p>
      )}

      {localItem.city_name && (
        <p className="text-text">المدينة: {localItem.city_name}</p>
      )}

      {localItem.title && (
        <p className="font-semibold text-text">العنوان: {localItem.title}</p>
      )}

      {showDescription && localItem.description && (
        <p className="text-text">الوصف: {localItem.description}</p>
      )}

      {showLiveTimer && startTime && (
        <LiveTimer
          startTime={startTime}
          holdStartTime={holdStartTime}
          resumeTime={resumeTime}
          isActive={localItem.status === true}
        />
      )}

      {showDuration && startTime && endTime && (
        <p className="text-text">
          الوقت المستغرق: <DurationDisplay start={startTime} end={endTime} />
        </p>
      )}

      {showRating && localItem.rate && localItem.rate > 0 && (
        <div className="flex items-center gap-1">
          <span className="font-bold text-text">التقييم:</span>
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={16}
              fill={i < localItem.rate ? "currentColor" : "none"}
              stroke="currentColor"
              className={i < localItem.rate ? "text-warning" : "text-hint"}
            />
          ))}
          <span className="text-text">({localItem.rate}/5)</span>
        </div>
      )}

      {showComments && (localItem.comments || localItem.resume_comment) && (
        <div className="space-y-1">
          {localItem.comments && (
            <p className="text-text">
              <span className="font-medium">ملاحظات عامة:</span>{" "}
              {localItem.comments}
            </p>
          )}
          {localItem.resume_comment && (
            <p className="text-text">
              <span className="font-medium text-success">رد إعادة الفتح:</span>{" "}
              {localItem.resume_comment}
            </p>
          )}
        </div>
      )}

      {/* ✅ الحالة */}
      <p className="text-text">
        الحالة:{" "}
        <span className={localItem.status ? "text-primary" : "text-disabled"}>
          {localItem.status ? "مفتوح" : "مغلق"}
        </span>
      </p>

      {/* ✅ سبب الوقوف */}
      {localItem.hold_reason && (
        <p className="text-warning bg-orange-50 p-2 rounded-md border border-orange-100">
          <span className="font-medium">سبب الوقف:</span>{" "}
          {localItem.hold_reason}
        </p>
      )}

      {/* ✅ الرد */}
      {localItem.resume_comment && (
        <p className="text-success bg-green-50 p-2 rounded-md border border-green-100">
          <span className="font-medium">الرد:</span> {localItem.resume_comment}
        </p>
      )}

      {actionButtonLabel && onActionButtonClick && (
        <ButtonSection
          label={actionButtonLabel}
          onClick={() => onActionButtonClick(localItem.id)}
        />
      )}
    </div>
  );
}
