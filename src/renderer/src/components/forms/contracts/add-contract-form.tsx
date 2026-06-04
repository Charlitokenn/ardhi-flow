"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import z from "zod";
import { MultiStepForm, type FormSelectOption, type FormStep } from "@/components/reusable components/reusable-multistep-form";
import { useToast } from "@/components/reusable components/toast-context";
import { useRouter } from "next/navigation";
import { CreateContract, GetSellablePlots } from "@/lib/actions/tenants/contracts.actions";
import type { Plot } from "@/database/tenant-schema";
import { SheetClose } from "@/components/ui/sheet";
import { useRef } from "react";
import { GetContactsForContracts } from "@/lib/actions/tenants/contacts.actions";

const DateOnlyString = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD");

const NumericLike = z.union([z.string(), z.number()]).transform((v) => {
  const s = String(v).trim();
  if (!s) return null;
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
});

const PurchasePlanSchema = z.enum(["FLAT_RATE", "DOWNPAYMENT"]);

const partiesAndPlotSchema = z.object({
  plotId: z.string().uuid({ message: "Select a plot" }),
  clientContactId: z.string().uuid({ message: "Select a client" }),
});

const contractTermsSchema = z
  .object({
    startDate: z.date({ required_error: "Start date is required" }),
    termMonths: z.coerce.number().int().min(1).max(24),
    totalContractValue: z.coerce.number().positive("Total value must be > 0"),
    purchasePlan: PurchasePlanSchema,
    downpaymentPercent: z.coerce.number().optional(),
    downpaymentAmount: z.coerce.number().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.purchasePlan === "FLAT_RATE") {
      return;
    }
    const hasAmount = val.downpaymentAmount != null && val.downpaymentAmount > 0;
    const hasPercent = val.downpaymentPercent != null && val.downpaymentPercent > 0;
    if (!hasAmount && !hasPercent) {
      ctx.addIssue({
        code: "custom",
        path: ["downpaymentAmount"],
        message: "Provide downpaymentAmount or downpaymentPercent",
      });
    }
  });

const riskSchema = z.object({
  cancellationFeePercent: z.coerce
    .number()
    .min(0)
    .max(100, "Cancellation fee percent must be between 0 and 100"),
  graceDays: z.coerce.number().int().min(0).max(60).optional(),
  delinquentDaysThreshold: z.coerce.number().int().min(0).max(365).optional(),
});

const stepsBase: FormStep[] = [
  {
    id: "parties",
    title: "Parties & Plot",
    description: "Choose the client and plot for this contract",
    schema: partiesAndPlotSchema,
    fields: [
      {
        name: "clientContactId",
        label: "Client",
        type: "select",
        placeholder: "Select client",
        options: [],
      },
      {
        name: "plotId",
        label: "Plot",
        type: "select",
        placeholder: "Select plot",
        options: [],
      },
    ],
    columns: 2,
  },
  {
    id: "terms",
    title: "Contract Terms",
    description: "Configure value, term and plan",
    schema: contractTermsSchema,
    fields: [
      {
        name: "startDate",
        label: "Contract Start Date",
        type: "date",
        placeholder: "YYYY-MM-DD",
      },
      {
        name: "termMonths",
        label: "Term (months)",
        type: "number",
        placeholder: "e.g. 12",
      },
      {
        name: "totalContractValue",
        label: "Total Contract Value",
        type: "number",
        placeholder: "e.g. 10000000",
      },
      {
        name: "purchasePlan",
        label: "Purchase Plan",
        type: "select",
        placeholder: "Select plan",
        options: [
          { label: "Flat Rate", value: "FLAT_RATE" },
          { label: "Downpayment", value: "DOWNPAYMENT" },
        ],
      },
      {
        name: "downpaymentPercent",
        label: "Downpayment %",
        type: "number",
        placeholder: "Optional e.g. 20",
      },
      {
        name: "downpaymentAmount",
        label: "Downpayment Amount",
        type: "number",
        placeholder: "Optional e.g. 2000000",
      },
    ],
    columns: 3,
  },
  {
    id: "risk",
    title: "Risk & Delinquency",
    description: "Configure cancellation and delinquency rules",
    schema: riskSchema,
    fields: [
      {
        name: "cancellationFeePercent",
        label: "Cancellation Fee (%)",
        type: "number",
        placeholder: "e.g. 10",
      },
      {
        name: "graceDays",
        label: "Grace Days",
        type: "number",
        placeholder: "e.g. 5",
      },
      {
        name: "delinquentDaysThreshold",
        label: "Delinquent After (days)",
        type: "number",
        placeholder: "e.g. 30",
      },
    ],
    columns: 3,
  },
];

