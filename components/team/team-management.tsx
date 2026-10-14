"use client";

import { Check, Clipboard, Crown, MailPlus, RefreshCw, ShieldCheck, Trash2, UserMinus, UsersRound, Zap } from "lucide-react";
import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import { useToast } from "@/components/common/toast";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/shared/states";
import { PageHeader } from "@/components/shared/page-header";
import { PlanBadge, StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/form";
import { getStoredUserInfo } from "@/lib/auth";
import { getCustomerApiErrorCode, getCustomerApiErrorMessage } from "@/src/lib/customer/api";
import { formatDate } from "@/src/lib/customer/formatters";
import { isPaidPlan } from "@/src/lib/customer/plans";
import { subscriptionService } from "@/src/services/customer/subscription.service";
import { useSubscription } from "@/src/hooks/customer/useSubscription";
import { useAcceptedTeamInvites, useCancelTeamInvite, useCreateTeamInvite, usePendingTeamInvites, useRemoveTeamMember, useTeamMembers, useUpdateMemberPermissions } from "@/src/hooks/customer/useTeam";
import { useHydrated } from "@/src/hooks/useHydrated";
import type { PermissionKey, TeamInvite, TeamMember } from "@/src/types/customer";

const permissionGroups: Array<{ title: string; description: string; permissions: Array<{ key: PermissionKey; label: string }> }> = [
  { title: "Invoices", description: "View or manage invoice records, PDFs, payment links, and AI drafts.", permissions: [{ key: "invoices.view", label: "View" }, { key: "invoices.manage", label: "Manage" }] },
  { title: "Quotations", description: "View quotations or create and convert them into invoices.", permissions: [{ key: "quotations.view", label: "View" }, { key: "quotations.manage", label: "Manage" }] },
  { title: "Expenses", description: "View or add workspace expenses.", permissions: [{ key: "expenses.view", label: "View" }, { key: "expenses.manage", label: "Manage" }] },
  { title: "Reporting", description: "Access income dashboard and finance summaries.", permissions: [{ key: "income_dashboard.view", label: "Dashboard" }] },
  { title: "Settings", description: "Manage workspace business settings.", permissions: [{ key: "settings.manage", label: "Manage" }] },
];

const defaultPermissions: PermissionKey[] = ["invoices.view", "quotations.view"];

function togglePermission(current: PermissionKey[], key: PermissionKey) {
  return current.includes(key) ? current.filter((item) => item !== key) : [...current, key];
}

function PermissionSelector({ value, onChange, compact = false }: { value: PermissionKey[]; onChange: (permissions: PermissionKey[]) => void; compact?: boolean }) {
  return (
    <div className={compact ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "grid gap-3 lg:grid-cols-2"}>
      {permissionGroups.map((group) => (
        <div key={group.title} className="rounded-lg border border-border bg-background p-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{group.title}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{group.description}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {group.permissions.map((permission) => {
              const selected = value.includes(permission.key);
              return (
                <label
                  key={permission.key}
                  className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium transition ${selected ? "border-primary/30 bg-primary/10 text-primary" : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                >
                  <input type="checkbox" className="sr-only" checked={selected} onChange={() => onChange(togglePermission(value, permission.key))} />
                  <span className={`grid h-4 w-4 place-items-center rounded border ${selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"}`}>
                    {selected ? <Check className="h-3 w-3" /> : null}
                  </span>
                  {permission.label}
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function permissionLabel(key: PermissionKey) {
  const match = permissionGroups.flatMap((group) => group.permissions.map((permission) => ({ ...permission, group: group.title }))).find((permission) => permission.key === key);
  return match ? `${match.group} ${match.label}` : key;
}

function PermissionPills({ permissions }: { permissions: PermissionKey[] }) {
  if (!permissions.length) return <span className="text-sm text-muted-foreground">Backend defaults apply</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {permissions.map((permission) => <StatusBadge key={permission} value={permissionLabel(permission)} tone="neutral" />)}
    </div>
  );
}

export function TeamManagementPage() {
  const toast = useToast();
  const mounted = useHydrated();
  const subscription = useSubscription();
  const user = getStoredUserInfo();
  const isOwner = user?.workspaceRole === "OWNER";
  const paid = isPaidPlan(subscription.data?.plan);
  const canLoadTeam = Boolean(isOwner && paid);
  const pendingInvites = usePendingTeamInvites(canLoadTeam);
  const acceptedInvites = useAcceptedTeamInvites(canLoadTeam);
  const members = useTeamMembers(canLoadTeam);
  const [upgrading, setUpgrading] = useState(false);
  const [inviteTab, setInviteTab] = useState<"pending" | "accepted">("pending");

  const startCheckout = async () => {
    setUpgrading(true);
    try {
      const checkout = await subscriptionService.upgrade();
      window.location.href = checkout.url;
    } catch (error) {
      toast(getCustomerApiErrorMessage(error, "Unable to start checkout."), "error");
      setUpgrading(false);
    }
  };

  if (!mounted || subscription.isLoading) return <PageSkeleton />;

  if (subscription.isError) {
    return (
      <div className="grid gap-6">
        <PageHeader title="Team Management" description="Invite members and manage workspace permissions." />
        <ErrorState description={getCustomerApiErrorMessage(subscription.error, "Unable to load subscription status.")} onRetry={() => void subscription.refetch()} />
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="grid gap-6">
        <PageHeader title="Team Management" description="Workspace team access is managed by the account owner." />
        <ErrorState title="Owner access required" description="Only the workspace owner can invite members, update permissions, or remove users." />
      </div>
    );
  }

  if (!paid) {
    return (
      <div className="grid gap-6">
        <PageHeader title="Team Management" description="Invite members and control workspace permissions on the Paid plan." actions={<PlanBadge plan={subscription.data?.plan ?? "FREE"} />} />
        <Card className="overflow-hidden p-0">
          <div className="grid gap-6 p-5 lg:grid-cols-[1fr_320px] lg:p-6">
            <div className="min-w-0">
              <div className="grid h-12 w-12 place-items-center rounded-lg bg-primary/10 text-primary">
                <Crown className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-semibold tracking-tight text-foreground">Team access is available on Paid.</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Upgrade to invite members into your workspace and assign granular access for invoices, quotations, expenses, reporting, and settings.</p>
              <Button className="mt-5 w-full sm:w-auto" onClick={startCheckout} isLoading={upgrading}><Zap className="h-4 w-4" />Upgrade to Paid</Button>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-sm font-semibold text-foreground">Default member access</p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">If no permissions are selected on an invite, new members receive view-only access to invoices and quotations.</p>
              <div className="mt-4">
                <PermissionPills permissions={defaultPermissions} />
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  const loading = pendingInvites.isLoading || acceptedInvites.isLoading || members.isLoading;
  const error = pendingInvites.error ?? acceptedInvites.error ?? members.error;

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Team Management"
        description="Invite team members, review pending access, and adjust permissions for active workspace users."
        actions={<Button variant="secondary" onClick={() => { void pendingInvites.refetch(); void acceptedInvites.refetch(); void members.refetch(); }}><RefreshCw className="h-4 w-4" />Refresh</Button>}
      />
      {error ? <ErrorState description={getCustomerApiErrorMessage(error)} onRetry={() => { void pendingInvites.refetch(); void acceptedInvites.refetch(); void members.refetch(); }} /> : null}
      {loading ? <PageSkeleton /> : null}
      {!loading ? (
        <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
          <InviteForm />
          <div className="grid gap-6">
            <InvitesPanel activeTab={inviteTab} onTabChange={setInviteTab} pendingInvites={pendingInvites.data ?? []} acceptedInvites={acceptedInvites.data ?? []} />
            <ActiveMembers members={members.data ?? []} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function InviteForm() {
  const toast = useToast();
  const createInvite = useCreateTeamInvite();
  const [email, setEmail] = useState("");
  const [permissions, setPermissions] = useState<PermissionKey[]>([]);
  const [latestInviteLink, setLatestInviteLink] = useState("");
  const valid = /\S+@\S+\.\S+/.test(email);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!valid) {
      toast("Enter a valid member email.", "error");
      return;
    }
    try {
      const invite = await createInvite.mutateAsync({ email: email.trim(), permissions });
      setEmail("");
      setPermissions([]);
      setLatestInviteLink(invite.inviteLink ?? "");
      toast("Invite sent.", "success");
    } catch (error) {
      const code = getCustomerApiErrorCode(error);
      toast(code === "TEAM_REQUIRES_PAID_PLAN" ? "Upgrade to invite team members." : getCustomerApiErrorMessage(error), code === "TEAM_REQUIRES_PAID_PLAN" ? "warning" : "error");
    }
  };

  const copyInviteLink = async () => {
    if (!latestInviteLink) return;
    await navigator.clipboard.writeText(latestInviteLink);
    toast("Invite link copied.", "success");
  };

  return (
    <Card className="h-fit p-0">
      <div className="border-b border-border bg-muted/30 p-5">
        <div className="flex items-start gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <MailPlus className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-card-foreground">Send Invite</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">Choose precise permissions. Backend sends the invite email automatically.</p>
          </div>
        </div>
      </div>
      <form className="grid gap-5 p-5" onSubmit={submit}>
        <Field label="Member Email"><Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="member@example.com" /></Field>
        <PermissionSelector value={permissions} onChange={setPermissions} />
        <div className="flex flex-col gap-2 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-muted-foreground">{permissions.length ? `${permissions.length} permission${permissions.length === 1 ? "" : "s"} selected` : "Default view permissions will apply"}</p>
          <Button type="submit" isLoading={createInvite.isPending} className="w-full sm:w-auto"><MailPlus className="h-4 w-4" />Create Invite</Button>
        </div>
      </form>
      {latestInviteLink ? (
        <div className="border-t border-border bg-background p-5">
          <p className="text-sm font-medium text-foreground">Invite link</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_auto]">
            <Input readOnly value={latestInviteLink} className="font-mono text-xs" />
            <Button variant="secondary" onClick={() => void copyInviteLink()}><Clipboard className="h-4 w-4" />Copy</Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}

function InvitesPanel({ activeTab, onTabChange, pendingInvites, acceptedInvites }: { activeTab: "pending" | "accepted"; onTabChange: (tab: "pending" | "accepted") => void; pendingInvites: TeamInvite[]; acceptedInvites: TeamInvite[] }) {
  const invites = activeTab === "pending" ? pendingInvites : acceptedInvites;
  return (
    <Card className="min-w-0 p-0">
      <div className="flex flex-col gap-4 border-b border-border p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-semibold text-card-foreground">Team Invites</h2>
          <p className="mt-1 text-sm text-muted-foreground">Review pending and accepted workspace invitations.</p>
        </div>
        <div className="grid grid-cols-2 rounded-lg border border-border bg-background p-1">
          <button type="button" onClick={() => onTabChange("pending")} className={`min-h-9 rounded-md px-3 text-sm font-medium transition ${activeTab === "pending" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>Pending</button>
          <button type="button" onClick={() => onTabChange("accepted")} className={`min-h-9 rounded-md px-3 text-sm font-medium transition ${activeTab === "accepted" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>Accepted</button>
        </div>
      </div>
      {activeTab === "pending" ? <PendingInvites invites={invites} /> : <AcceptedInvites invites={invites} />}
    </Card>
  );
}

function PendingInvites({ invites }: { invites: TeamInvite[] }) {
  const toast = useToast();
  const cancelInvite = useCancelTeamInvite();
  const copy = async (inviteLink: string | null) => {
    if (!inviteLink) return;
    await navigator.clipboard.writeText(inviteLink);
    toast("Invite link copied.", "success");
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <h2 className="text-base font-semibold text-card-foreground">Pending Invites</h2>
          <p className="mt-1 text-sm text-muted-foreground">Unaccepted invitations expire automatically.</p>
        </div>
        <StatusBadge value={`${invites.length} pending`} tone={invites.length ? "warning" : "neutral"} />
      </div>
      {!invites.length ? <div className="p-5"><EmptyState title="No pending invites" description="New team invitations will appear here until they are accepted or cancelled." /></div> : null}
      {invites.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-5 py-3">Email</th>
                <th className="px-3 py-3">Permissions</th>
                <th className="px-3 py-3">Expires</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {invites.map((invite) => (
                <tr key={invite.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-4 font-medium text-foreground">{invite.email}</td>
                  <td className="px-3 py-4"><PermissionPills permissions={invite.permissions} /></td>
                  <td className="px-3 py-4 text-muted-foreground">{formatDate(invite.expiresAt)}</td>
                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" title="Copy invite link" disabled={!invite.inviteLink} onClick={() => void copy(invite.inviteLink)}><Clipboard className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" title="Cancel invite" isLoading={cancelInvite.isPending && cancelInvite.variables === invite.id} onClick={() => cancelInvite.mutate(invite.id, { onSuccess: () => toast("Invite cancelled.", "success"), onError: (error) => toast(getCustomerApiErrorMessage(error), "error") })}><Trash2 className="h-4 w-4 text-error" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}

function AcceptedInvites({ invites }: { invites: TeamInvite[] }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <h2 className="text-base font-semibold text-card-foreground">Accepted Invites</h2>
          <p className="mt-1 text-sm text-muted-foreground">Accepted invitations remain visible for owner audit and access review.</p>
        </div>
        <StatusBadge value={`${invites.length} accepted`} tone={invites.length ? "success" : "neutral"} />
      </div>
      {!invites.length ? <div className="p-5"><EmptyState title="No accepted invites" description="Accepted team invitations will appear here after members complete password setup." /></div> : null}
      {invites.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-5 py-3">Email</th>
                <th className="px-3 py-3">Permissions</th>
                <th className="px-3 py-3">Created</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {invites.map((invite) => (
                <tr key={invite.id} className="border-b border-border last:border-0">
                  <td className="px-5 py-4 font-medium text-foreground">{invite.email}</td>
                  <td className="px-3 py-4"><PermissionPills permissions={invite.permissions} /></td>
                  <td className="px-3 py-4 text-muted-foreground">{formatDate(invite.createdAt)}</td>
                  <td className="px-5 py-4"><StatusBadge value={invite.status} tone="success" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </>
  );
}

function ActiveMembers({ members }: { members: TeamMember[] }) {
  return (
    <Card className="min-w-0 p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5">
        <div>
          <h2 className="text-base font-semibold text-card-foreground">Active Members</h2>
          <p className="mt-1 text-sm text-muted-foreground">Permission updates take effect on the backend and may require member re-login.</p>
        </div>
        <StatusBadge value={`${members.length} member${members.length === 1 ? "" : "s"}`} tone="primary" />
      </div>
      {!members.length ? <div className="p-5"><EmptyState title="No active members" description="Accepted invites will appear here with their current permissions." /></div> : null}
      {members.length ? <div className="grid gap-4 p-5">{members.map((member) => <MemberAccessCard key={member.userId} member={member} />)}</div> : null}
    </Card>
  );
}

function MemberAccessCard({ member }: { member: TeamMember }) {
  const toast = useToast();
  const updateMember = useUpdateMemberPermissions();
  const removeMember = useRemoveTeamMember();
  const [permissions, setPermissions] = useState<PermissionKey[]>(member.permissions);
  const dirty = useMemo(() => JSON.stringify([...permissions].sort()) !== JSON.stringify([...member.permissions].sort()), [member.permissions, permissions]);

  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <UsersRound className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">{member.name}</p>
              <p className="truncate text-sm text-muted-foreground">{member.email}</p>
            </div>
          </div>
          <p className="mt-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">Joined {formatDate(member.joinedAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled={!dirty} isLoading={updateMember.isPending && updateMember.variables?.memberId === member.userId} onClick={() => updateMember.mutate({ memberId: member.userId, permissions }, { onSuccess: () => toast("Member permissions updated. The member may need to log in again.", "success"), onError: (error) => toast(getCustomerApiErrorMessage(error), "error") })}><ShieldCheck className="h-4 w-4" />Save</Button>
          <Button variant="danger" isLoading={removeMember.isPending && removeMember.variables === member.userId} onClick={() => removeMember.mutate(member.userId, { onSuccess: () => toast("Member removed.", "success"), onError: (error) => toast(getCustomerApiErrorMessage(error), "error") })}><UserMinus className="h-4 w-4" />Remove</Button>
        </div>
      </div>
      <div className="mt-4">
        <PermissionSelector value={permissions} onChange={setPermissions} compact />
      </div>
    </div>
  );
}
