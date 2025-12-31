/* eslint-disable react/button-has-type */
import { useState } from "react";
import clsx from "clsx";

export function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Clipboard copy failed", error);
    }
  }

  return (
    <button
      onClick={handleCopy}
      className={clsx(
        "rounded-md border border-teal-500/40 bg-teal-500/10 px-3 py-1 text-sm font-medium text-teal-100 transition hover:border-teal-400 hover:bg-teal-500/20"
      )}
    >
      {copied ? "Copied!" : label ?? "Copy"}
    </button>
  );
}
