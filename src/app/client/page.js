// src/app/client/page.js
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import MenuButton from "@/components/MenuButton";
import Header from "@/components/Header";
import {
  Wrench,
  ClipboardCheck,
  History,
  User,
  PauseCircle,
} from "lucide-react";

export default function ClientHomePage() {
  const router = useRouter();
  const [branchName, setBranchName] = useState("الفرع");
  const [photoURL, setPhotoURL] = useState(null);
  const [loading, setLoading] = useState(true);

  // ✅ جلب بيانات الفرع من API
  const fetchUserData = useCallback(async () => {
    try {
      const res = await fetch("/api/client/user");
      const data = await res.json();
      if (!res.ok) {
        // إذا لم يكن مسجل دخوله، سيتم إعادة التوجيه من الخادم
        router.push("/login");
        return;
      }
      setBranchName(data.branchName);
      setPhotoURL(data.photoURL);
    } catch (err) {
      console.error("فشل جلب بيانات المستخدم:", err);
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }, [router]);

  // 🔁 Realtime (يظل في العميل)
  useEffect(() => {
    fetchUserData();

    const { createClient } = require("@/utils/supabase/client");
    const supabase = createClient();

    // جلب المستخدم الحالي للحصول على الـ ID
    const getUserAndSubscribe = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const channel = supabase
        .channel(`user-updates-${user.id}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "users",
            filter: `id=eq.${user.id}`,
          },
          (payload) => {
            setBranchName(payload.new.arabic_name);
            setPhotoURL(payload.new.img_url);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    };

    getUserAndSubscribe();
  }, [fetchUserData]);

  // 🖼️ الواجهة
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header pageTitle="الرئيسية">
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-input-background overflow-hidden flex items-center justify-center">
            {photoURL ? (
              <Image
                src={photoURL}
                alt="Profile"
                width={56}
                height={56}
                className="rounded-full object-cover"
                onError={() => setPhotoURL(null)}
              />
            ) : (
              <User className="text-text-header" size={28} />
            )}
          </div>
          <p className="text-xs sm:text-sm font-bold text-text-header mt-1">
            {branchName}
          </p>
        </div>
      </Header>

      <main className="flex-1 flex justify-center items-start p-4 sm:p-6">
        <div className="bg-surface rounded-3xl shadow-lg p-6 w-full max-w-md border border-input-background">
          <div className="grid grid-cols-2 gap-6 sm:gap-8 justify-items-center">
            <MenuButton
              icon={Wrench}
              label="إنشاء طلب صيانة"
              onClick={() => router.push("/client/request")}
            />
            <MenuButton
              icon={ClipboardCheck}
              label="إدارة الطلبات"
              onClick={() => router.push("/client/manage")}
            />
            <MenuButton
              icon={History}
              label="سجل الصيانة"
              onClick={() => router.push("/client/history")}
            />
            <MenuButton
              icon={PauseCircle}
              label="الطلبات المعلقة"
              onClick={() => router.push("/client/hold-requests")}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
