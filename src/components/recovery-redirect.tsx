"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

export default function RecoveryRedirect() {
  const router = useRouter();

  useEffect(() => {
    const url = new URL(window.location.href);
    const hashParams = new URLSearchParams(url.hash.slice(1));
    const hasRecoveryHash = hashParams.get("type") === "recovery";
    const hasRecoveryCode = url.searchParams.has("code");
    const hasAuthError = Boolean(
      hashParams.get("error_code") ||
        hashParams.get("error") ||
        url.searchParams.get("error_code") ||
        url.searchParams.get("error"),
    );

    if (hasAuthError) {
      window.history.replaceState(window.history.state, "", url.pathname);
      router.replace("/admin/forgot-password?expired=1");
      return;
    }
    if (!hasRecoveryHash && !hasRecoveryCode) return;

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
      if (data.session) redirectToReset();
    });

    return () => subscription.unsubscribe();
  }, [router]);

  return null;
}
