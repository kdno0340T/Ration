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
                  isActive
                    ? "bg-primary/5 text-primary"
                    : "text-muted hover:bg-background hover:text-ink"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={`active-navigation-${orientation}`}
                    aria-hidden="true"
                    className={
                      isHorizontal
                        ? "absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-primary"
                        : "absolute inset-y-2 left-0 w-0.5 rounded-full bg-primary"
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
              className={`flex min-h-11 items-center text-muted ${
                isHorizontal
                  ? "flex-col justify-center gap-1 rounded-control px-0.5 py-1 text-center"
                  : "gap-3 rounded-control px-3 py-2"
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

function HeaderShelterContext() {
  const { today } = useFeeding();

  return (
    <div className="text-right">
      <p className="text-sm font-medium text-ink">PFA Mysuru · Bogadi</p>
      <p className="type-caption">{formatHeaderDate(today)}</p>
    </div>
  );
}

function SignOutButton({ className = "" }) {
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
      className={`min-h-11 rounded-control px-3 text-sm font-medium text-muted transition-colors hover:bg-primary/5 hover:text-ink focus-visible:outline-offset-2 disabled:opacity-55 ${className}`}
    >
      Sign out
    </button>
  );
}

export function AppShell({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen">
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-[248px] flex-col border-r border-border bg-surface px-6 py-7 lg:flex">
          <Link
            href="/"
            className="mb-10 inline-flex w-fit flex-col rounded-control focus-visible:outline-offset-4"
          >
            <span className="font-serif text-2xl leading-none text-primary">
              Ration
            </span>
            <span className="mt-2 text-xs text-muted">Shelter feeding</span>
          </Link>
          <div className="grid gap-6">
            <section className="grid gap-2">
              <p className="type-label px-3">Overview</p>
              <MainNavigation
                orientation="vertical"
                items={navigation.slice(0, 1)}
              />
            </section>
            <section className="grid gap-2">
              <p className="type-label px-3">Shelter records</p>
              <MainNavigation
                orientation="vertical"
                items={navigation.slice(1, 4)}
              />
            </section>
            <section className="grid gap-2">
              <p className="type-label px-3">Daily work</p>
              <MainNavigation
                orientation="vertical"
                items={navigation.slice(4)}
              />
            </section>
          </div>

          <div className="mt-auto grid gap-2 border-t border-border pt-5">
            <p className="type-label px-3">Shelter</p>
            <p className="px-3 text-sm font-medium text-ink">
              PFA Mysuru · Bogadi
            </p>
            <p className="type-caption px-3">Shared staff workspace</p>
            <SignOutButton className="mt-2 w-full justify-start" />
          </div>
        </aside>

        <div className="lg:pl-[248px]">
          <header className="sticky top-0 z-20 flex min-h-16 items-center justify-between gap-3 border-b border-border bg-background px-5 sm:px-8 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href="/"
                className="inline-flex min-h-11 items-center rounded-control font-serif text-xl leading-none text-primary focus-visible:outline-offset-2 lg:hidden"
              >
                Ration
              </Link>
              <p className="hidden text-sm font-medium text-ink lg:block">
                Shelter operations
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <div className="hidden md:block">
                <HeaderShelterContext />
              </div>
              <SignOutButton className="lg:hidden" />
            </div>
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
