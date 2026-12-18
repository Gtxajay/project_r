"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface SiteChromeProps {
  navbar: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}

export function SiteChrome({ navbar, footer, children }: SiteChromeProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdminRoute) {
    return (
      <main id="main-content" className="flex-1">
        {children}
      </main>
    );
  }

  return (
    <>
      {navbar}
      <main id="main-content" className="flex-1">
        {children}
      </main>
      {footer}
    </>
  );
}
