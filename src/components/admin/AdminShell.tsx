"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AdminSignOutButton } from "@/components/auth/AdminSignOutButton";
import { Logo } from "@/components/brand/Logo";

interface AdminShellProps {
  userEmail?: string;
  children: ReactNode;
}

const NAV_ITEMS = [
  {
    href: "/admin",
    label: "Dashboard",
    title: "Dashboard",
    icon: (
      <path d="M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z" />
    ),
  },
  {
    href: "/admin/subjects",
    label: "Subjects",
    title: "Subjects",
    icon: (
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5V5a2 2 0 0 1 2-2h14v18H6.5A2.5 2.5 0 0 1 4 19.5Z" />
    ),
  },
  {
    href: "/admin/materials",
    label: "Materials",
    title: "Study Materials",
    icon: (
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm0 0v6h6M8 13h8M8 17h5" />
    ),
  },
  {
    href: "/admin/youtube",
    label: "YouTube",
    title: "YouTube Resources",
    icon: (
      <path d="M22 12s0-4.5-.6-6.4a2.5 2.5 0 0 0-1.8-1.8C17.7 3.2 12 3.2 12 3.2s-5.7 0-7.6.6a2.5 2.5 0 0 0-1.8 1.8C2 7.5 2 12 2 12s0 4.5.6 6.4a2.5 2.5 0 0 0 1.8 1.8c1.9.6 7.6.6 7.6.6s5.7 0 7.6-.6a2.5 2.5 0 0 0 1.8-1.8C22 16.5 22 12 22 12ZM10 15V9l5 3-5 3Z" />
    ),
  },
] as const;

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/admin") {
    return pathname === "/admin";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ userEmail, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [jumpOpen, setJumpOpen] = useState(false);
  const [jumpQuery, setJumpQuery] = useState("");
  const [jumpIndex, setJumpIndex] = useState(0);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const jumpInputRef = useRef<HTMLInputElement>(null);

  const jumpTargets = [
    ...NAV_ITEMS.map((item) => ({
      href: item.href,
      label: item.title,
      hint: "Admin page",
    })),
    { href: "/", label: "Public Homepage", hint: "Public site" },
    { href: "/subjects", label: "Public Subject Catalog", hint: "Public site" },
  ];

  const filteredJumpTargets = jumpTargets.filter((target) =>
    `${target.label} ${target.hint} ${target.href}`
      .toLowerCase()
      .includes(jumpQuery.trim().toLowerCase()),
  );
  const clampedJumpIndex =
    filteredJumpTargets.length > 0
      ? Math.min(jumpIndex, filteredJumpTargets.length - 1)
      : -1;

  useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setJumpOpen((prev) => !prev);
      }
    }

    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  useEffect(() => {
    if (!jumpOpen) return;
    const timer = window.setTimeout(() => jumpInputRef.current?.focus(), 10);
    return () => window.clearTimeout(timer);
  }, [jumpOpen]);

  const activeItem =
    NAV_ITEMS.find((item) => isNavActive(pathname, item.href)) ?? NAV_ITEMS[0];

  useEffect(() => {
    if (!drawerOpen) return;

    const drawerEl = drawerRef.current;
    const focusables = drawerEl?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    focusables?.[0]?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        openButtonRef.current?.focus();
        return;
      }

      if (event.key === "Tab" && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  const sidebarContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-4">
          <Logo
            href="/admin"
            variant="light"
            size="md"
            onClick={onNavigate}
          />
          <span className="rounded-full border border-blue-300/30 bg-navy-subtle px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-100">
            ADMIN
          </span>
        </div>

        <nav aria-label="Admin navigation" className="mt-4 space-y-1 px-3">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  active
                    ? "border-l-4 border-accent-indicator bg-navy-subtle text-white"
                    : "text-navy-muted hover:bg-navy-subtle/60 hover:text-white"
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                >
                  {item.icon}
                </svg>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-navy-muted transition hover:bg-navy-subtle/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 shrink-0"
            aria-hidden="true"
          >
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3" />
          </svg>
          <span>View public site</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 bg-primary text-white lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent()}</div>
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-foreground/40 backdrop-blur-xs"
          />
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation menu"
            className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-primary text-white shadow-xl"
          >
            <button
              type="button"
              onClick={() => {
                setDrawerOpen(false);
                openButtonRef.current?.focus();
              }}
              aria-label="Close admin menu"
              className="absolute right-3 top-4 inline-flex h-8 w-8 items-center justify-center rounded-lg text-navy-muted transition hover:bg-navy-subtle hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              ✕
            </button>
            {sidebarContent(() => setDrawerOpen(false))}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-surface/95 px-4 py-3 backdrop-blur-xs sm:px-8">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                ref={openButtonRef}
                type="button"
                aria-expanded={drawerOpen}
                aria-label="Open admin navigation"
                onClick={() => setDrawerOpen(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground transition hover:border-border-hover hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:hidden"
              >
                <span aria-hidden="true" className="text-base leading-none">
                  ☰
                </span>
              </button>

              <div className="lg:hidden">
                <Logo
                  href="/admin"
                  variant="dark"
                  showWordmark={false}
                  size="sm"
                />
              </div>

              <p className="text-sm font-semibold text-foreground sm:text-base">
                {activeItem.title}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setJumpOpen(true)}
                aria-label="Quick jump to admin pages (Ctrl+K)"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-muted transition hover:border-border-hover hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span>Jump</span>
                <kbd className="rounded border border-border bg-surface px-1 py-0.5 font-mono text-[10px]">
                  ⌘K
                </kbd>
              </button>
              <span className="hidden text-xs font-medium text-muted sm:inline">
                {userEmail ?? "Administrator"}
              </span>
              <AdminSignOutButton />
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8">
          {children}
        </div>
      </div>

      {jumpOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-foreground/40 px-4 pt-20 backdrop-blur-xs"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setJumpOpen(false);
              setJumpQuery("");
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Quick jump between admin pages"
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                setJumpOpen(false);
                setJumpQuery("");
              } else if (
                event.key === "ArrowDown" &&
                filteredJumpTargets.length > 0
              ) {
                event.preventDefault();
                setJumpIndex((prev) => (prev + 1) % filteredJumpTargets.length);
              } else if (
                event.key === "ArrowUp" &&
                filteredJumpTargets.length > 0
              ) {
                event.preventDefault();
                setJumpIndex(
                  (prev) =>
                    (prev - 1 + filteredJumpTargets.length) %
                    filteredJumpTargets.length,
                );
              } else if (
                event.key === "Enter" &&
                clampedJumpIndex >= 0 &&
                filteredJumpTargets[clampedJumpIndex]
              ) {
                event.preventDefault();
                const target = filteredJumpTargets[clampedJumpIndex];
                setJumpOpen(false);
                setJumpQuery("");
                router.push(target.href);
              }
            }}
            className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-surface shadow-md animate-fade-up"
          >
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <input
                ref={jumpInputRef}
                type="search"
                value={jumpQuery}
                onChange={(event) => {
                  setJumpQuery(event.target.value);
                  setJumpIndex(0);
                }}
                placeholder="Jump to admin page..."
                aria-label="Filter admin pages"
                className="w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted"
              />
              <button
                type="button"
                onClick={() => {
                  setJumpOpen(false);
                  setJumpQuery("");
                }}
                className="rounded border border-border bg-surface-subtle px-2 py-0.5 text-[11px] font-semibold text-muted"
              >
                Esc
              </button>
            </div>

            <ul className="max-h-72 space-y-1 overflow-y-auto p-2">
              {filteredJumpTargets.map((target, idx) => (
                <li key={target.href}>
                  <button
                    type="button"
                    onMouseEnter={() => setJumpIndex(idx)}
                    onClick={() => {
                      setJumpOpen(false);
                      setJumpQuery("");
                      router.push(target.href);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm transition ${
                      idx === clampedJumpIndex
                        ? "bg-accent font-semibold text-primary"
                        : "text-foreground hover:bg-surface-subtle"
                    }`}
                  >
                    <span>{target.label}</span>
                    <span className="text-xs text-muted">{target.hint}</span>
                  </button>
                </li>
              ))}
              {filteredJumpTargets.length === 0 && (
                <li className="px-4 py-6 text-center text-sm text-muted">
                  No matching pages.
                </li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
