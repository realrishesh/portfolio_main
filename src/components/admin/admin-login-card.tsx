"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldAlert } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button, Card } from "@/components/ui/primitives";

export function AdminLoginCard({
  adminBasePath,
  errorMessage,
}: {
  adminBasePath: string;
  errorMessage?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState(errorMessage || "");

  const handleGoogleLogin = async () => {
    setLoading(true);
    setLocalError("");
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: adminBasePath,
        errorCallbackURL: `${adminBasePath}/login`,
      });
    } catch {
      setLocalError("Unable to initiate Google sign-in. Check OAuth configuration.");
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md space-y-6 p-8">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--brand-primary)] to-[var(--brand-accent)] text-white shadow">
          <Lock className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Portfolio Admin
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            Allowlisted Google Sign-In Only
          </p>
        </div>
      </div>

      {localError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span>{localError}</span>
        </div>
      ) : null}

      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
        Sign in with an allowlisted Google account from{" "}
        <code className="font-mono text-xs text-cyan-400">ADMIN_EMAILS</code>. All
        unauthorized accounts are automatically rejected.
      </p>

      <Button
        onClick={handleGoogleLogin}
        disabled={loading}
        size="lg"
        className="w-full"
      >
        <span>{loading ? "Redirecting to Google..." : "Continue with Google"}</span>
      </Button>

      <div className="border-t border-[var(--border-subtle)] pt-4 text-center">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to public portfolio</span>
        </Link>
      </div>
    </Card>
  );
}
