import { useQuery } from "@tanstack/react-query";
import { getStoredUserInfo } from "@/lib/auth";
import { invoiceService } from "@/src/services/customer/invoice.service";
import { subscriptionService } from "@/src/services/customer/subscription.service";
import { financialService } from "@/src/services/customer/financial.service";
import { hasAnyPermission, hasPermission, isOwnerPermissionState } from "@/src/lib/customer/permissions";
import { useWorkspacePermissions } from "@/src/hooks/customer/usePermissions";
import { normalizeInvoice, subscriptionToUsage, userInfoToProfile } from "@/src/lib/customer/normalize";

export function useDashboard() {
  const userId = getStoredUserInfo()?.userId ?? "anonymous";
  const permissions = useWorkspacePermissions();

  return useQuery({
    queryKey: ["customer", "dashboard", userId],
    queryFn: async () => {
      const canReadInvoices = hasAnyPermission(permissions.data, ["invoices.view", "invoices.manage"]);
      const canReadFinance = hasPermission(permissions.data, "income_dashboard.view");
      const isOwner = isOwnerPermissionState(permissions.data);
      const [subscription, invoicesPage, summary] = await Promise.all([
        isOwner ? subscriptionService.current().catch(() => null) : Promise.resolve(null),
        canReadInvoices ? invoiceService.list({ page: 0, size: 5 }) : Promise.resolve({ items: [], page: 0, size: 5, totalElements: 0, totalPages: 0 }),
        canReadFinance ? financialService.summary().catch(() => null) : Promise.resolve(null),
      ]);
      const invoices = invoicesPage.items.map(normalizeInvoice);
      return {
        user: userInfoToProfile(getStoredUserInfo(), subscription),
        usage: subscription ? subscriptionToUsage(subscription) : { invoicesUsedLifetime: 0, aiUsedLifetime: 0, expensesUsedThisMonth: 0 },
        subscription,
        invoices,
        quotations: [],
        expenses: [],
        summary,
        incomeExpenseSeries: [],
        invoiceStatusSeries: [],
      };
    },
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
    enabled: Boolean(permissions.data),
    refetchInterval: (query) => query.state.data?.invoices.some((invoice) => invoice.status === "PAYMENT_PROCESSING") ? 10_000 : false,
    refetchIntervalInBackground: false,
  });
}
