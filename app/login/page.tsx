import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Login",
  description: "Log in to your InvoRights customer workspace.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function LoginPage() {
  return <AuthCard mode="login" title="Welcome back" description="Sign in to your InvoRights account."><Suspense><LoginForm /></Suspense></AuthCard>;
}
