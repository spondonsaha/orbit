"use client";

import { clsx } from "clsx";
import { useRouter } from "next/navigation";

type LogoutButtonProps = {
  className?: string;
  onNavigate?: () => void;
};

export function LogoutButton({ className, onNavigate }: LogoutButtonProps) {
  const router = useRouter();
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
    onNavigate?.();
  }
  return (
    <button
      type="button"
      onClick={() => void logout()}
      className={clsx(
        "inline-flex min-h-11 items-center rounded-button px-1 text-sm transition-colors hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
        className,
      )}
    >
      Sign out
    </button>
  );
}
