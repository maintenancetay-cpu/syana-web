// src/app/components/Header.jsx
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { LogOut } from "lucide-react";
import { logout } from "@/app/logout/actions"; // ← Server Action

export default function Header({ pageTitle, children }) {
  const router = useRouter();
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logout(); // ← سيتم إعادة التوجيه تلقائيًا
    });
  };

  return (
    <>
      <header className="bg-primary text-text-header rounded-b-3xl p-4 flex items-center justify-between shadow-md">
        <div className="flex items-center">{children}</div>
        <h1 className="text-lg sm:text-xl font-bold text-center flex-1">
          {pageTitle}
        </h1>
        <div className="flex flex-col items-center">
          <Image src="/logo1.png" alt="Logo" width={50} height={50} priority />
          <button
            onClick={() => setShowConfirm(true)}
            className="mt-1 flex items-center gap-1 text-text-header text-sm font-semibold hover:text-error transition"
            aria-label="تسجيل الخروج"
          >
            <LogOut size={20} />
            تسجيل الخروج
          </button>
        </div>
      </header>

      {/* نافذة تأكيد */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-surface/10">
          <div className="bg-surface rounded-xl shadow-lg p-6 w-80 text-center">
            <h2 className="flex items-center justify-center gap-2 text-lg font-bold text-text mb-3">
              <LogOut className="text-error" />
              تأكيد الخروج
            </h2>
            <p className="text-secondary-text mb-4">
              هل أنت متأكد من رغبتك في تسجيل الخروج؟
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 rounded-lg bg-surface text-text hover:bg-input-background"
              >
                إلغاء
              </button>
              <button
                onClick={handleLogout}
                disabled={isPending}
                className="px-4 py-2 rounded-lg bg-error text-text-header hover:bg-error disabled:opacity-60"
              >
                {isPending ? "جاري الخروج..." : "تسجيل الخروج"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
