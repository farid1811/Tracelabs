import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-24 bg-[#FAFAFA]">
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-2xl bg-white border border-neutral-200 shadow-lg">
        <div className="w-16 h-16 rounded-2xl bg-orange-50 border border-orange-200 flex items-center justify-center mx-auto text-[#EA580C]">
          <Compass className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono uppercase tracking-wider text-[#EA580C] font-semibold">
            404 — Page Not Found
          </p>
          <h1 className="text-3xl font-bold text-neutral-900 font-[family-name:var(--font-space-grotesk)]">
            Out of Orbit
          </h1>
          <p className="text-sm text-neutral-600 leading-relaxed">
            This page doesn&apos;t exist or may have moved. Let&apos;s get you back to the home page.
          </p>
        </div>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] transition-colors shadow-md shadow-orange-500/20"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
