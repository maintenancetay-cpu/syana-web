// components/LiveTimer.jsx
import { useState, useEffect } from "react";

// ✅ دالة تنسيق التاريخ والوقت بتوقيت مصر (مثل BasicCard)
const formatDateTimeEgypt = (date) => {
  if (!date) return "—";
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) {
    console.warn("Invalid date passed to formatDateTimeEgypt:", date);
    return "—";
  }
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

// ✅ دالة لتنسيق المدة (أيام، ساعات، دقائق)
const formatDuration = (ms) => {
  if (ms <= 0) return "—";

  const totalSeconds = Math.floor(ms / 1000);
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = totalMinutes % 60;

  const parts = [];
  if (days > 0) parts.push(`${days} يوم${days > 1 ? "" : ""}`);
  if (hours > 0) parts.push(`${hours} ساعة${hours > 1 ? "" : ""}`);
  if (minutes > 0) parts.push(`${minutes} دقيقة${minutes > 1 ? "" : ""}`);

  if (parts.length === 0) return "أقل من دقيقة";

  return parts.join("، ");
};

export default function LiveTimer({
  startTime,
  holdStartTime = null,
  resumeTime = null,
  isActive = true,
  customStyle = "",
  customText = {},
}) {
  const [workTime, setWorkTime] = useState("00:00:00");
  const [holdDurationMs, setHoldDurationMs] = useState(0);

  // دالة لتحويل القيم المختلفة إلى Date
  const toSafeDate = (value) => {
    if (!value) return null;
    if (value instanceof Date) return value;
    if (typeof value === "string" || typeof value === "number")
      return new Date(value);
    return null;
  };

  useEffect(() => {
    if (!startTime || !isActive) {
      setWorkTime("00:00:00");
      setHoldDurationMs(0);
      return;
    }

    const updateTimers = () => {
      const now = new Date();
      const safeStartTime = toSafeDate(startTime);
      const safeHoldStart = toSafeDate(holdStartTime);
      const safeResume = toSafeDate(resumeTime);

      // --- حساب وقت العمل (بالساعات:الدقائق:الثواني) ---
      let workDiff = 0;
      if (safeStartTime) {
        workDiff = now - safeStartTime;
        if (safeHoldStart) {
          const holdDuration = safeResume
            ? safeResume - safeHoldStart
            : now - safeHoldStart;
          workDiff -= holdDuration;
        }
      }
      workDiff = Math.max(0, workDiff);
      const wh = String(Math.floor(workDiff / 3600000)).padStart(2, "0");
      const wm = String(Math.floor((workDiff % 3600000) / 60000)).padStart(
        2,
        "0"
      );
      const ws = String(Math.floor((workDiff % 60000) / 1000)).padStart(2, "0");
      setWorkTime(`${wh}:${wm}:${ws}`);

      // --- حساب مدة التوقف (بالميلي ثانية) ---
      let holdDiff = 0;
      if (safeHoldStart) {
        holdDiff = safeResume
          ? safeResume - safeHoldStart
          : now - safeHoldStart;
      }
      setHoldDurationMs(Math.max(0, holdDiff));
    };

    updateTimers();
    const interval = setInterval(updateTimers, 1000);
    return () => clearInterval(interval);
  }, [startTime, holdStartTime, resumeTime, isActive]);

  const texts = {
    startLabel: "وقت البدء: ",
    holdLabel: "وقت التوقف: ",
    holdDateLabel: "تاريخ الإيقاف: ",
    resumeDateLabel: "تاريخ الاستئناف: ",
    ...customText,
  };

  const safeHoldStart = toSafeDate(holdStartTime);
  const safeResume = toSafeDate(resumeTime);

  // حساب عداد التوقف كـ HH:MM:SS للعرض الحي
  const holdHours = String(Math.floor(holdDurationMs / 3600000)).padStart(
    2,
    "0"
  );
  const holdMinutes = String(
    Math.floor((holdDurationMs % 3600000) / 60000)
  ).padStart(2, "0");
  const holdSeconds = String(
    Math.floor((holdDurationMs % 60000) / 1000)
  ).padStart(2, "0");
  const holdTimeDisplay = `${holdHours}:${holdMinutes}:${holdSeconds}`;

  return (
    <div className={`space-y-1 ${customStyle}`}>
      {/* وقت البدء (وقت العمل الفعّال) */}
      <p className="font-medium text-text">
        {texts.startLabel}
        <span className="text-primary font-bold">{workTime}</span>
      </p>

      {/* عداد التوقف الحي — يظهر فقط أثناء التوقف (hold بدون resume) */}
      {holdStartTime && !resumeTime && (
        <p className="font-medium text-warning">
          {texts.holdLabel}
          <span className="font-bold">{holdTimeDisplay}</span>
        </p>
      )}

      {/* تاريخ الإيقاف */}
      {safeHoldStart && (
        <p className="font-medium text-text">
          {texts.holdDateLabel}
          <span className="font-bold">
            {formatDateTimeEgypt(safeHoldStart)}
          </span>
        </p>
      )}

      {/* تاريخ الاستئناف */}
      {safeResume && (
        <p className="font-medium text-success">
          {texts.resumeDateLabel}
          <span className="font-bold">{formatDateTimeEgypt(safeResume)}</span>
        </p>
      )}

      {/* مدة التوقف النهائية — تظهر بعد الاستئناف */}
      {holdStartTime && resumeTime && (
        <p className="font-medium text-warning">
          {texts.holdLabel}
          <span className="font-bold">{formatDuration(holdDurationMs)}</span>
        </p>
      )}
    </div>
  );
}
