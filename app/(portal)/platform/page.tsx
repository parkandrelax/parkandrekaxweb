"use client";

import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardTitle,
  ErrorState,
  Field,
  FormInput,
  Icon,
  LoadingState,
  Overlay,
  PageHead,
  Switch,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import {
  usePlatformSettings,
  useUpdatePlatformSettings,
} from "@/lib/query/hooks";
import type { PlatformSettings } from "@/lib/data/types";

type Draft = Pick<
  PlatformSettings,
  "feePercent" | "regions" | "pricing" | "flags"
>;

/**
 * Platform-wide configuration (WEB_SPEC §9.11): fee %, operating regions,
 * pricing defaults, feature flags / kill switches, Stripe Connect display.
 * Every save is audit-logged with a before/after diff.
 */
export default function PlatformSettingsPage() {
  const toast = useToast();
  const settings = usePlatformSettings();
  const update = useUpdatePlatformSettings();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [confirmFlag, setConfirmFlag] = useState<string | null>(null);

  useEffect(() => {
    if (settings.data) {
      const { feePercent, regions, pricing, flags } = settings.data;
      setDraft({ feePercent, regions, pricing, flags });
    }
  }, [settings.data]);

  const dirty =
    !!draft &&
    !!settings.data &&
    JSON.stringify(draft) !==
      JSON.stringify({
        feePercent: settings.data.feePercent,
        regions: settings.data.regions,
        pricing: settings.data.pricing,
        flags: settings.data.flags,
      });

  const feeValid = !!draft && draft.feePercent >= 0 && draft.feePercent <= 50;

  const save = () => {
    if (!draft) return;
    update.mutate(draft, {
      onSuccess: () => toast("Platform settings saved · audit-logged"),
    });
  };

  const toggleFlag = (key: string) =>
    setDraft((d) =>
      d
        ? {
            ...d,
            flags: d.flags.map((f) =>
              f.key === key ? { ...f, enabled: !f.enabled } : f,
            ),
          }
        : d,
    );

  return (
    <div className="mx-auto max-w-4xl">
      <PageHead
        title="Platform settings"
        sub="Fees, regions, pricing rules and kill switches · all changes are audit-logged"
        right={
          <div className="flex gap-2.5">
            {dirty ? (
              <Button
                label="Discard"
                onClick={() =>
                  settings.data &&
                  setDraft({
                    feePercent: settings.data.feePercent,
                    regions: settings.data.regions,
                    pricing: settings.data.pricing,
                    flags: settings.data.flags,
                  })
                }
              />
            ) : null}
            <Button
              label={update.isPending ? "Saving…" : "Save changes"}
              kind="primary"
              disabled={!dirty || !feeValid || update.isPending}
              onClick={save}
            />
          </div>
        }
      />

      {settings.isPending || !draft ? (
        settings.isError ? (
          <Card>
            <ErrorState onRetry={() => settings.refetch()} />
          </Card>
        ) : (
          <Card>
            <LoadingState />
          </Card>
        )
      ) : (
        <div className="flex flex-col gap-4">
          {/* Fees */}
          <Card>
            <CardTitle title="Platform fee" />
            <div className="grid grid-cols-1 gap-x-4 p-5 sm:grid-cols-2">
              <div>
                <FormInput
                  label="Commission on each booking (%)"
                  type="number"
                  min={0}
                  max={50}
                  step={0.5}
                  value={draft.feePercent}
                  onChange={(e) =>
                    setDraft({ ...draft, feePercent: Number(e.target.value) })
                  }
                />
                {!feeValid ? (
                  <div className="-mt-2 mb-3 text-[12px] font-semibold text-red">
                    Fee must be between 0% and 50%
                  </div>
                ) : null}
              </div>
              <div className="mb-3.5 rounded-xl bg-bg p-4 text-[12.5px] leading-relaxed text-sub">
                On a <b className="text-ink">£20.00</b> booking the host
                receives{" "}
                <b className="text-ink">
                  £{(20 * (1 - draft.feePercent / 100)).toFixed(2)}
                </b>{" "}
                and the platform keeps{" "}
                <b className="text-ink">
                  £{((20 * draft.feePercent) / 100).toFixed(2)}
                </b>
                . Applies to new bookings only.
              </div>
            </div>
          </Card>

          {/* Regions */}
          <Card>
            <CardTitle
              title="Operating regions"
              right={
                <Badge
                  label={`${draft.regions.filter((r) => r.active).length} live`}
                  kind="green"
                />
              }
            />
            <div className="divide-y divide-line2">
              {draft.regions.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between px-5 py-3.5"
                >
                  <div className="flex items-center gap-3">
                    <Icon name="globe" size={18} className="text-sub" />
                    <div className="text-[14px] font-bold text-ink">
                      {r.city}
                    </div>
                    {r.active ? null : <Badge label="Off" kind="gray" />}
                  </div>
                  <Switch
                    label={`${r.city} active`}
                    on={r.active}
                    onToggle={() =>
                      setDraft({
                        ...draft,
                        regions: draft.regions.map((x) =>
                          x.id === r.id ? { ...x, active: !x.active } : x,
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>
          </Card>

          {/* Pricing rules */}
          <Card>
            <CardTitle title="Pricing rule defaults" />
            <div className="grid grid-cols-1 gap-x-4 p-5 sm:grid-cols-2">
              <FormInput
                label="Minimum hourly price (£)"
                inputMode="decimal"
                value={draft.pricing.minHourly}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    pricing: { ...draft.pricing, minHourly: e.target.value },
                  })
                }
              />
              <FormInput
                label="Maximum hourly price (£)"
                inputMode="decimal"
                value={draft.pricing.maxHourly}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    pricing: { ...draft.pricing, maxHourly: e.target.value },
                  })
                }
              />
              <FormInput
                label="Default daily cap (£)"
                inputMode="decimal"
                value={draft.pricing.defaultDailyCap}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    pricing: {
                      ...draft.pricing,
                      defaultDailyCap: e.target.value,
                    },
                  })
                }
              />
              <FormInput
                label="Free cancellation window (hours)"
                type="number"
                min={0}
                value={draft.pricing.cancellationWindowHours}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    pricing: {
                      ...draft.pricing,
                      cancellationWindowHours: Number(e.target.value),
                    },
                  })
                }
              />
            </div>
          </Card>

          {/* Feature flags */}
          <Card>
            <CardTitle title="Feature flags & kill switches" />
            <div className="divide-y divide-line2">
              {draft.flags.map((f) => (
                <div
                  key={f.key}
                  className="flex items-center justify-between gap-4 px-5 py-4"
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-bold text-ink">
                      {f.label}
                    </div>
                    <div className="mt-0.5 text-[12.5px] text-sub">
                      {f.description}
                    </div>
                  </div>
                  <Switch
                    label={f.label}
                    on={f.enabled}
                    onToggle={() =>
                      // Turning a kill switch OFF needs an explicit confirm.
                      f.enabled && f.key === "new_bookings"
                        ? setConfirmFlag(f.key)
                        : toggleFlag(f.key)
                    }
                  />
                </div>
              ))}
            </div>
          </Card>

          {/* Stripe */}
          {settings.data ? (
            <Card>
              <CardTitle
                title="Stripe Connect"
                right={
                  <Badge
                    label={`${settings.data.stripe.mode} mode`}
                    kind={
                      settings.data.stripe.mode === "Live" ? "green" : "amber"
                    }
                  />
                }
              />
              <div className="grid grid-cols-1 gap-x-4 p-5 sm:grid-cols-2">
                <Field
                  label="Platform account"
                  value={settings.data.stripe.accountId}
                />
                <Field
                  label="Payout schedule"
                  value={settings.data.stripe.payoutSchedule}
                />
                <Field
                  label="Connected host accounts"
                  value={settings.data.stripe.connectedHosts}
                />
                <div className="mb-3.5 flex items-end">
                  <a
                    href="https://dashboard.stripe.com/connect/accounts/overview"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-[13px] font-bold text-blue"
                  >
                    Open Stripe Connect
                    <Icon name="external" size={14} />
                  </a>
                </div>
              </div>
            </Card>
          ) : null}
        </div>
      )}

      {confirmFlag ? (
        <Overlay
          kind="modal"
          title="Stop all new bookings?"
          sub="Kill switch"
          onClose={() => setConfirmFlag(null)}
          footer={
            <div className="flex w-full gap-2.5">
              <Button label="Cancel" onClick={() => setConfirmFlag(null)} />
              <div className="flex-1" />
              <Button
                label="Turn off"
                kind="redSolid"
                onClick={() => {
                  toggleFlag(confirmFlag);
                  setConfirmFlag(null);
                }}
              />
            </div>
          }
        >
          <div className="text-[13.5px] leading-relaxed text-ink">
            Drivers won&apos;t be able to check out anywhere on the platform
            until this is turned back on. Existing bookings are unaffected.
            Remember to <b>Save changes</b> to apply.
          </div>
        </Overlay>
      ) : null}
    </div>
  );
}
