"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  DataTable,
  ErrorState,
  FieldLabel,
  FormInput,
  Icon,
  LoadingState,
  Overlay,
  PageHead,
  Pager,
  SegControl,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import { usePromos, useSavePromo, useTogglePromo } from "@/lib/query/hooks";
import type { Promo } from "@/lib/data/types";

const PAGE_SIZE = 5;

type PromoForm = {
  code: string;
  value: string;
  limit: string;
  expiry: string;
  min: string;
};

export default function PromoCodesPage() {
  const [page, setPage] = useState(0);
  const [modal, setModal] = useState<{ promo: Promo | null } | null>(null);

  const promos = usePromos({ page, pageSize: PAGE_SIZE });
  const togglePromo = useTogglePromo();

  const activeCount = promos.data?.items.filter((p) => p.active).length ?? 0;

  return (
    <div>
      <PageHead
        title="Promo codes"
        sub={`${activeCount} active campaigns`}
        right={
          <Button
            label="Create code"
            kind="primary"
            icon={<Icon name="plus" size={15} className="text-white" />}
            onClick={() => setModal({ promo: null })}
          />
        }
      />

      <Card>
        {promos.isPending ? (
          <LoadingState />
        ) : promos.isError ? (
          <ErrorState onRetry={() => promos.refetch()} />
        ) : (
          <>
            <DataTable
              emptyLabel="No promo codes yet"
              columns={[
                { label: "Code", flex: 1.3 },
                { label: "Type", flex: 1.3 },
                { label: "Value" },
                { label: "Usage", flex: 1.2 },
                { label: "Expires", flex: 1.1 },
                { label: "Status" },
                { label: "", flex: 1.2, right: true },
              ]}
              rows={promos.data.items.map((p) => [
                <b key="code" style={{ letterSpacing: ".5px" }}>
                  {p.code}
                </b>,
                p.type,
                p.value,
                p.usage,
                p.expires,
                <button
                  key="status"
                  type="button"
                  className="cursor-pointer"
                  onClick={() => togglePromo.mutate(p.code)}
                >
                  <Badge
                    label={p.active ? "Active" : "Paused"}
                    kind={p.active ? "green" : "gray"}
                  />
                </button>,
                <div key="actions" className="flex justify-end gap-[7px]">
                  <Button
                    label={p.active ? "Pause" : "Activate"}
                    sm
                    onClick={() => togglePromo.mutate(p.code)}
                  />
                  <Button
                    label="Edit"
                    sm
                    kind="dark"
                    onClick={() => setModal({ promo: p })}
                  />
                </div>,
              ])}
            />
            <Pager
              total={promos.data.total}
              page={page}
              pageSize={PAGE_SIZE}
              onPage={setPage}
            />
          </>
        )}
      </Card>

      {modal ? (
        <PromoModal promo={modal.promo} onClose={() => setModal(null)} />
      ) : null}
    </div>
  );
}

function PromoModal({
  promo,
  onClose,
}: {
  promo: Promo | null;
  onClose: () => void;
}) {
  const toast = useToast();
  const savePromo = useSavePromo();
  const isNew = !promo;

  const [type, setType] = useState(
    isNew ? "% discount" : promo.type === "Fixed" ? "Fixed £" : "% discount",
  );
  const [form, setForm] = useState<PromoForm>(
    promo
      ? {
          code: promo.code,
          value: promo.value,
          limit: (promo.usage.split(" / ")[1] || "").trim(),
          expiry: promo.expires,
          min: "",
        }
      : { code: "", value: "", limit: "", expiry: "", min: "" },
  );

  const set = (key: keyof PromoForm) => (v: string) =>
    setForm((f) => ({ ...f, [key]: v }));

  const submit = () =>
    savePromo.mutate(
      {
        originalCode: isNew ? null : promo.code,
        input: {
          code: form.code,
          value: form.value,
          limit: form.limit,
          expiry: form.expiry,
          min: form.min,
        },
      },
      {
        onSuccess: () => {
          onClose();
          toast(isNew ? "Promo code created" : "Promo code updated");
        },
      },
    );

  return (
    <Overlay
      kind="modal"
      title={isNew ? "Create promo code" : `Edit ${promo.code}`}
      sub={isNew ? "New marketing campaign" : `Used ${promo.usage}`}
      onClose={onClose}
      footer={
        <div className="flex gap-2.5">
          <Button label="Cancel" onClick={onClose} />
          <Button
            label={isNew ? "Create code" : "Save changes"}
            kind="primary"
            onClick={submit}
          />
        </div>
      }
    >
      <FormInput
        label="Code"
        placeholder="e.g. AUTUMN15"
        value={form.code}
        className="tracking-[.5px]"
        onChange={(e) => set("code")(e.target.value)}
      />

      <div className="mb-3.5">
        <FieldLabel>Discount type</FieldLabel>
        <SegControl
          options={["% discount", "Fixed £"]}
          value={type}
          onChange={setType}
        />
      </div>

      <div className="flex gap-2.5">
        <div className="flex-1">
          <FormInput
            label="Value"
            placeholder="15%"
            value={form.value}
            onChange={(e) => set("value")(e.target.value)}
          />
        </div>
        <div className="flex-1">
          <FormInput
            label="Usage limit"
            placeholder="500"
            value={form.limit}
            onChange={(e) => set("limit")(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-2.5">
        <div className="flex-1">
          <FormInput
            label="Expiry date"
            placeholder="31 Dec 2026"
            value={form.expiry}
            onChange={(e) => set("expiry")(e.target.value)}
          />
        </div>
        <div className="flex-1">
          <FormInput
            label="Min booking"
            placeholder="£0.00"
            value={form.min}
            onChange={(e) => set("min")(e.target.value)}
          />
        </div>
      </div>
    </Overlay>
  );
}
