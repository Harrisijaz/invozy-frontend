import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { teamService } from "@/src/services/customer/team.service";
import type { AcceptTeamInviteRequest, PermissionKey, TeamInviteRequest } from "@/src/types/customer";

export function usePendingTeamInvites(enabled = true) {
  return useQuery({
    queryKey: ["customer", "team", "invites", "pending"],
    queryFn: teamService.pendingInvites,
    enabled,
  });
}

export function useAcceptedTeamInvites(enabled = true) {
  return useQuery({
    queryKey: ["customer", "team", "invites", "accepted"],
    queryFn: teamService.acceptedInvites,
    enabled,
  });
}

export function useTeamInvitePreview(token: string) {
  return useQuery({
    queryKey: ["customer", "team", "invite-preview", token],
    queryFn: () => teamService.previewInvite(token),
    retry: false,
    enabled: Boolean(token),
  });
}

export function useTeamInvites(enabled = true) {
  return useQuery({
    queryKey: ["customer", "team", "invites", "pending"],
    queryFn: teamService.pendingInvites,
    enabled,
  });
}

export function useTeamMembers(enabled = true) {
  return useQuery({
    queryKey: ["customer", "team", "members"],
    queryFn: teamService.members,
    enabled,
  });
}

export function useCreateTeamInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TeamInviteRequest) => teamService.createInvite(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer", "team", "invites", "pending"] });
    },
  });
}

export function useCancelTeamInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: number) => teamService.cancelInvite(inviteId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer", "team", "invites", "pending"] });
    },
  });
}

export function useAcceptTeamInvite(token: string) {
  return useMutation({
    mutationFn: (payload: AcceptTeamInviteRequest) => teamService.acceptInvite(token, payload),
  });
}

export function useUpdateMemberPermissions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { memberId: string; permissions: PermissionKey[] }) => teamService.updateMemberPermissions(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer", "team", "members"] });
    },
  });
}

export function useRemoveTeamMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => teamService.removeMember(memberId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["customer", "team", "members"] });
    },
  });
}
