import { Suspense } from "react";
import RequestDetailsClient from "./RequestDetailsClient";

export default function RequestDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          جارٍ التحميل...
        </div>
      }
    >
      <RequestDetailsClient />
    </Suspense>
  );
}
