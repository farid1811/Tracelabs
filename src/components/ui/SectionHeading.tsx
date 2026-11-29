import React from "react";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  theme?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  theme = "light",
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const isDark = theme === "dark";

  return (
    <div
      className={`${align === "center" ? "text-center mx-auto" : ""} max-w-3xl ${className}`}
    >
      <div
        className={`inline-flex items-center gap-2.5 text-xs font-mono font-semibold uppercase tracking-[0.14em] mb-3 ${
          isDark ? "text-[#16B8D4]" : "text-[#0E7490]"
        }`}
      >
        <span className="h-px w-6 bg-[#16B8D4]" aria-hidden="true" />
        <span>{eyebrow}</span>
      </div>

      <h2
        className={`text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight font-[family-name:var(--font-heading)] leading-[1.14] ${
          isDark ? "text-[#F4F7FB]" : "text-[#101828]"
        }`}
      >
        {title}
      </h2>

      {description && (
        <p
          className={`mt-4 text-base sm:text-lg leading-relaxed ${
            isDark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
