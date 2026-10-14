"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, KeyRound, Loader2, UserPlus } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useToast } from "@/components/common/toast";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { getCustomerApiErrorCode, getCustomerApiErrorMessage } from "@/src/lib/customer/api";
import { formatDate } from "@/src/lib/customer/formatters";
import { useAcceptTeamInvite, useTeamInvitePreview } from "@/src/hooks/customer/useTeam";

const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .regex(/[A-Z]/, "Add an uppercase letter.")
  .regex(/[a-z]/, "Add a lowercase letter.")
  .regex(/[0-9]/, "Add a number.")
  .regex(/[^A-Za-z0-9]/, "Add a special character.");

const schema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, "Full name is required.")
      .max(100, "Use 100 characters or fewer.")
      .regex(/^[A-Za-z\s'-]+$/, "Use letters, spaces, hyphens, or apostrophes."),
    password,
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

export function AcceptInviteForm({ token }: { token: string }) {
  const router = useRouter();
  const toast = useToast();
  const preview = useTeamInvitePreview(token);
  const acceptInvite = useAcceptTeamInvite(token);
  const [accepted, setAccepted] = useState(false);
  const form = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema), defaultValues: { fullName: "", password: "", confirmPassword: "" } });

  const submit = form.handleSubmit(async (values) => {
    try {
      const response = await acceptInvite.mutateAsync({ fullName: values.fullName, password: values.password });
      setAccepted(true);
      toast(response.message || "Account created, please login.", "success");
      window.setTimeout(() => router.replace("/login"), 1200);
    } catch (error) {
      const code = getCustomerApiErrorCode(error);
      const message =
        code === "INVITE_EXPIRED"
          ? "This invite has expired. Ask the account owner to resend it."
          : code === "INVALID_INVITE"
            ? "This invite is invalid or has already been used."
            : getCustomerApiErrorMessage(error);
      toast(message, code === "TEAM_REQUIRES_PAID_PLAN" ? "warning" : "error");
    }
  });

  if (preview.isLoading) {
    return (
      <div className="grid justify-items-center gap-4 py-4 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">Checking invite...</p>
      </div>
    );
  }

  if (preview.isError || !preview.data || preview.data.status !== "PENDING") {
    const code = getCustomerApiErrorCode(preview.error);
    const message =
      code === "INVITE_EXPIRED"
        ? "This invite has expired. Ask the account owner to resend it."
        : code === "INVALID_INVITE" || preview.data?.status !== "PENDING"
          ? "This invite is invalid or has already been used."
          : getCustomerApiErrorMessage(preview.error, "This invite is invalid or has expired.");
    return (
      <div className="grid justify-items-center gap-4 text-center">
        <div className="grid h-12 w-12 place-items-center rounded-lg bg-error/10 text-error">
          <AlertCircle className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Invite unavailable</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{message}</p>
        </div>
        <Button asChild href="/login" variant="secondary" className="w-full">Back to Login</Button>
      </div>
    );
  }

  if (accepted) {
    return (
      <div className="grid justify-items-center gap-4 text-center">
        <div className="grid h-12 w-12 place-items-center rounded-lg bg-success/10 text-success">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Account created</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Please log in with {preview.data.email}. Redirecting to login.</p>
        </div>
        <Button asChild href="/login" className="w-full">Go to Login</Button>
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <div className="rounded-lg border border-border bg-muted/30 p-5 text-center">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-lg bg-primary/10 text-primary">
          <UserPlus className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Join workspace</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Create your member login for <span className="font-medium text-foreground">{preview.data.email}</span>.</p>
        <p className="mt-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Expires {formatDate(preview.data.expiresAt)}</p>
      </div>
      <form className="grid gap-4" onSubmit={submit}>
        <Field label="Full Name" error={form.formState.errors.fullName?.message}><Input autoComplete="name" {...form.register("fullName")} /></Field>
        <Field label="Password" error={form.formState.errors.password?.message}><Input type="password" autoComplete="new-password" {...form.register("password")} /></Field>
        <Field label="Confirm Password" error={form.formState.errors.confirmPassword?.message}><Input type="password" autoComplete="new-password" {...form.register("confirmPassword")} /></Field>
        <Button type="submit" className="w-full" isLoading={form.formState.isSubmitting}><KeyRound className="h-4 w-4" />Accept Invite</Button>
        <p className="text-center text-sm text-muted-foreground">Already accepted? <Link href="/login" className="font-medium text-primary">Log in</Link></p>
      </form>
    </div>
  );
}
