"use client";

import * as React from "react";
import PageHero from "@/components/ui/pageHero";
import type { ContractDetails } from "@/lib/actions/tenants/contracts.actions";
import { GetContractDetails as GetContractDetailsAction } from "@/lib/actions/tenants/contracts.actions";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { cn, currencyNumber, toProperCase } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface ViewContractFormProps {
  contractId: string;
}

export default function ViewContractForm({ contractId }: ViewContractFormProps) {
  const [state, setState] = React.useState<
    | { status: "loading" }
    | { status: "error"; message: string }
    | { status: "success"; data: ContractDetails }
  >({ status: "loading" });

  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await GetContractDetailsAction({ contractId });
      if (cancelled) return;
      if (!res.success) {
        setState({ status: "error", message: res.error });
      } else {
        setState({ status: "success", data: res.data });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [contractId]);

  if (state.status === "loading") {
    return (
      <div className="space-y-4 p-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (state.status === "error") {
    return <div className="p-4 text-sm text-destructive">{state.message}</div>;
  }

  const c = state.data;

  const statusColor =
    c.status === "CANCELLED"
      ? "bg-destructive"
      : c.status === "ACTIVE"
      ? "bg-green-600"
      : "";

  return (
    <div className="space-y-6 p-4">
      <PageHero
        type="hero"
        title={`Contract for Plot ${c.plot?.plotNumber ?? "-"}`}
        subtitle={`Client: ${c.client?.fullName ?? "-"}`}
      />

      <div className="rounded border p-3 space-y-2">
        <div className="flex items-center gap-2">
          <span className="font-medium">Status</span>
          <Badge className={cn("badge w-20 py-0", statusColor)}>
            {toProperCase(c.status)}
          </Badge>
        </div>
        <div className="text-sm text-muted-foreground">
          Contract Date: {c.startDate ? formatDate(c.startDate) : "-"}
        </div>
        <div className="text-sm text-muted-foreground">
          Plan: {c.purchasePlan} • Term: {c.termMonths} months
        </div>
        <div className="text-sm text-muted-foreground">
          Total: {currencyNumber(Number(c.totalContractValue))} • Financed: {" "}
          {currencyNumber(Number(c.financedAmount ?? 0))}
        </div>
      </div>

      <div className="rounded border p-3">
        <div className="font-medium mb-2">Installments</div>
        <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
          {c.installments.length ? (
            c.installments.map((i) => (
              <div key={i.id} className="flex justify-between text-sm">
                <div>
                  #{i.installmentNo} • Due {formatDate(i.dueDate)} • {i.status}
                </div>
                <div>
                  Due {currencyNumber(Number(i.amountDue))} / Paid {" "}
                  {currencyNumber(Number(i.amountPaid ?? 0))}
                </div>
              </div>
            ))
          ) : (
            <div className="text-sm text-muted-foreground">No installments.</div>
          )}
        </div>
      </div>

      <div className="rounded border p-3">
        <div className="font-medium mb-2">Payments</div>
        <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
          {c.payments.length ? (
            c.payments.map((p) => (
              <div key={p.id} className="flex justify-between text-sm">
                <div>
                  {formatDate(p.receivedAt)} • {p.direction}
                </div>
                <div>{currencyNumber(Number(p.amount))}</div>
              </div>
            ))
          ) : (
            <div className="text-sm text-muted-foreground">No payments yet.</div>
          )}
        </div>
      </div>
    </div>
  );
}