function toDateOnly(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function AddContractForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [, startTransition] = useTransition();

  const [plots, setPlots] = useState<Plot[]>([]);
  const [contacts, setContacts] = useState<{ id: string; fullName: string }[]>([]);

  useEffect(() => {
    startTransition(async () => {
      const [plotsRes, contactsRes] = await Promise.all([
        GetSellablePlots(),
        GetContactsForContracts(),
      ]);

      if (plotsRes.success) {
        setPlots(plotsRes.data ?? []);
      }
      if (contactsRes.success) {
        setContacts(contactsRes.data ?? []);
      }
    });
  }, []);

  const stepsWithOptions = useMemo<FormStep[]>(() => {
    const clientOptions: FormSelectOption[] = contacts.map((c) => ({
      label: c.fullName,
      value: c.id,
    }));

    const plotOptions: FormSelectOption[] = plots.map((p) => ({
      label: `Plot ${p.plotNumber} (${p.projectName ?? ""})`,
      value: p.id,
    }));

    return stepsBase.map((step) => {
      if (step.id !== "parties") return step;
      return {
        ...step,
        fields: step.fields.map((f) => {
          if (f.type !== "select") return f;
          if (f.name === "clientContactId") {
            return { ...f, options: clientOptions };
          }
          if (f.name === "plotId") {
            return { ...f, options: plotOptions };
          }
          return f;
        }),
      };
    });
  }, [contacts, plots]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSubmit = async (data: any) => {
    const payload = {
      plotId: data.plotId as string,
      clientContactId: data.clientContactId as string,
      startDate: data.startDate instanceof Date ? toDateOnly(data.startDate) : String(data.startDate),
      termMonths: Number(data.termMonths),
      totalContractValue: Number(data.totalContractValue),
      purchasePlan: data.purchasePlan,
      downpaymentPercent:
        data.purchasePlan === "DOWNPAYMENT" && data.downpaymentPercent
          ? Number(data.downpaymentPercent)
          : null,
      downpaymentAmount:
        data.purchasePlan === "DOWNPAYMENT" && data.downpaymentAmount
          ? Number(data.downpaymentAmount)
          : null,
      cancellationFeePercent: Number(data.cancellationFeePercent),
      graceDays: data.graceDays != null ? Number(data.graceDays) : undefined,
      delinquentDaysThreshold:
        data.delinquentDaysThreshold != null ? Number(data.delinquentDaysThreshold) : undefined,
    } as const;

    const res = await CreateContract(payload as any);
    if (!res.success) {
      showToast({
        title: "Failed to create contract",
        description: res.error,
        variant: "error",
        showAction: false,
      });
      throw new Error(res.error);
    }

    router.refresh();
  };

  return (
    <>
      <SheetClose render={<button ref={closeRef} className="hidden" />} />
      <MultiStepForm
        steps={stepsWithOptions}
        onSubmit={handleSubmit}
        stepperOrientation="vertical"
        allowNavigateBack
        showStepLabels
        submitButtonText="Save Contract"
        submittingButtonText="Saving..."
        onComplete={() => {
          showToast({
            title: "Contract created",
            description: "The contract has been created successfully.",
            variant: "success",
            showAction: false,
          });
          closeRef.current?.click();
        }}
      />
    </>
  );
}
