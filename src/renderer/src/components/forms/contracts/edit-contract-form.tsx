"use client";

import { useMemo } from "react";
import z from "zod";
import { MultiStepForm, type FormStep } from "@/components/reusable components/reusable-multistep-form";
import { useToast } from "@/components/reusable components/toast-context";
import { useSheetControl } from "@/components/reusable components/reusable-sheet";
import type { PlotSaleContract } from "@/database/tenant-schema";
import { UpdateContract } from "@/lib/actions/tenants/contracts.actions";
import { useRouter } from "next/navigation";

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
    id: "risk",
    title: "Risk & Delinquency",
    description: "Update cancellation and delinquency settings",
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

type EditContractFormProps = {
  contract: PlotSaleContract;
};

export default function EditContractForm({ contract }: EditContractFormProps) {
  const { showToast } = useToast();
  const sheet = useSheetControl();
  const router = useRouter();

  const initialData = useMemo(
    () => ({
      cancellationFeePercent:
        contract.cancellationFeePercent != null
          ? Number(contract.cancellationFeePercent)
          : 0,
      graceDays:
        contract.graceDays != null ? Number(contract.graceDays) : undefined,
      delinquentDaysThreshold:
        contract.delinquentDaysThreshold != null
          ? Number(contract.delinquentDaysThreshold)
          : undefined,
    }),
    [contract],
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleSubmit = async (data: any) => {
    const payload = {
      contractId: contract.id,
      cancellationFeePercent: Number(data.cancellationFeePercent),
      graceDays: data.graceDays != null ? Number(data.graceDays) : undefined,
      delinquentDaysThreshold:
        data.delinquentDaysThreshold != null
          ? Number(data.delinquentDaysThreshold)
          : undefined,
    } as const;

    const res = await UpdateContract(payload as any);
    if (!res.success) {
      showToast({
        title: "Failed to update contract",
        description: res.error,
        variant: "error",
        showAction: false,
      });
      throw new Error(res.error);
    }

    router.refresh();
  };

  return (
    <MultiStepForm
      steps={stepsBase}
      initialData={initialData}
      onSubmit={handleSubmit}
      submitButtonText="Save changes"
      submittingButtonText="Saving..."
      stepperOrientation="vertical"
      onComplete={() => {
        showToast({
          title: "Contract updated",
          description: "Changes saved successfully.",
          variant: "success",
          showAction: false,
        });
        sheet?.close();
      }}
    />
  );
}
