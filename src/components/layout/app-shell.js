"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ClipboardList,
  CookingPot,
  House,
  PawPrint,
  CalendarDays,
  Warehouse,
} from "lucide-react";
import { motion, MotionConfig } from "framer-motion";
import { useFeeding } from "@/context/feeding-context";
import { useToast } from "@/context/toast-context";
import { durations, easing } from "@/lib/motion";

const navigation = [
  { label: "Dashboard", href: "/", icon: House },
  { label: "Animals", href: "/animals", icon: PawPrint },
  { label: "Enclosures", href: "/enclosures", icon: Warehouse },
  { label: "Recipes", href: "/recipes", icon: CookingPot },
  { label: "Feeding", href: "/feeding", icon: ClipboardList },
  { label: "Planner", href: "/planner", icon: CalendarDays },
];

function NavigationItems({ orientation, items = navigation }) {
  const pathname = usePathname();
  const isHorizontal = orientation === "horizontal";

  return (
    <nav aria-label="Main navigation">
      <ul
        className={
          isHorizontal
            ? "grid grid-cols-6 gap-1"
            : "grid gap-1"
        }
      >
        {items.map(({ label, href, icon: Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          const activeClasses = isHorizontal
            ? "bg-primary/5 text-primary"
            : "bg-forest-hover text-sidebar-text";
          const idleClasses = isHorizontal
            ? "text-muted hover:bg-tinted-panel hover:text-ink"
            : "text-sidebar-muted hover:bg-forest-hover hover:text-sidebar-text";

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex min-h-11 items-center transition-colors duration-200 ${
                  isHorizontal
                    ? "flex-col justify-center gap-1 rounded-control px-0.5 py-1 text-center"
                    : "gap-3 rounded-control px-3 py-2"
                } ${
                  isActive ? activeClasses : idleClasses
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={`active-navigation-${orientation}`}
                    aria-hidden="true"
                    className={
                      isHorizontal
                        ? "absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary"
                        : "absolute inset-y-2 left-0 w-0.5 rounded-full bg-attention"
                    }
                    transition={{ duration: durations.micro, ease: easing }}
                  />
                )}
                <Icon
                  aria-hidden="true"
                  className={`relative z-10 shrink-0 ${isHorizontal ? "h-[18px] w-[18px]" : "h-[18px] w-[18px]"}`}
                  strokeWidth={1.7}
                />
                <span
                  className={`relative z-10 font-medium ${
                    isHorizontal
                      ? "whitespace-nowrap text-[9px] leading-3 tracking-tight sm:text-[10px]"
                      : "text-sm"
                  }`}
                >
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function NavigationFallback({ orientation, items = navigation }) {
  const isHorizontal = orientation === "horizontal";

  return (
    <nav aria-label="Main navigation">
      <ul className={isHorizontal ? "grid grid-cols-6 gap-1" : "grid gap-1"}>
        {items.map(({ label, href, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className={`flex min-h-11 items-center ${
                isHorizontal
                  ? "flex-col justify-center gap-1 rounded-control px-0.5 py-1 text-center text-muted"
                  : "gap-3 rounded-control px-3 py-2 text-sidebar-muted"
              }`}
            >
              <Icon
                aria-hidden="true"
                className="h-[18px] w-[18px] shrink-0"
                strokeWidth={1.7}
              />
              <span
                className={`font-medium ${
                  isHorizontal
                    ? "whitespace-nowrap text-[9px] leading-3 tracking-tight sm:text-[10px]"
                    : "text-sm"
                }`}
              >
                {label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function MainNavigation({ orientation, items }) {
  return (
    <Suspense
      fallback={<NavigationFallback orientation={orientation} items={items} />}
    >
      <NavigationItems orientation={orientation} items={items} />
    </Suspense>
  );
}

function formatHeaderDate(date) {
  if (!date) return "Shelter feeding";
  const [year, month, day] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(year, month - 1, day));
}

function getHeaderContext(pathname) {
  if (pathname.startsWith("/animals/")) return "Animal profile";

  const routeLabels = {
    "/": "Dashboard",
    "/animals": "Animals",
    "/enclosures": "Enclosures",
    "/recipes": "Recipes",
    "/feeding": "Feeding board",
    "/planner": "Planner",
  };
  return routeLabels[pathname] || "Shelter operations";
}

function HeaderContext() {
  const pathname = usePathname();
  const { today } = useFeeding();
  const isOnFeedingBoard = pathname === "/feeding";
  const actionHref = isOnFeedingBoard ? "/planner" : "/feeding";

  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-ink">
          {getHeaderContext(pathname)}
        </p>
        <p className="truncate text-xs text-muted">
          {formatHeaderDate(today)} · PFA Mysuru · Bogadi
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Link
          href={actionHref}
          className="inline-flex min-h-11 items-center justify-center rounded-control border border-primary bg-primary px-2.5 text-xs font-medium text-surface transition-colors hover:bg-primary-hover sm:px-3 sm:text-sm"
        >
          <span className="sm:hidden">
            {isOnFeedingBoard ? "Planner" : "Feeding"}
          </span>
          <span className="hidden sm:inline">
            {isOnFeedingBoard ? "Open planner" : "Open feeding board"}
          </span>
        </Link>
        <SignOutButton className="px-2 lg:hidden" />
      </div>
    </div>
  );
}

function SignOutButton({ className = "", sidebar = false }) {
  const [signingOut, setSigningOut] = useState(false);
  const { showToast } = useToast();
  const router = useRouter();

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Sign-out request failed.");
      router.replace("/login");
    } catch {
      setSigningOut(false);
      showToast("Could not sign out. Try again.", "error");
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={signingOut}
      aria-busy={signingOut || undefined}
      className={`min-h-11 rounded-control px-3 text-sm font-medium transition-colors focus-visible:outline-offset-2 disabled:opacity-55 ${
        sidebar
          ? "text-sidebar-muted hover:bg-forest-hover hover:text-sidebar-text"
          : "text-muted hover:bg-tinted-panel hover:text-ink"
      } ${className}`}
    >
      Sign out
    </button>
  );
}

export function AppShell({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen">
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-[248px] flex-col border-r border-forest-hover bg-forest px-6 py-7 lg:flex">
          <Link
            href="/"
            className="mb-10 inline-flex w-fit flex-col rounded-control focus-visible:outline-offset-4"
          >
            <span className="font-sans text-2xl font-semibold leading-none tracking-tight text-sidebar-text">
              Ration
            </span>
            <span className="mt-2 text-xs text-sidebar-muted">Shelter feeding</span>
          </Link>
          <div className="grid gap-6">
            <section className="grid gap-2">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-sidebar-muted">
                Overview
              </p>
              <MainNavigation
                orientation="vertical"
                items={navigation.slice(0, 1)}
              />
            </section>
            <section className="grid gap-2">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-sidebar-muted">
                Shelter records
              </p>
              <MainNavigation
                orientation="vertical"
                items={navigation.slice(1, 4)}
              />
            </section>
            <section className="grid gap-2">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-sidebar-muted">
                Daily work
              </p>
              <MainNavigation
                orientation="vertical"
                items={navigation.slice(4)}
              />
            </section>
          </div>

          <div className="mt-auto grid gap-2 border-t border-forest-hover pt-5">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-sidebar-muted">
              Shelter
            </p>
            <p className="px-3 text-sm font-medium text-sidebar-text">
              PFA Mysuru · Bogadi
            </p>
            <p className="px-3 text-xs leading-5 text-sidebar-muted">
              Shared staff workspace
            </p>
            <SignOutButton sidebar className="mt-2 w-full justify-start" />
          </div>
        </aside>

        <div className="lg:pl-[248px]">
          <header className="sticky top-0 z-20 flex min-h-16 items-center border-b border-border bg-surface px-4 sm:px-8 lg:px-10">
            <Suspense
              fallback={
                <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
                  <p className="text-sm font-medium text-ink">
                    Shelter operations
                  </p>
                  <Link
                    href="/feeding"
                    className="inline-flex min-h-11 items-center rounded-control border border-primary bg-primary px-3 text-sm font-medium text-surface"
                  >
                    Open feeding board
                  </Link>
                </div>
              }
            >
              <HeaderContext />
            </Suspense>
          </header>

          <main
            id="main-content"
            className="mx-auto min-h-[calc(100vh-4rem)] w-full max-w-[1440px] px-5 py-8 pb-28 sm:px-8 lg:px-10 lg:py-10"
          >
            {children}
          </main>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface px-1 pb-[env(safe-area-inset-bottom)] pt-1.5 lg:hidden">
          <MainNavigation orientation="horizontal" />
        </div>
      </div>
    </MotionConfig>
  );
}
