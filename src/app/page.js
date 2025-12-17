// src/app/page.js
import { redirect } from "next/navigation";

export default function Home() {
  // إعادة التوجيه إلى صفحة تسجيل الدخول (ليس إلى إنشاء حساب)
  redirect("/login");
}
