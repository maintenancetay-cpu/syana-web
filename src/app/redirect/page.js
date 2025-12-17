// app/redirect/page.js
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export default async function RedirectPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();

  if (error || !data?.user) {
    redirect("/login");
  }

  const userId = data.user.id;

  // ✅ استخدم .select().eq().single() مع تحقق دقيق
  const { data: userData, error: dbError } = await supabase
    .from("users")
    .select("role")
    .eq("id", userId)
    .single();

  // ✅ التحقق الصحيح
  if (dbError || !userData) {
    console.error("User not found in public.users with id:", userId);
    redirect("/login");
  }

  if (userData.role === "support") {
    redirect("/support");
  } else if (userData.role === "branch") {
    redirect("/client");
  } else {
    redirect("/login");
  }
}
