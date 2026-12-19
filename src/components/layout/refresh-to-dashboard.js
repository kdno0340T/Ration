"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";

let isReady = false;
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  return isReady;
}

function getServerSnapshot() {
  return false;
}

function markReady() {
  if (isReady) return;
  isReady = true;
  listeners.forEach((listener) => listener());
}

export function RefreshToDashboard({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const hasChecked = useRef(false);
  const checked = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    if (!hasChecked.current) {
      hasChecked.current = true;
      const navigation = performance.getEntriesByType("navigation")[0];
      if (
        navigation?.type === "reload" &&
        pathname !== "/" &&
        pathname !== "/login"
      ) {
        router.replace("/");
        return;
      }

      markReady();
      return;
    }

    if (pathname === "/") markReady();
  }, [pathname, router]);

  const shouldHideChildren =
    !checked && pathname !== "/" && pathname !== "/login";

  return (
    <>
      <div
        aria-hidden={shouldHideChildren || undefined}
        inert={shouldHideChildren || undefined}
        className={shouldHideChildren ? "invisible" : undefined}
      >
        {children}
      </div>
      {shouldHideChildren && (
        <div
          role="status"
          className="fixed inset-0 z-[100] grid place-items-center bg-paper"
        >
          <span className="rounded-card border border-border bg-surface px-4 py-3 text-sm text-muted">
            Loading shelter workspace
          </span>
        </div>
      )}
    </>
  );
}
