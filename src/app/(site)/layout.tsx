import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 px-4 py-2 bg-[#16B8D4] text-[#101828] font-semibold rounded-lg shadow-lg border border-[#101828]/20"
      >
        Skip to main content
      </a>
      <SmoothScrollProvider>
        <Navbar />
        <div className="flex-1 flex flex-col">{children}</div>
        <Footer />
      </SmoothScrollProvider>
    </>
  );
}
