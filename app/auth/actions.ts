"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { AuthState } from "@/lib/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function logIn(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Enter your email and password.", email };
  }
  if (!EMAIL_RE.test(email)) {
    return { error: "Enter a valid email address.", email };
  }

  let failed = false;

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    failed = Boolean(error);
  } catch {
    return {
      error: "Could not reach the server. Check your connection and try again.",
      email,
    };
  }

  if (failed) {
    return { error: "Wrong email or password", email };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signUp(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!email || !password || !confirmPassword) {
    return { error: "Enter your email and a password twice.", email };
  }
  if (password !== confirmPassword) {
    return { error: "Passwords do not match.", email };
  }
  if (!EMAIL_RE.test(email)) {
    return { error: "Enter a valid email address.", email };
  }
  if (password.length < 6) {
    return {
      error: "Use a password with at least 6 characters.",
      email,
    };
  }
  if (password.length > 72) {
    return { error: "Keep the password under 72 characters.", email };
  }

  let result: { hasSession: boolean; message?: string };

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      const message = error.message.toLowerCase();
      if (message.includes("already") || message.includes("registered")) {
        result = {
          hasSession: false,
          message: "That email is already registered. Log in instead.",
        };
      } else if (message.includes("password")) {
        result = {
          hasSession: false,
          message: "Use a password with at least 6 characters.",
        };
      } else {
        result = {
          hasSession: false,
          message: "We could not create your account. Please try again.",
        };
      }
    } else {
      result = { hasSession: Boolean(data.session) };
    }
  } catch {
    return {
      error: "Could not reach the server. Check your connection and try again.",
      email,
    };
  }

  if (result.message) {
    return { error: result.message, email };
  }
  if (!result.hasSession) {
    return {
      error:
        "Your account was created but email confirmation is on. Confirm your email, then log in.",
      email,
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
