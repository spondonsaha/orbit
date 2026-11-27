import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { getAdminSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Orbit Craft Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-navy text-white">
        <div className="site-container relative flex h-16 items-center justify-between gap-4">
          <Link href="/admin" className="flex min-w-0 items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
            <span className="truncate font-serif text-lg tracking-wide sm:text-xl">Orbit Craft</span>
            <span className="shrink-0 rounded-full border border-gold/40 bg-gold/10 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-gold">
              Admin
            </span>
          </Link>
          <AdminNav authenticated={Boolean(session)} />
        </div>
      </header>
      <main className="site-container py-8 sm:py-10">{children}</main>
    </div>
  );
}
