"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

export default function RecoveryRedirect() {
  const router = useRouter();

  useEffect(() => {
    if (!window.location.hash.includes("type=recovery")) return;

    const supabase = createClient();
    let redirected = false;
    const redirectToReset = () => {
      if (redirected) return;
      redirected = true;
      router.replace("/admin/reset-password");
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") redirectToReset();
    });

    void supabase.auth.getSession().then(({ data }) => {
      if (data.session && window.location.hash.includes("type=recovery")) {
        redirectToReset();
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  return null;
}
