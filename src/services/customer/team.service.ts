import axios from "axios";
import { CUSTOMER_API_BASE_URL, customerApi } from "@/src/lib/customer/api";
import type { AcceptTeamInviteRequest, TeamInvite, TeamInvitePreview, TeamInviteRequest, TeamMember, PermissionKey } from "@/src/types/customer";

function publicTeamInviteUrl(path: string) {
  return CUSTOMER_API_BASE_URL ? `${CUSTOMER_API_BASE_URL}${path}` : path;
}

export const teamService = {
  async pendingInvites() {
    const response = await customerApi.get<TeamInvite[]>("/team/invites", { params: { status: "PENDING" } });
    return response.data;
  },
  async acceptedInvites() {
    const response = await customerApi.get<TeamInvite[]>("/team/invites", { params: { status: "ACCEPTED" } });
    return response.data;
  },
  async createInvite(payload: TeamInviteRequest) {
    const response = await customerApi.post<TeamInvite>("/team/invites", payload);
    return response.data;
  },
  async cancelInvite(inviteId: number) {
    const response = await customerApi.delete<{ message: string }>(`/team/invites/${inviteId}`);
    return response.data;
  },
  async previewInvite(token: string) {
    const path = `/team/invites/${encodeURIComponent(token)}`;
    const response = await axios.get<TeamInvitePreview>(publicTeamInviteUrl(path), {
      headers: { "Content-Type": "application/json" },
    });
    return response.data;
  },
  async acceptInvite(token: string, payload: AcceptTeamInviteRequest) {
    const path = `/team/invites/${encodeURIComponent(token)}/accept`;
    const response = await axios.post<{ message: string }>(publicTeamInviteUrl(path), payload, {
      headers: { "Content-Type": "application/json" },
    });
    return response.data;
  },
  async members() {
    const response = await customerApi.get<TeamMember[]>("/team/members");
    return response.data;
  },
  async updateMemberPermissions(payload: { memberId: string; permissions: PermissionKey[] }) {
    const response = await customerApi.put<TeamMember>(`/team/members/${payload.memberId}/permissions`, { permissions: payload.permissions });
    return response.data;
  },
  async removeMember(memberId: string) {
    const response = await customerApi.delete<{ message: string }>(`/team/members/${memberId}`);
    return response.data;
  },
};
