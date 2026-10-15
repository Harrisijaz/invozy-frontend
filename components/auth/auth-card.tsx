import Image from "next/image";
import Link from "next/link";
import { Check, Laptop, Plane, Utensils } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./auth-card.module.css";

type AuthMode = "login" | "signup";

export function AuthCard({ mode = "login", title, description, children }: { mode?: AuthMode; title: string; description: string; children: React.ReactNode }) {
  return (
    <main className={cn(styles.layout, "bg-background text-foreground")}>
      <BrandPanel />
      <section className={cn(styles.formPanel, mode === "signup" && styles.signup)}>
        <div className="w-full max-w-[420px]">
          <div className="mb-7 lg:hidden">
            <MobileLogo />
          </div>
          <div className="text-center lg:text-left">
            <h1 className="text-[26px] font-semibold leading-tight tracking-tight text-foreground sm:text-[28px]">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
          </div>
          <div className={cn(styles.form, "mt-6")}>{children}</div>
          <AuthFooter />
        </div>
      </section>
    </main>
  );
}

function BrandPanel() {
  return (
    <section className={cn(styles.brandPanel, "bg-[#0F172A] text-white")}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_78%,rgba(15,118,110,0.42),transparent_32%),radial-gradient(circle_at_78%_20%,rgba(20,184,166,0.18),transparent_28%)]" />
      <div className="relative z-10">
        <Image src="/brand/invorights-logo-dark.png" alt="InvoRights" width={221} height={48} className="h-8 w-auto object-contain" preload />
      </div>
      <div className={cn(styles.brandCopy, "relative z-10 max-w-lg")}>
        <h2 className="font-semibold tracking-tight">Your business finances, simplified.</h2>
        <p className="mt-3 max-w-sm text-sm leading-6 text-slate-300">Create invoices, track expenses, and stay in control.</p>
      </div>
      <div className={cn(styles.artwork, "relative z-10")}>
        <InvoicePreview />
      </div>
    </section>
  );
}

function InvoicePreview() {
  const rows = [
    ["Website redesign", "1", "$2,500.00"],
    ["Monthly support", "3", "$450.00"],
    ["API integration", "1", "$750.00"],
  ];

  return (
    <div className={styles.preview}>
      <div className={styles.scene}>
        <div className={styles.outline} />
        <div className={styles.invoice}>
          <div className="flex items-start justify-between gap-[1em]">
            <div>
              <h3 className="text-[1.33em] font-semibold">Invoice #INV-0042</h3>
              <p className="mt-[0.2em] text-slate-500">Client workspace</p>
            </div>
            <span className="inline-flex items-center gap-[0.3em] rounded-full bg-[#D1FAE5] px-[1em] py-[0.5em] font-medium text-[#065F46]">
              <Check className="h-[1.2em] w-[1.2em]" /> Paid
            </span>
          </div>
          <div className="mt-[1.6em] grid grid-cols-2 gap-[0.65em] text-slate-600">
            <span>Issue date</span><span className="font-medium text-slate-800">Mar 12, 2024</span>
            <span>Due date</span><span className="font-medium text-slate-800">Apr 12, 2024</span>
          </div>
          <div className="mt-[1.3em] overflow-hidden rounded-[1em] border border-slate-100">
            <div className="grid grid-cols-[1fr_3em_7em] bg-slate-50 px-[1em] py-[0.65em] font-medium text-slate-600">
              <span>Description</span><span>Qty</span><span className="text-right">Amount</span>
            </div>
            {rows.map(([description, qty, amount]) => (
              <div key={description} className="grid grid-cols-[1fr_3em_7em] border-t border-slate-100 px-[1em] py-[0.65em]">
                <span>{description}</span><span>{qty}</span><span className="text-right font-medium">{amount}</span>
              </div>
            ))}
          </div>
          <div className="mt-[1.3em] grid gap-[0.5em]">
            <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>$3,700.00</span></div>
            <div className="flex justify-between text-slate-600"><span>Tax (10%)</span><span>$370.00</span></div>
            <div className="flex justify-between rounded-[0.65em] bg-teal-50 px-[0.75em] py-[0.5em] text-[1.33em] font-semibold"><span>Total</span><span>$4,070.00</span></div>
          </div>
        </div>
        <div className={styles.expenses}>
          <div className="flex items-center justify-between">
            <h3 className="text-[1.33em] font-semibold">Expenses</h3>
            <span className="text-[1.16em] font-medium text-primary">See all</span>
          </div>
          <ExpenseRow icon={Utensils} label="Office supplies" value="$84.20" />
          <ExpenseRow icon={Laptop} label="Software subscription" value="$29.00" />
          <ExpenseRow icon={Plane} label="Travel" value="$320.00" />
        </div>
      </div>
    </div>
  );
}

function ExpenseRow({ icon: Icon, label, value }: { icon: typeof Utensils; label: string; value: string }) {
  return (
    <div className="mt-[1em] flex items-center justify-between gap-[1em]">
      <div className="flex items-center gap-[1em]">
        <span className="grid h-[2.65em] w-[2.65em] shrink-0 place-items-center rounded-[0.65em] bg-teal-50 text-primary">
          <Icon className="h-[1.33em] w-[1.33em]" />
        </span>
        <span>{label}</span>
      </div>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function MobileLogo() {
  return <Image src="/brand/invorights-logo.png" alt="InvoRights" width={221} height={48} className="mx-auto h-9 w-auto object-contain" preload />;
}

function AuthFooter() {
  return (
    <div className={cn(styles.footer, "mt-6 text-center text-xs leading-5 text-muted-foreground")}>
      <div className="mx-auto mb-3 h-px max-w-[300px] bg-border" />
      <Link href="/pricing" className="font-medium transition hover:text-primary">Terms of Service</Link>
      <span className="mx-5">|</span>
      <Link href="/contact" className="font-medium transition hover:text-primary">Privacy Policy</Link>
    </div>
  );
}
