import { Card } from "@/components/ui/card";

export default function UnauthorizedPage() {
  return (
    <Card className="mx-auto max-w-xl">
      <h1 className="text-lg font-semibold">You do not have permission</h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">This workspace section is not available for your team member permissions.</p>
    </Card>
  );
}
