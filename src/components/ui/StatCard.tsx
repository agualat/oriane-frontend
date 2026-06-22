"use client";

import Link from "next/link";
import type { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  circleColor?: string;
  textColor?: string;
  href?: string;
  children?: ReactNode;
  onClick?: () => void;
}

export function StatCard({
  label,
  value,
  circleColor = "bg-surface-container-high",
  textColor = "text-on-surface",
  href,
  children,
  onClick,
}: StatCardProps) {
  const card = (
    <div
      className="bg-surface-container-lowest border border-border-subtle rounded-lg p-4 relative overflow-hidden cursor-pointer hover:shadow-sm transition-shadow"
      onClick={onClick}
    >
      <div className={`absolute right-0 top-0 w-16 h-16 ${circleColor} rounded-bl-full opacity-50`} />
      <span className="text-label-caps text-on-surface-variant relative z-10 block">{label}</span>
      <p className={`text-headline-md mt-2 ${textColor} relative z-10`}>{value}</p>
      {children && <div className="relative z-10 mt-2">{children}</div>}
    </div>
  );

  if (href) {
    return <Link href={href}>{card}</Link>;
  }

  return card;
}
