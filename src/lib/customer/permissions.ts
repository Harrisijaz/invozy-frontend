import type { PermissionKey, TeamPermissionsMeResponse } from "@/src/types/customer";

export const OWNER_ROLE = "OWNER";
export const MEMBER_ROLE = "MEMBER";

export const FIRST_PERMISSION_PAGES: Array<{ href: string; permissions: PermissionKey[] }> = [
  { href: "/app/invoices", permissions: ["invoices.view", "invoices.manage"] },
  { href: "/app/quotations", permissions: ["quotations.view", "quotations.manage"] },
  { href: "/app/expenses", permissions: ["expenses.view", "expenses.manage"] },
  { href: "/app/income", permissions: ["income_dashboard.view"] },
  { href: "/app/settings", permissions: ["settings.manage"] },
];

export function isOwnerPermissionState(state: TeamPermissionsMeResponse | null | undefined) {
  return state?.workspaceRole === OWNER_ROLE;
}

export function hasPermission(state: TeamPermissionsMeResponse | null | undefined, permission: PermissionKey) {
  if (isOwnerPermissionState(state)) return true;
  return Boolean(state?.permissions.includes(permission));
}

export function hasAnyPermission(state: TeamPermissionsMeResponse | null | undefined, permissions: PermissionKey[]) {
  if (isOwnerPermissionState(state)) return true;
  return permissions.some((permission) => state?.permissions.includes(permission));
}

export function getFirstAllowedPage(state: TeamPermissionsMeResponse | null | undefined) {
  if (isOwnerPermissionState(state)) return "/app/dashboard";
  return FIRST_PERMISSION_PAGES.find((item) => hasAnyPermission(state, item.permissions))?.href ?? "/app/unauthorized";
}

export function canAccessCustomerPath(pathname: string, state: TeamPermissionsMeResponse | null | undefined) {
  if (!pathname.startsWith("/app") || pathname === "/app/unauthorized") return true;
  if (isOwnerPermissionState(state)) return true;

  if (pathname === "/app" || pathname === "/app/dashboard") return false;
  if (pathname.startsWith("/app/team") || pathname.startsWith("/app/subscription")) return false;
  if (pathname.startsWith("/app/settings")) return hasPermission(state, "settings.manage");
  if (pathname.startsWith("/app/income") || pathname.startsWith("/app/financial-reports")) return hasPermission(state, "income_dashboard.view");
  if (pathname.startsWith("/app/expenses")) return hasAnyPermission(state, ["expenses.view", "expenses.manage"]);
  if (pathname === "/app/invoices/new") return hasPermission(state, "invoices.manage");
  if (pathname.startsWith("/app/invoices/") && pathname.endsWith("/edit")) return hasPermission(state, "invoices.manage");
  if (pathname.startsWith("/app/invoices")) return hasAnyPermission(state, ["invoices.view", "invoices.manage"]);
  if (pathname === "/app/quotations/new") return hasPermission(state, "quotations.manage");
  if (pathname.startsWith("/app/quotations/") && pathname.endsWith("/edit")) return hasPermission(state, "quotations.manage");
  if (pathname.startsWith("/app/quotations")) return hasAnyPermission(state, ["quotations.view", "quotations.manage"]);

  return false;
}
