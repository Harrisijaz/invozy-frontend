import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import { AcceptInviteForm } from "@/components/team/accept-invite-form";

export const metadata: Metadata = {
  title: "Accept Team Invite",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AcceptTeamInvitePage(props: PageProps<"/team/invites/[token]/accept">) {
  const { token } = await props.params;
  return (
    <AuthCard title="Team invite" description="Finish setting up your member account.">
      <AcceptInviteForm token={token} />
    </AuthCard>
  );
}
