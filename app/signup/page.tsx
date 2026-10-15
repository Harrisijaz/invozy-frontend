import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { SignupForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = {
  title: "Signup",
  description: "Create your InvoRights account.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SignupPage() {
  return <AuthCard mode="signup" title="Create your account" description="Set up your InvoRights workspace."><SignupForm /></AuthCard>;
}
