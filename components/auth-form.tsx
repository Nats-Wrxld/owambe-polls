"use client";

import { useActionState, useState } from "react";
import { logIn, signUp } from "@/app/auth/actions";
import {
  Spinner,
  cn,
  inputClass,
  labelClass,
  primaryButton,
} from "@/components/ui";
import type { AuthState } from "@/lib/types";

const initialState: AuthState = {};

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const action = mode === "login" ? logIn : signUp;
  const [state, formAction, pending] = useActionState(action, initialState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <div>
        <label htmlFor={`${mode}-email`} className={labelClass}>
          Email address
        </label>
        <input
          id={`${mode}-email`}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          defaultValue={state.email}
          placeholder="you@example.com"
          className={cn(inputClass, "mt-2")}
        />
      </div>

      <div>
        <div className="flex items-baseline justify-between">
          <label htmlFor={`${mode}-password`} className={labelClass}>
            Password
          </label>
          {mode === "signup" && (
            <span className="text-[11px] font-medium text-cream/35">
              6+ characters
            </span>
          )}
        </div>
        <div className="relative mt-2">
          <input
            id={`${mode}-password`}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder="Your password"
            className={cn(inputClass, "pr-20")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute inset-y-0 right-2 my-auto h-8 rounded-full px-3 text-xs font-bold text-cream/50 transition hover:bg-orange/[0.06] hover:text-cream"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      {mode === "signup" && (
        <div>
          <label htmlFor="signup-confirm-password" className={labelClass}>
            Confirm password
          </label>
          <div className="relative mt-2">
            <input
              id="signup-confirm-password"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Type it again"
              className={cn(inputClass, "pr-20")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute inset-y-0 right-2 my-auto h-8 rounded-full px-3 text-xs font-bold text-cream/50 transition hover:bg-orange/[0.06] hover:text-cream"
              aria-label={showPassword ? "Hide passwords" : "Show passwords"}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>
      )}

      {state.error && (
        <div
          role="alert"
          className="animate-pop rounded-2xl border border-coral/40 bg-coral/15 px-4 py-3 text-sm font-semibold text-cream backdrop-blur-md"
        >
          {state.error}
        </div>
      )}

      <button type="submit" disabled={pending} className={cn(primaryButton, "w-full")}>
        {pending && <Spinner />}
        {pending
          ? mode === "login"
            ? "Logging in…"
            : "Creating your account…"
          : mode === "login"
            ? "Log in"
            : "Create host account"}
      </button>
    </form>
  );
}
