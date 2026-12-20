export const metadata = { title: "Masuk", robots: { index: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <main className="flex min-h-screen items-center justify-center bg-pos-bg p-4 text-pos-ink">{children}</main>;
}
