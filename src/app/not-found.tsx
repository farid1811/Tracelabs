import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-24 bg-[#080F1F]">
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-2xl bg-[#0C172E] border border-white/10 shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-[#101C32] border border-[#60A5FA]/20 flex items-center justify-center mx-auto text-[#60A5FA]">
          <Compass className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono uppercase tracking-wider text-[#60A5FA]">
            404 — Page Not Found
          </p>
          <h1 className="text-3xl font-bold text-white font-[family-name:var(--font-space-grotesk)]">
            Out of Orbit
          </h1>
          <p className="text-sm text-[#94A3B8] leading-relaxed">
            The page you are looking for does not exist or has been relocated to another coordinate.
          </p>
        </div>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] transition-colors shadow-lg shadow-[#2563EB]/20 border border-[#60A5FA]/30"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Homepage</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
