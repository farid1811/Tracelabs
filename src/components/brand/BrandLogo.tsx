import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  variant?: "full" | "compact" | "mark";
  tone?: "dark" | "light";
  className?: string;
}

export function BrandLogo({
  variant = "full",
  tone = "dark",
  className = "",
}: BrandLogoProps) {
  const isLightOnDark = tone === "light";
  const markSrc = isLightOnDark
    ? "/brand/trace-labs-mark-light.png"
    : "/brand/trace-labs-mark.png";

  const markSize = variant === "compact" ? 30 : 34;

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <Image
        src={markSrc}
        alt="TRACE Labs monogram"
        width={markSize}
        height={markSize}
        priority
        className="shrink-0 object-contain"
      />

      {variant !== "mark" && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-bold tracking-tight font-[family-name:var(--font-heading)] ${
              variant === "compact" ? "text-base" : "text-lg"
            } ${isLightOnDark ? "text-[#F4F7FB]" : "text-[#101828]"}`}
          >
            TRACE{" "}
            <span className={isLightOnDark ? "text-[#16B8D4]" : "text-[#0E7490]"}>
              Labs
            </span>
          </span>
          {variant === "full" && (
            <span
              className={`text-[10px] font-medium tracking-[0.12em] uppercase mt-0.5 ${
                isLightOnDark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              Digital Solutions
            </span>
          )}
        </span>
      )}
    </span>
  );
}
