import React from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  children,
}: PageHeaderProps) {
  return (
    <section className="bg-[#101828] relative overflow-hidden border-b border-white/10 py-16 sm:py-22">
      <div className="absolute inset-0 bg-grid-dark opacity-75 pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2.5 text-xs font-mono font-semibold uppercase tracking-[0.14em] text-[#16B8D4] mb-4">
            <span className="h-px w-6 bg-[#16B8D4]" aria-hidden="true" />
            <span>{eyebrow}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F4F7FB] font-[family-name:var(--font-heading)] leading-[1.1]">
            {title}
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-300 leading-relaxed">
            {description}
          </p>
        </div>

        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}
