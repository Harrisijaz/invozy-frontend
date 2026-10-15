import { customerApi } from "@/src/lib/customer/api";
import type { TeamPermissionsMeResponse } from "@/src/types/customer";

export const permissionsService = {
  async me() {
    const response = await customerApi.get<TeamPermissionsMeResponse>("/team/permissions/me");
    return response.data;
  },
};
