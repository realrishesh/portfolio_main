"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { splitEmailForObfuscation } from "@/lib/utils";

export function ObfuscatedEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const parts = splitEmailForObfuscation(email);

  const assemble = () => `${parts.user}@${parts.domain}.${parts.tld}`;

  const handleMailto = () => {
    window.location.href = `mailto:${assemble()}`;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(assemble());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      handleMailto();
    }
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm">
      <Mail className="h-4 w-4 text-cyan-400" aria-hidden="true" />
      <button
        type="button"
        onClick={handleMailto}
        className="font-mono text-xs sm:text-sm text-[var(--text-primary)] hover:text-cyan-400 transition-colors cursor-pointer"
        title="Send email"
      >
        <span>{parts.user}</span>
        <span aria-hidden="true">&#64;</span>
        <span>{parts.domain}</span>
        <span aria-hidden="true">&#46;</span>
        <span>{parts.tld}</span>
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className="ml-1 inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
        aria-label="Copy email address"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-400" />
            <span>Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>Copy</span>
          </>
        )}
      </button>
    </div>
  );
}
