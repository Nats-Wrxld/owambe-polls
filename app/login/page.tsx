import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { AuthShell } from "@/components/auth-shell";

export const metadata: Metadata = { title: "Host log in" };

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back, host."
      subtitle="Log in to create polls, share the QR code and run the show."
      footer={
        <>
          New here?{" "}
          <Link
            href="/signup"
            className="font-bold text-gold underline-offset-4 hover:underline"
          >
            Create a host account
          </Link>
        </>
      }
    >
      <AuthForm mode="login" />
    </AuthShell>
  );
}
