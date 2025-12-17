// app/login/page.js
"use client";

import { useState } from "react";
import { User, Lock, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { login } from "./actions"; // ← استيراد الـ Server Action

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // التحقق من إدخال البيانات
    if (!username || !password) {
      setError("الرجاء إدخال اسم المستخدم وكلمة المرور");
      setLoading(false);
      return;
    }

    const formData = new FormData();
    formData.append("username", username);
    formData.append("password", password);

    try {
      await login(formData); // سيتم التوجيه تلقائيًا من الخادم
    } catch (err) {
      console.error("Login error:", err);
      setError(err.message || "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4">
      <div className="absolute inset-0 z-0">
        <Image
          src="/background.webp"
          alt="background"
          fill
          priority
          quality={75}
          className="object-cover"
        />
      </div>

      <div className="relative z-10 bg-surface rounded-3xl shadow-lg p-8 w-full max-w-md border border-input-background">
        <div className="flex justify-center mb-4">
          <Image
            src="/logo.png"
            alt="logo"
            width={80}
            height={80}
            priority
            className="h-16 w-auto"
          />
        </div>

        <h1 className="text-2xl font-bold text-center text-text mb-6">
          تسجيل الدخول
        </h1>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="relative">
            <User
              className="absolute top-1/2 right-3 transform -translate-y-1/2 text-secondary-text"
              size={18}
            />
            <input
              type="text"
              placeholder="اسم المستخدم"
              value={username}
              autoComplete="username"
              onChange={(e) => setUsername(e.target.value)}
              className="w-full pr-12 pl-4 py-3 rounded-xl bg-input-background text-text placeholder-hint focus:outline-none focus:ring-2 focus:ring-primary text-right"
            />
          </div>

          <div className="relative">
            <Lock
              className="absolute top-1/2 right-3 transform -translate-y-1/2 text-secondary-text"
              size={18}
            />
            <input
              type={showPassword ? "text" : "password"}
              placeholder="كلمة المرور"
              value={password}
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pr-12 pl-12 py-3 rounded-xl bg-input-background text-text placeholder-hint focus:outline-none focus:ring-2 focus:ring-primary text-right"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute top-1/2 left-3 transform -translate-y-1/2 text-secondary-text"
              aria-label={
                showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
              }
            >
              {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
            </button>
          </div>

          {error && error !== "NEXT_REDIRECT" && (
            <div className="text-error text-sm bg-error/10 border border-error/20 rounded-md p-3">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-text-header font-semibold py-3 rounded-xl shadow-md hover:bg-primary/90 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
          </button>
        </form>
      </div>
    </div>
  );
}
