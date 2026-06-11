import React from "react";

interface TrustBadgeProps {
  score: number;
  size?: "sm" | "md";
}

export function TrustBadge({ score, size = "md" }: TrustBadgeProps) {
  let tier: "trusted" | "reliable" | "neutral" | "caution" | "new";
  let label: string;

  if (score >= 80) {
    tier = "trusted";
    label = "Trusted";
  } else if (score >= 60) {
    tier = "reliable";
    label = "Reliable";
  } else if (score >= 40) {
    tier = "neutral";
    label = "Neutral";
  } else if (score >= 20) {
    tier = "caution";
    label = "Caution";
  } else {
    tier = "new";
    label = "New";
  }

  const colorMap: Record<string, string> = {
    trusted: "bg-trust-trusted",
    reliable: "bg-trust-reliable",
    neutral: "bg-trust-neutral",
    caution: "bg-trust-caution",
    new: "bg-trust-new",
  };

  const sizeMap = {
    sm: "h-2 w-2",
    md: "h-3 w-3",
  };

  return (
    <div className="flex items-center gap-2">
      <div className={`rounded-full ${colorMap[tier]} ${sizeMap[size]}`} />
      {size === "md" && (
        <span className="text-sm font-medium text-text-secondary">{label}</span>
      )}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded bg-border-subtle ${className}`} />
  );
}

export function Badge({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: "default" | "accent" | "success" | "warning";
}) {
  const variantMap = {
    default: "bg-border text-text-secondary",
    accent: "bg-accent-subtle text-accent",
    success: "bg-positive bg-opacity-20 text-positive",
    warning: "bg-warning bg-opacity-20 text-warning",
  };

  return (
    <span
      className={`rounded-sm px-2 py-1 text-xs font-medium ${variantMap[variant]}`}
    >
      {children}
    </span>
  );
}

export function Tooltip({
  children,
  content,
}: {
  children: React.ReactNode;
  content: string;
}) {
  return (
    <div className="group relative inline-block cursor-help">
      {children}
      <div className="invisible absolute bottom-full mb-2 w-max rounded-md bg-surface-raised px-2 py-1 text-xs text-text-secondary shadow-lg group-hover:visible z-50">
        {content}
      </div>
    </div>
  );
}

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="text-xs font-medium text-text-secondary hover:text-text-primary transition-colors"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
