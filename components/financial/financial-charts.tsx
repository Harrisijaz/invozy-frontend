"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/src/lib/customer/formatters";
import { centsToAmount } from "@/src/lib/customer/normalize";
import type { FinanceSummary } from "@/src/types/customer";

const summaryColors = {
  income: "var(--success)",
  expenses: "var(--error)",
  savings: "var(--primary)",
};

function summaryChartData(summary: FinanceSummary) {
  return [
    { label: "Income", value: centsToAmount(summary.incomeCents), fill: summaryColors.income },
    { label: "Expenses", value: centsToAmount(summary.expensesCents), fill: summaryColors.expenses },
    { label: "Savings", value: centsToAmount(summary.savingsCents), fill: summaryColors.savings },
  ];
}

function tooltipFormatter(value: unknown) {
  const amount = Array.isArray(value) ? Number(value[0] ?? 0) : Number(value ?? 0);
  return formatCurrency(amount);
}

function compactCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 1,
  }).format(value);
}

function periodLabel(summary: FinanceSummary) {
  if (!summary.fromDate || !summary.toDate) return "Current reporting period";
  return `${formatDate(summary.fromDate)} - ${formatDate(summary.toDate)}`;
}

export function FinancialSummaryChart({ summary, title = "Financial Performance" }: { summary: FinanceSummary; title?: string }) {
  const data = summaryChartData(summary);
  const trendData = [
    { label: "Income", income: data[0].value, expenses: 0, savings: 0 },
    { label: "Expenses", income: data[0].value, expenses: data[1].value, savings: 0 },
    { label: "Savings", income: data[0].value, expenses: data[1].value, savings: data[2].value },
  ];

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.08fr)_minmax(280px,0.92fr)]">
      <Card className="min-w-0 p-4">
        <CardHeader className="mb-3 flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{periodLabel(summary)}</CardDescription>
          </div>
          <div className="rounded-md border border-border bg-muted/50 px-2.5 py-1 text-xs font-medium text-muted-foreground">
            Net {compactCurrency(data[2].value)}
          </div>
        </CardHeader>
        <div className="h-56 min-w-0 md:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -10 }} barCategoryGap="32%">
              <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <YAxis tickLine={false} axisLine={false} tickFormatter={(value) => compactCurrency(Number(value))} width={58} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <Tooltip cursor={{ fill: "var(--muted)" }} formatter={tooltipFormatter} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
              <Bar dataKey="value" maxBarSize={82} radius={[7, 7, 0, 0]}>
                {data.map((entry) => <Cell key={entry.label} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
      <Card className="min-w-0 p-4">
        <CardHeader className="mb-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <CardTitle>Income Health</CardTitle>
              <CardDescription>Income retained after expenses.</CardDescription>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-card-foreground">{compactCurrency(data[2].value)}</p>
              <p className="text-xs text-muted-foreground">retained</p>
            </div>
          </div>
        </CardHeader>
        <div className="h-56 min-w-0 md:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--success)" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="var(--success)" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="savingsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0.03} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
              <YAxis hide />
              <Tooltip formatter={tooltipFormatter} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
              <Area type="monotone" dataKey="income" stroke="var(--success)" fill="url(#incomeFill)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="savings" stroke="var(--primary)" fill="url(#savingsFill)" strokeWidth={2} dot={{ r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

export function FinancialBreakdownChart({ summary }: { summary: FinanceSummary }) {
  const data = summaryChartData(summary);

  return (
    <Card className="min-w-0 p-4">
      <CardHeader className="mb-3">
        <CardTitle>Financial Breakdown</CardTitle>
        <CardDescription>Share of income, expenses, and savings.</CardDescription>
      </CardHeader>
      <div className="grid gap-4 md:grid-cols-[minmax(220px,0.75fr)_minmax(180px,0.25fr)] md:items-center">
        <div className="h-56 min-w-0 md:h-60">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" nameKey="label" innerRadius={54} outerRadius={82} paddingAngle={3}>
                {data.map((entry) => <Cell key={entry.label} fill={entry.fill} />)}
              </Pie>
              <Tooltip formatter={tooltipFormatter} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="grid gap-2">
          {data.map((entry) => (
            <div key={entry.label} className="flex items-center justify-between gap-3 rounded-md border border-border bg-muted/30 px-3 py-2">
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="size-2.5 rounded-full" style={{ backgroundColor: entry.fill }} />
                {entry.label}
              </span>
              <span className="text-sm font-semibold text-card-foreground">{compactCurrency(entry.value)}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
