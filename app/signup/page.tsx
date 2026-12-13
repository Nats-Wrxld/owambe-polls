import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/components/auth-form";
import { AuthShell } from "@/components/auth-shell";

export const metadata: Metadata = { title: "Create a host account" };

export default function SignupPage() {
  return (
    <AuthShell
      title="Start the conversation."
      subtitle="Create a free host account. Guests never need one — they just scan and vote."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-bold text-gold underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </>
      }
    >
      <AuthForm mode="signup" />
    </AuthShell>
  );
}
