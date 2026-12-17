
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";

import {
  Menu,
  X,
  Sun,
  Moon,
  Home,
  LayoutDashboard,
  ClipboardList,
  User,
  Settings,
  Target,
} from "lucide-react";

const navItems = [
  { label: "Home", href: "/", icon: Home },
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Assessments", href: "/dashboard/assessments", icon: ClipboardList },
  { label: "Career Explorer", href: "/dashboard/career-explorer", icon: Target },
  { label: "Career Journey", href: "/dashboard/career-journey", icon: Target },
  { label: "Profile", href: "/dashboard/profile", icon: User },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

const SIDEBAR_ANIMATION_MS = 300;

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <button
      type="button"
      disabled={!mounted}
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label={
        !mounted
          ? "Toggle theme"
          : theme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode"
      }
      title="Toggle theme"
      className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-card text-foreground transition-all duration-300 hover:scale-105 hover:border-violet-400 hover:bg-violet-500/10 active:scale-95"
    >
      {mounted ? (
        <>
          <Sun
            className={`absolute h-5 w-5 text-amber-500 transition-all duration-500 ease-in-out ${
              theme === "dark"
                ? "rotate-0 scale-100 opacity-100"
                : "-rotate-90 scale-0 opacity-0"
            }`}
          />
          <Moon
            className={`absolute h-5 w-5 text-violet-600 transition-all duration-500 ease-in-out dark:text-violet-400 ${
              theme === "dark"
                ? "rotate-90 scale-0 opacity-0"
                : "rotate-0 scale-100 opacity-100"
            }`}
          />
        </>
      ) : (
        <span className="h-5 w-5" />
      )}
    </button>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarMounted, setSidebarMounted] = useState(false);
  const [sidebarClosing, setSidebarClosing] = useState(false);

  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previousPathname = useRef(pathname);

  const clearCloseTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };

  const openSidebar = useCallback(() => {
    clearCloseTimer();

    setSidebarMounted(true);
    setSidebarClosing(false);
    setSidebarOpen(true);
  }, []);

  const closeSidebar = useCallback(() => {
    if (!sidebarMounted || sidebarClosing) return;

    setSidebarOpen(false);
    setSidebarClosing(true);

    clearCloseTimer();

    closeTimer.current = setTimeout(() => {
      setSidebarMounted(false);
      setSidebarClosing(false);
      closeTimer.current = null;
    }, SIDEBAR_ANIMATION_MS);
  }, [sidebarMounted, sidebarClosing]);

  // Clean up the timer when the layout unmounts.
  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  // Close only when the route actually changes.
  useEffect(() => {
    if (previousPathname.current !== pathname) {
      previousPathname.current = pathname;

      if (sidebarMounted && !sidebarClosing) {
        closeSidebar();
      }
    }
  }, [pathname, sidebarMounted, sidebarClosing, closeSidebar]);

  // Escape key closes the mobile sidebar.
  useEffect(() => {
    if (!sidebarOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeSidebar();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [sidebarOpen, closeSidebar]);

  const isActive = (href: string) => pathname === href;
 
  const navLinkClass = (active: boolean) =>
    `group flex w-full items-center gap-4 rounded-2xl px-5 py-4 font-sans
    transition-[transform,background-color,color] duration-650 ease-[cubic-bezier(0.16,1,0.3,1)]
    ${
      active
        ? "bg-gradient-to-r from-blue-500/20 via-emerald-500/20 to-violet-500/20 font-bold text-blue-700 dark:text-blue-300"
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    }`;


  const NavigationLinks = ({ mobile = false }: { mobile?: boolean }) => (
    <nav className="flex flex-col gap-3">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => {
              if (mobile) closeSidebar();
            }}
            aria-current={active ? "page" : undefined}
            className={`${navLinkClass(active)} ${!active ? "sidebar-link-motion" : ""}`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">

      {/* MOBILE HEADER */}
      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-border bg-background/95 px-5 py-4 shadow-sm backdrop-blur-md transition-colors duration-300 lg:hidden">
        <Link href="/dashboard" aria-label="CareerAI Dashboard">
          <Image
            src="/logo.png"
            alt="CareerAI"
            width={140}
            height={40}
            priority
            className="object-contain"
          />
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle />

          <button
            type="button"
            onClick={() => {
              if (sidebarOpen) {
                closeSidebar();
              } else {
                openSidebar();
              }
            }}
            aria-label={sidebarOpen ? "Close menu" : "Open menu"}
            aria-expanded={sidebarOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-all duration-300 hover:border-blue-500/50 hover:bg-muted active:scale-95"
          >
            {sidebarOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </header>

      {/* MOBILE SIDEBAR */}
      {sidebarMounted && (
        <div
          className="fixed inset-0 z-[60] lg:hidden"
          aria-hidden={!sidebarOpen}
          inert={!sidebarOpen}
        >
          {/* OVERLAY - FADE IN / FADE OUT */}
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeSidebar}
            className={`absolute inset-0 bg-black/50 backdrop-blur-sm ${
              sidebarClosing
                ? "animate-out fade-out duration-300"
                : "animate-in fade-in duration-300"
            }`}
          />

          {/* SIDEBAR - ORIGINAL SLIDE-IN + SLIDE-OUT */}
          <aside
            className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-border bg-card px-6 py-8 shadow-2xl ${
              sidebarClosing
                ? "animate-out slide-out-to-left duration-300"
                : "animate-in slide-in-from-left duration-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <Link href="/dashboard" onClick={closeSidebar}>
                <Image
                  src="/logo.png"
                  alt="CareerAI"
                  width={140}
                  height={40}
                />
              </Link>

              <button
                type="button"
                onClick={closeSidebar}
                aria-label="Close menu"
                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3 font-sans text-sm text-muted-foreground">
              AI Career Platform
            </p>

            <div className="mt-10">
              <NavigationLinks mobile />
            </div>

            <div className="mt-auto border-t border-border pt-5">
              <div className="flex items-center justify-between">
                <span className="font-sans text-sm font-medium text-muted-foreground">
                  Appearance
                </span>
                <ThemeToggle />
              </div>
            </div>
          </aside>
        </div>
      )}

      <div className="flex min-h-[calc(100vh-73px)]">

        {/* DESKTOP SIDEBAR */}
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-border bg-card px-5 py-8 transition-colors duration-300 lg:flex">
          <Link href="/dashboard" className="block">
            <Image
              src="/logo.png"
              alt="CareerAI"
              width={180}
              height={60}
              className="object-contain"
            />
          </Link>

          <p className="mt-2 font-sans text-sm text-muted-foreground">
            AI Career Platform
          </p>

          <div className="mt-12">
            <NavigationLinks />
          </div>

          <div className="mt-auto border-t border-border pt-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-sans text-sm font-semibold text-foreground">
                  Appearance
                </p>
                <p className="font-sans text-xs text-muted-foreground">
                  Light / Dark
                </p>
              </div>

              <ThemeToggle />
            </div>
          </div>
        </aside>

        {/* PAGE CONTENT */}
        <main className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}