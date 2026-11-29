import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="flex-1 flex items-center justify-center px-4 py-24 bg-[#F4F7FB]"
    >
      <div className="max-w-md w-full text-center space-y-6 p-8 rounded-2xl bg-white border border-[#DCE4EE] shadow-sm">
        <div className="flex justify-center">
          <BrandLogo variant="mark" tone="dark" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono uppercase tracking-wider text-[#0E7490] font-semibold">
            404 &mdash; Page Not Found
          </p>
          <h1 className="text-3xl font-bold text-[#101828] font-[family-name:var(--font-heading)]">
            Page Unavailable
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            The page you requested does not exist or may have moved. Return to the homepage to explore TRACE Labs services and solutions.
          </p>
        </div>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold text-[#101828] bg-[#16B8D4] hover:bg-[#0E9EB8] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
