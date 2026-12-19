"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

function getReturnPath() {
  const candidate = new URLSearchParams(window.location.search).get("next");
  if (!candidate) return "/";

  try {
    const destination = new URL(candidate, window.location.origin);
    if (
      destination.origin === window.location.origin &&
      destination.pathname !== "/login" &&
      !destination.pathname.startsWith("/api/")
    ) {
      return `${destination.pathname}${destination.search}${destination.hash}`;
    }
  } catch {
    return "/";
  }

  return "/";
}

export function LoginForm() {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Sign-in failed. Try again.");
        return;
      }

      router.replace(getReturnPath());
    } catch {
      setError("Could not reach the sign-in service. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-10">
      <section className="w-full max-w-sm rounded-card border border-border bg-surface p-6 shadow-soft sm:p-8">
        <p className="font-serif text-2xl leading-none text-primary">Ration</p>
        <h1 className="mt-8 font-serif text-3xl leading-tight text-ink">
          Staff sign in
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Enter the staff passcode to open the feeding records.
        </p>

        <form className="mt-7 grid gap-5" onSubmit={handleSubmit}>
          <Input
            autoComplete="current-password"
            autoFocus
            error={error}
            label="Staff passcode"
            name="passcode"
            onChange={(event) => {
              setPasscode(event.target.value);
              if (error) setError("");
            }}
            required
            type="password"
            value={passcode}
          />
          <Button
            className="w-full"
            disabled={!passcode}
            loading={loading}
            type="submit"
          >
            Continue
          </Button>
        </form>
      </section>
    </main>
  );
}
