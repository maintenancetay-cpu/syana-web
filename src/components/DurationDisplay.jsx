// components/DurationDisplay.jsx

/**
 * يعرض المدة بين تاريخين بشكل نصي بالعربية (أيام، ساعات، دقائق)
 * يدعم: Date objects، ISO strings، timestamps
 */
export default function DurationDisplay({ start, end }) {
  const calculateDuration = (start, end) => {
    if (!start || !end) return "—";

    // تحويل المدخلات إلى Date
    const startDate = start instanceof Date ? start : new Date(start);
    const endDate = end instanceof Date ? end : new Date(end);

    // التحقق من صحة التواريخ
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return "—";
    }

    const diffMs = endDate.getTime() - startDate.getTime();
    if (diffMs < 0) return "—";

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / (24 * 3600));
    const hours = Math.floor((totalSeconds % (24 * 3600)) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    const parts = [];

    // === الأيام ===
    if (days > 0) {
      if (days === 1) {
        parts.push("1 يوم");
      } else if (days === 2) {
        parts.push("2 يومين");
      } else if (days >= 3 && days <= 10) {
        parts.push(`${days} أيام`);
      } else {
        parts.push(`${days} يومًا`);
      }
    }

    // === الساعات ===
    if (hours > 0) {
      if (hours === 1) {
        parts.push("1 ساعة");
      } else if (hours === 2) {
        parts.push("2 ساعتين");
      } else if (hours >= 3 && hours <= 10) {
        parts.push(`${hours} ساعات`);
      } else {
        parts.push(`${hours} ساعةً`);
      }
    }

    // === الدقائق ===
    if (minutes > 0) {
      if (minutes === 1) {
        parts.push("1 دقيقة");
      } else if (minutes === 2) {
        parts.push("2 دقيقتين");
      } else if (minutes >= 3 && minutes <= 10) {
        parts.push(`${minutes} دقائق`);
      } else {
        parts.push(`${minutes} دقيقةً`);
      }
    }

    // إذا لم تكن هناك وحدات (أقل من دقيقة)
    if (parts.length === 0) {
      return "أقل من دقيقة";
    }

    return parts.join(" و ");
  };

  return <span>{calculateDuration(start, end)}</span>;
}
