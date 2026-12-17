
"use client";

import Link from "next/link";
import Image from "next/image";
import { Menu, X, Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { supabase } from "@/lib/supabase";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  const router = useRouter();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setMounted(true);

    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user);
    };

    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setOpen(false);
    router.push("/login");
    router.refresh();
  };

  const navLink =
    "relative text-foreground font-medium hover:scale-105 hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300 ease-out after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-0 after:bg-gradient-to-r after:from-blue-500 after:via-emerald-500 after:to-violet-500 after:transition-all after:duration-300 after:ease-out hover:after:w-full";

  const mobileLink =
    "block text-lg font-medium text-foreground hover:text-blue-600 dark:hover:text-blue-400 hover:translate-x-1 transition-all duration-300 ease-out";

  const actionButton =
    "px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0";

  
const ThemeToggle = () => (
  <button
    type="button"
    onClick={toggleTheme}
    aria-label={
      !mounted
        ? "Toggle theme"
        : theme === "dark"
          ? "Switch to light mode"
          : "Switch to dark mode"
    }
    title="Toggle theme"
    className="relative w-11 h-11 rounded-full border border-border bg-card flex items-center justify-center overflow-hidden hover:border-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/40 transition-all duration-300 hover:scale-105 active:scale-95"
  >
    {mounted ? (
      <>
        <Sun
          className={`absolute w-5 h-5 text-amber-500 transition-all duration-500 ease-in-out ${
            theme === "dark"
              ? "rotate-0 scale-100 opacity-100"
              : "-rotate-90 scale-0 opacity-0"
          }`}
        />
        <Moon
          className={`absolute w-5 h-5 text-violet-600 dark:text-violet-400 transition-all duration-500 ease-in-out ${
            theme === "dark"
              ? "rotate-90 scale-0 opacity-0"
              : "rotate-0 scale-100 opacity-100"
          }`}
        />
      </>
    ) : (
      <span className="w-5 h-5" />
    )}
  </button>
);


  return (
    <header className="w-full sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* LOGO */}
        <Link href="/" className="flex items-center gap-3 group">
          <Image
            src="/logo.png"
            alt="CareerAI Logo"
            width={170}
            height={60}
            priority
            className="object-contain transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden md:flex items-center gap-12 text-lg">
          <Link href="/" className={navLink}>
            Home
          </Link>

          <Link href="/explore" className={navLink}>
            Explore Tests
          </Link>

          <Link href="/about" className={navLink}>
            About Us
          </Link>
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="hidden md:flex items-center gap-4">
          <ThemeToggle />

          {user ? (
            <>
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                className={`${actionButton} border border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40`}
              >
                Dashboard
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className={`${actionButton} border border-red-300 bg-red-100 text-red-700 hover:bg-red-200 hover:border-red-300 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70`}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => router.push("/login")}
                className={`${actionButton} border-2 border-emerald-500 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40`}
              >
                Login
              </button>

              <button
                type="button"
                onClick={() => router.push("/signup")}
                className={`${actionButton} bg-gradient-to-r from-blue-600 to-violet-600 text-white hover:from-blue-700 hover:to-violet-700`}
              >
                Signup
              </button>
            </>
          )}
        </div>

        {/* MOBILE ACTIONS */}
        <div className="flex md:hidden items-center gap-3">
          <ThemeToggle />

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="text-foreground hover:text-blue-600 dark:hover:text-blue-400 transition-all duration-300 hover:scale-110 active:scale-95"
          >
            <span className="relative block w-8 h-8">
              <Menu
                className={`absolute inset-0 w-8 h-8 transition-all duration-300 ${
                  open
                    ? "rotate-90 scale-0 opacity-0"
                    : "rotate-0 scale-100 opacity-100"
                }`}
              />
              <X
                className={`absolute inset-0 w-8 h-8 transition-all duration-300 ${
                  open
                    ? "rotate-0 scale-100 opacity-100"
                    : "-rotate-90 scale-0 opacity-0"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* MOBILE MENU */}
      <div
        aria-hidden={!open}
        inert={!open}
        className={`md:hidden overflow-hidden border-t border-border bg-background shadow-lg transition-all duration-300 ease-in-out ${
          open
            ? "max-h-[520px] opacity-100"
            : "max-h-0 opacity-0 border-transparent"
        }`}
      >
        <div className="px-6 py-8 space-y-8">
          <nav className="flex flex-col gap-7">
            <Link
              href="/"
              className={mobileLink}
              onClick={() => setOpen(false)}
            >
              Home
            </Link>

            <Link
              href="/explore"
              className={mobileLink}
              onClick={() => setOpen(false)}
            >
              Explore Tests
            </Link>

            <Link
              href="/about"
              className={mobileLink}
              onClick={() => setOpen(false)}
            >
              About Us
            </Link>
          </nav>

          <div className="flex flex-col gap-4 pt-5 border-t border-border">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push("/dashboard");
                  }}
                  className="w-full py-3 rounded-xl border border-blue-500 text-blue-600 dark:text-blue-400 font-semibold transition-all duration-300 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                >
                  Dashboard
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full py-3 rounded-xl border border-red-200 bg-red-50 text-red-700 font-semibold transition-all duration-300 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push("/login");
                  }}
                  className="w-full py-3 rounded-xl border-2 border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold transition-all duration-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                >
                  Login
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    router.push("/signup");
                  }}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 text-white font-semibold transition-all duration-300 hover:opacity-90"
                >
                  Signup
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}