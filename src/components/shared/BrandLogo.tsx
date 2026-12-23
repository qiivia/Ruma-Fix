import React, { useId } from "react";

interface BrandLogoProps {
  variant?: "horizontal" | "mark" | "full";
  dark?: boolean;
  subtitle?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function RumaFixMarkSvg({ className = "w-9 h-9" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const bgId = `rf-bg-${uid}`;
  const coralId = `rf-coral-${uid}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F2744" />
          <stop offset="52%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
        <linearGradient id={coralId} x1="24" y1="30" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="45%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="16" fill={`url(#${bgId})`} />
      <rect
        x="2.75"
        y="2.75"
        width="58.5"
        height="58.5"
        rx="15.25"
        stroke="white"
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
      <path
        d="M14.5 30.5L32 15.5L49.5 30.5"
        stroke="#FFFFFF"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 34.5V44.5C20 47 22 49 24.5 49H39.5C42 49 44 47 44 44.5V34.5"
        stroke="#FFFFFF"
        strokeOpacity="0.92"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M25.5 36.8L30.2 41.5L39.5 31.2"
        stroke={`url(#${coralId})`}
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="45" cy="19.5" r="3.4" fill="#34D399" />
    </svg>
  );
}

export function BrandLogo({
  variant = "horizontal",
  dark = false,
  subtitle,
  size = "md",
  className = "",
}: BrandLogoProps) {
  const iconSize =
    size === "sm" ? "w-8 h-8" : size === "lg" ? "w-11 h-11" : "w-9 h-9";

  if (variant === "mark") {
    return (
      <span className={`inline-flex items-center justify-center ${className}`} title="RumaFix">
        <RumaFixMarkSvg className={`${iconSize} drop-shadow-xs`} />
      </span>
    );
  }

  if (variant === "full") {
    return (
      <span className={`inline-flex flex-col items-center gap-2 select-none ${className}`}>
        <RumaFixMarkSvg className="w-16 h-16 drop-shadow-md" />
        <span className="text-center leading-none">
          <span className="text-[26px] font-bold tracking-[-0.03em] block">
            <span className={dark ? "text-white" : "text-[#0F2744]"}>Ruma</span>
            <span className={dark ? "text-[#FB923C]" : "text-[#EA580C]"}>Fix</span>
          </span>
          <span
            className={`text-[10.5px] font-semibold uppercase tracking-[0.16em] block mt-1.5 ${
              dark ? "text-sky-200/80" : "text-[#64748B]"
            }`}
          >
            {subtitle || "Perawatan & Servis Rumah"}
          </span>
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <RumaFixMarkSvg className={`${iconSize} drop-shadow-xs`} />
      <span className="leading-none">
        <span
          className={`font-bold tracking-[-0.03em] block ${
            size === "sm" ? "text-[16px]" : size === "lg" ? "text-[22px]" : "text-[18.5px]"
          }`}
        >
          <span className={dark ? "text-white" : "text-[#0F2744]"}>Ruma</span>
          <span className={dark ? "text-[#FB923C]" : "text-[#EA580C]"}>Fix</span>
        </span>
        {subtitle && (
          <span
            className={`text-[10px] font-semibold tracking-[0.04em] block mt-0.5 ${
              dark ? "text-sky-200/80" : "text-[#64748B]"
            }`}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
