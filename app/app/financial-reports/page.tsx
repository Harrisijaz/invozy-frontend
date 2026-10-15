"use client";

import { useQuery } from "@tanstack/react-query";
import { FinancialBreakdownChart, FinancialSummaryChart } from "@/components/financial/financial-charts";
import { FeatureGate } from "@/components/shared/feature-gate";
import { PageHeader } from "@/components/shared/page-header";
import { Card } from "@/components/ui/card";
import { useSubscription } from "@/src/hooks/customer/useSubscription";
import { useWorkspacePermissions } from "@/src/hooks/customer/usePermissions";
import { financialService } from "@/src/services/customer/financial.service";
import { formatCurrency, formatDate } from "@/src/lib/customer/formatters";
import { getStoredUserInfo } from "@/lib/auth";
import { centsToAmount } from "@/src/lib/customer/normalize";
import { isOwnerPermissionState } from "@/src/lib/customer/permissions";
import { isActivePaidSubscription } from "@/src/lib/customer/plans";

export default function FinancialReportsPage() {
  const userId = getStoredUserInfo()?.userId ?? "anonymous";
  const permissions = useWorkspacePermissions();
  const isOwner = isOwnerPermissionState(permissions.data);
  const subscription = useSubscription(isOwner);
  const subscriptionActive = !isOwner || (subscription.isSuccess && isActivePaidSubscription(subscription.data.subscription));
  const summary = useQuery({
    queryKey: ["customer", "finance-summary", userId],
    queryFn: () => financialService.summary(),
    enabled: subscriptionActive,
    refetchOnMount: "always",
    refetchOnWindowFocus: "always",
  });

  return (
    <div className="grid gap-4">
      <PageHeader title="Financial Reports" description="Income, expenses, and savings are loaded from GET /finance/summary." />
      {isOwner && subscription.isLoading ? <Card>Checking subscription...</Card> : null}
      {isOwner && !subscription.isLoading && !subscriptionActive ? (
        <FeatureGate allowed={false} title="Financial reports require an active subscription" description="Activate your subscription to view income graphs and financial reporting charts.">
          <FinancialSummaryChart summary={{ fromDate: "", toDate: "", incomeCents: 0, expensesCents: 0, savingsCents: 0 }} />
        </FeatureGate>
      ) : null}
      {summary.isLoading ? <Card>Loading finance summary...</Card> : null}
      {summary.isError ? <Card>Unable to load finance summary from the gateway.</Card> : null}
      {subscriptionActive && summary.data ? (
        <>
          <div className="grid gap-3 md:grid-cols-4">
            <Card className="p-4"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Income</p><p className="mt-2 text-xl font-semibold">{formatCurrency(centsToAmount(summary.data.incomeCents))}</p></Card>
            <Card className="p-4"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Expenses</p><p className="mt-2 text-xl font-semibold">{formatCurrency(centsToAmount(summary.data.expensesCents))}</p></Card>
            <Card className="p-4"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Savings</p><p className="mt-2 text-xl font-semibold">{formatCurrency(centsToAmount(summary.data.savingsCents))}</p></Card>
            <Card className="p-4"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Period</p><p className="mt-2 text-sm font-medium">{formatDate(summary.data.fromDate)} - {formatDate(summary.data.toDate)}</p></Card>
          </div>
          <FinancialSummaryChart summary={summary.data} />
          <FinancialBreakdownChart summary={summary.data} />
        </>
      ) : null}
    </div>
  );
}
