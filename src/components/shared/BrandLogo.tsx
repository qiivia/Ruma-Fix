import React from "react";

interface BrandLogoProps {
  variant?: "horizontal" | "mark" | "full";
  dark?: boolean;
  subtitle?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function BrandLogo({
  variant = "horizontal",
  dark = false,
  subtitle,
  size = "md",
  className = "",
}: BrandLogoProps) {
  if (variant === "full") {
    return (
      <img
        src="/images/logo-full.png"
        alt="RawatRumah — Servis & Perawatan Rumah"
        className={`h-24 w-auto object-contain select-none ${
          dark ? "bg-white/95 rounded-2xl p-2" : ""
        } ${className}`}
      />
    );
  }

  const iconSize =
    size === "sm" ? "w-8 h-8" : size === "lg" ? "w-10 h-10" : "w-9 h-9";

  if (variant === "mark") {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-xl overflow-hidden shrink-0 ${
          dark
            ? "bg-white/95 p-1"
            : "bg-white border border-[rgba(15,23,42,0.09)] p-1"
        } ${iconSize} ${className}`}
      >
        <img
          src="/images/logo-mark.png"
          alt="RawatRumah"
          className="w-full h-full object-contain"
        />
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`inline-flex items-center justify-center rounded-xl overflow-hidden shrink-0 ${
          dark
            ? "bg-white/95 p-1"
            : "bg-white border border-[rgba(15,23,42,0.09)] p-1"
        } ${iconSize}`}
      >
        <img
          src="/images/logo-mark.png"
          alt="Logo RawatRumah"
          className="w-full h-full object-contain"
        />
      </span>
      <span className="leading-none">
        <span
          className={`font-semibold tracking-tight block ${
            size === "sm" ? "text-[15px]" : size === "lg" ? "text-xl" : "text-[17px]"
          }`}
        >
          <span className={dark ? "text-white" : "text-[#1D4ED8]"}>Rawat</span>
          <span className={dark ? "text-[#E2B997]" : "text-[#EA580C]"}>Rumah</span>
        </span>
        {subtitle && (
          <span
            className={`text-[10px] font-medium block mt-0.5 ${
              dark ? "text-white/65" : "text-[#64748B]"
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
