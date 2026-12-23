"use client";

import React from "react";

/**
 * Full-width sunlit Indonesian home-care floor vignette anchored cleanly at the
 * bottom of the app viewport (right above the mobile bottom navigation bar),
 * fading smoothly upward into #F4F7FB so cards and copy remain 100% legible.
 */
export function BottomSceneBackdrop({ hasSidebar = true }: { hasSidebar?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none fixed bottom-[56px] lg:bottom-0 right-0 z-0 overflow-hidden ${
        hasSidebar ? "left-0 lg:left-[238px]" : "left-0"
      }`}
    >
      <div
        className="relative w-full h-[210px] sm:h-[280px] md:h-[320px] lg:h-[370px]"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.42) 24%, rgba(0,0,0,0.92) 56%, #000 100%)",
          maskImage:
            "linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.42) 24%, rgba(0,0,0,0.92) 56%, #000 100%)",
        }}
      >
        <img
          src="/images/bottom-home-bg.jpg"
          alt=""
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-bottom opacity-[0.9]"
        />
      </div>
    </div>
  );
}
