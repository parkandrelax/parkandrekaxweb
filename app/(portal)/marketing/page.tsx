"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Badge,
  Button,
  Card,
  CardTitle,
  ChipSelect,
  DataTable,
  EmptyState,
  ErrorState,
  FieldLabel,
  FormInput,
  Icon,
  LoadingState,
  Overlay,
  PageHead,
  PillTabs,
  SegControl,
  Switch,
  TextArea,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import {
  useBannerAction,
  useBanners,
  useCampaigns,
  useCreateCampaign,
  useDeleteCampaign,
  useEmailTemplates,
  useSaveBanner,
} from "@/lib/query/hooks";
import type {
  Banner,
  BadgeKind,
  CampaignStatus,
  PushCampaign,
} from "@/lib/data/types";

const TABS = [
  { key: "promo", label: "Promo codes" },
  { key: "push", label: "Push campaigns" },
  { key: "email", label: "Email campaigns" },
  { key: "banners", label: "In-app banners" },
];

const AUDIENCES = [
  "All drivers",
  "All hosts",
  "Drivers · London",
  "Drivers · Manchester",
  "Inactive 30d",
];

const STATUS_KIND: Record<CampaignStatus, BadgeKind> = {
  Draft: "gray",
  Scheduled: "amber",
  Sent: "green",
};

const BODY_MAX = 178;
const POSTMARK_URL = "https://account.postmarkapp.com/servers";

export default function MarketingPage() {
  const [tab, setTab] = useState("push");

  return (
    <div>
      <PageHead title="Marketing" sub="Campaigns, emails and in-app banners" />
      <PillTabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === "promo" ? <PromoTab /> : null}
      {tab === "push" ? <PushTab /> : null}
      {tab === "email" ? <EmailTab /> : null}
      {tab === "banners" ? <BannersTab /> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ Promo */

function PromoTab() {
  const router = useRouter();
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-4 p-5">
        <div className="flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-badge-blue-bg">
          <Icon name="tag" size={20} className="text-badge-blue-fg" />
        </div>
        <div className="min-w-[200px] flex-1">
          <div className="text-[15px] font-extrabold text-ink">Promo codes</div>
          <div className="mt-1 text-[13px] text-sub">
            Create, pause and track discount codes for drivers. Promo codes have
            their own dedicated screen.
          </div>
        </div>
        <Button
          label="Manage promo codes"
          kind="primary"
          icon={<Icon name="external" size={15} className="text-white" />}
          onClick={() => router.push("/promo-codes")}
        />
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------- Push */

function PushTab() {
  const toast = useToast();
  const campaigns = useCampaigns();
  const deleteCampaign = useDeleteCampaign();
  const [creating, setCreating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<PushCampaign | null>(null);

  return (
    <>
      <Card>
        <CardTitle
          title="Push campaigns"
          right={
            <Button
              label="New campaign"
              kind="primary"
              sm
              icon={<Icon name="plus" size={14} className="text-white" />}
              onClick={() => setCreating(true)}
            />
          }
        />
        {campaigns.isPending ? (
          <LoadingState />
        ) : campaigns.isError ? (
          <ErrorState onRetry={() => campaigns.refetch()} />
        ) : (
          <DataTable
            emptyLabel="No push campaigns yet"
            columns={[
              { label: "Campaign", flex: 2.4 },
              { label: "Audience", flex: 1.3 },
              { label: "Status" },
              { label: "Send time", flex: 1.2 },
              { label: "Reach", right: true },
              { label: "", flex: 0.8, right: true },
            ]}
            rows={campaigns.data.map((c) => [
              <div key="title" className="min-w-0 pr-3">
                <div className="truncate font-bold text-ink">{c.title}</div>
                <div className="truncate text-[12.5px] text-sub">{c.body}</div>
              </div>,
              <span key="aud" className="text-sub">
                {c.audience}
              </span>,
              <Badge
                key="status"
                label={c.status}
                kind={STATUS_KIND[c.status]}
              />,
              <span key="send" className="text-sub">
                {c.sendAt || "—"}
              </span>,
              <span key="reach">
                {c.reach != null ? c.reach.toLocaleString("en-GB") : "—"}
              </span>,
              c.status === "Scheduled" ? (
                <Button
                  key="del"
                  label="Delete"
                  kind="red"
                  sm
                  onClick={() => setConfirmDelete(c)}
                />
              ) : (
                <span key="del" />
              ),
            ])}
          />
        )}
      </Card>

      {creating ? <CampaignModal onClose={() => setCreating(false)} /> : null}

      {confirmDelete ? (
        <Overlay
          kind="modal"
          title="Delete campaign?"
          sub={confirmDelete.title}
          onClose={() => setConfirmDelete(null)}
          footer={
            <div className="flex gap-2.5">
              <Button label="Cancel" onClick={() => setConfirmDelete(null)} />
              <Button
                label="Delete campaign"
                kind="redSolid"
                disabled={deleteCampaign.isPending}
                onClick={() =>
                  deleteCampaign.mutate(confirmDelete.id, {
                    onSuccess: () => {
                      setConfirmDelete(null);
                      toast("Campaign deleted");
                    },
                  })
                }
              />
            </div>
          }
        >
          <div className="text-[13.5px] text-sub">
            This scheduled push will not be sent to{" "}
            <b className="text-ink">{confirmDelete.audience}</b>.
          </div>
        </Overlay>
      ) : null}
    </>
  );
}

function CampaignModal({ onClose }: { onClose: () => void }) {
  const toast = useToast();
  const createCampaign = useCreateCampaign();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [deepLink, setDeepLink] = useState("parkandrelax://");
  const [audience, setAudience] = useState("All drivers");
  const [when, setWhen] = useState("Send now");
  const [sendAt, setSendAt] = useState("");
  const [touched, setTouched] = useState(false);

  const scheduling = when === "Schedule";
  const titleErr = touched && !title.trim();
  const bodyErr = touched && !body.trim();
  const sendAtErr = touched && scheduling && !sendAt;

  const submit = () => {
    setTouched(true);
    if (!title.trim() || !body.trim() || (scheduling && !sendAt)) return;
    createCampaign.mutate(
      {
        title: title.trim(),
        body: body.trim(),
        deepLink: deepLink.trim(),
        audience,
        sendAt: scheduling ? sendAt : undefined,
      },
      {
        onSuccess: () => {
          onClose();
          toast(scheduling ? "Campaign scheduled" : "Campaign sent");
        },
      },
    );
  };

  return (
    <Overlay
      kind="modal"
      title="New push campaign"
      sub="Push notification to app users"
      onClose={onClose}
      footer={
        <div className="flex gap-2.5">
          <Button label="Cancel" onClick={onClose} />
          <Button
            label={scheduling ? "Schedule campaign" : "Send now"}
            kind="primary"
            icon={<Icon name="send" size={14} className="text-white" />}
            disabled={createCampaign.isPending}
            onClick={submit}
          />
        </div>
      }
    >
      {/* Live preview */}
      <div className="mb-4 rounded-2xl bg-navy p-3">
        <div className="flex gap-2.5 rounded-xl bg-card p-3 shadow-soft">
          <div className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-grad">
            <Icon name="car" size={18} className="text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="truncate text-[13px] font-extrabold text-ink">
                {title.trim() || "Notification title"}
              </div>
              <div className="flex-none text-[11px] text-faint">now</div>
            </div>
            <div className="mt-0.5 line-clamp-3 text-[12.5px] leading-snug text-sub">
              {body.trim() || "Your message will appear here."}
            </div>
          </div>
        </div>
      </div>

      <FormInput
        label="Title"
        placeholder="e.g. Weekend parking deals"
        value={title}
        maxLength={60}
        onChange={(e) => setTitle(e.target.value)}
        className={titleErr ? "border-red" : ""}
      />
      {titleErr ? (
        <div className="-mt-2.5 mb-3 text-[12px] font-semibold text-red">
          Title is required
        </div>
      ) : null}

      <TextArea
        label="Body"
        rows={3}
        maxLength={BODY_MAX}
        placeholder="What do you want to tell users?"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        className={bodyErr ? "border-red" : ""}
      />
      <div className="-mt-2.5 mb-3 flex justify-between text-[12px] font-semibold">
        <span className="text-red">{bodyErr ? "Body is required" : ""}</span>
        <span className={body.length >= BODY_MAX ? "text-amber" : "text-faint"}>
          {body.length}/{BODY_MAX}
        </span>
      </div>

      <FormInput
        label="Deep link"
        value={deepLink}
        onChange={(e) => setDeepLink(e.target.value)}
        className="font-mono"
      />

      <div className="mb-3.5">
        <FieldLabel>Audience</FieldLabel>
        <ChipSelect
          options={AUDIENCES}
          value={audience}
          onChange={setAudience}
        />
      </div>

      <div className="mb-3.5">
        <FieldLabel>Delivery</FieldLabel>
        <SegControl
          options={["Send now", "Schedule"]}
          value={when}
          onChange={setWhen}
        />
      </div>

      {scheduling ? (
        <>
          <FormInput
            label="Send at"
            type="datetime-local"
            value={sendAt}
            onChange={(e) => setSendAt(e.target.value)}
            className={sendAtErr ? "border-red" : ""}
          />
          {sendAtErr ? (
            <div className="-mt-2.5 mb-3 text-[12px] font-semibold text-red">
              Pick a send time
            </div>
          ) : null}
        </>
      ) : null}
    </Overlay>
  );
}

/* ------------------------------------------------------------------ Email */

function EmailTab() {
  const templates = useEmailTemplates();
  return (
    <Card>
      <CardTitle
        title="Email templates"
        right={
          <a
            href={POSTMARK_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[13px] font-bold text-blue"
          >
            Postmark
            <Icon name="external" size={14} className="text-blue" />
          </a>
        }
      />
      <div className="flex items-start gap-2.5 border-b border-line2 bg-bg px-5 py-3.5 text-[13px] text-sub">
        <Icon name="mail" size={16} className="mt-0.5 flex-none text-sub" />
        <span>
          Transactional and campaign emails are sent through Postmark templates.
          Edit copy and layout in Postmark — the apps fill in the variables
          listed below.
        </span>
      </div>
      {templates.isPending ? (
        <LoadingState />
      ) : templates.isError ? (
        <ErrorState onRetry={() => templates.refetch()} />
      ) : (
        <DataTable
          emptyLabel="No email templates"
          columns={[
            { label: "Template", flex: 1.4 },
            { label: "Alias", flex: 1.2 },
            { label: "Variables", flex: 2.2 },
            { label: "Last sent" },
            { label: "", flex: 1.1, right: true },
          ]}
          rows={templates.data.map((t) => [
            <b key="name">{t.name}</b>,
            <code key="alias" className="font-mono text-[12.5px] text-sub">
              {t.postmarkAlias}
            </code>,
            <div key="vars" className="flex flex-wrap gap-1.5 py-0.5 pr-2">
              {t.variables.map((v) => (
                <code
                  key={v}
                  className="rounded-md border border-line bg-bg px-1.5 py-0.5 font-mono text-[11.5px] text-sub"
                >
                  {`{{${v}}}`}
                </code>
              ))}
            </div>,
            <span key="last" className="text-sub">
              {t.lastSent}
            </span>,
            <a
              key="open"
              href={POSTMARK_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-card px-[13px] py-[7px] text-[12.5px] font-bold text-ink hover:brightness-95"
            >
              Open in Postmark
              <Icon name="external" size={13} className="text-sub" />
            </a>,
          ])}
        />
      )}
    </Card>
  );
}

/* ---------------------------------------------------------------- Banners */

function BannersTab() {
  const toast = useToast();
  const banners = useBanners();
  const toggle = useBannerAction("toggleBanner");
  const remove = useBannerAction("deleteBanner");
  const [editing, setEditing] = useState<{ banner: Banner | null } | null>(
    null,
  );
  const [deleting, setDeleting] = useState<Banner | null>(null);

  const active = banners.data?.find((b) => b.active);

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="text-[13px] text-sub">
          Banners appear in the carousel at the top of the driver home screen.
        </div>
        <Button
          label="New banner"
          kind="primary"
          icon={<Icon name="plus" size={15} className="text-white" />}
          onClick={() => setEditing({ banner: null })}
        />
      </div>

      {banners.isPending ? (
        <Card>
          <LoadingState />
        </Card>
      ) : banners.isError ? (
        <Card>
          <ErrorState onRetry={() => banners.refetch()} />
        </Card>
      ) : banners.data.length === 0 ? (
        <Card>
          <EmptyState
            title="No banners yet"
            hint="Create one to promote offers in the app."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_280px]">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {banners.data.map((b) => (
              <Card key={b.id}>
                <BannerImage src={b.img} alt={b.title} className="h-36" />
                <div className="p-4">
                  <div className="mb-1 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-[14.5px] font-extrabold text-ink">
                        {b.title}
                      </div>
                      <div className="truncate text-[12.5px] text-sub">
                        {b.subtitle}
                      </div>
                    </div>
                    <Badge
                      label={b.active ? "Active" : "Hidden"}
                      kind={b.active ? "green" : "gray"}
                    />
                  </div>
                  <div className="mb-3 truncate font-mono text-[12px] text-faint">
                    {b.link}
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      on={b.active}
                      label={`Show ${b.title}`}
                      disabled={toggle.isPending}
                      onToggle={() =>
                        toggle.mutate(b.id, {
                          onSuccess: () =>
                            toast(b.active ? "Banner hidden" : "Banner shown"),
                        })
                      }
                    />
                    <div className="flex-1" />
                    <Button
                      label="Edit"
                      sm
                      icon={
                        <Icon name="pencil" size={13} className="text-sub" />
                      }
                      onClick={() => setEditing({ banner: b })}
                    />
                    <Button
                      label="Delete"
                      sm
                      kind="red"
                      onClick={() => setDeleting(b)}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <div>
            <div className="mb-2.5 text-[12px] font-bold uppercase tracking-[.6px] text-faint">
              App preview
            </div>
            <div className="mx-auto w-full max-w-[260px] rounded-[32px] bg-navy p-2.5 shadow-soft">
              <div className="overflow-hidden rounded-[24px] bg-bg">
                <div className="flex items-center justify-between px-4 pb-2 pt-3">
                  <div className="text-[13px] font-extrabold text-ink">
                    Park &amp; Relax
                  </div>
                  <Icon name="bell" size={15} className="text-sub" />
                </div>
                <div className="px-3">
                  <div className="mb-3 flex items-center gap-2 rounded-xl border border-line bg-card px-3 py-2 text-[11.5px] text-faint">
                    <Icon name="search" size={13} className="text-faint" />
                    Where are you going?
                  </div>
                  {active ? (
                    <div className="relative mb-3 overflow-hidden rounded-xl">
                      <BannerImage
                        src={active.img}
                        alt={active.title}
                        className="h-28"
                      />
                      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 to-transparent p-3">
                        <div className="text-[13px] font-extrabold text-white">
                          {active.title}
                        </div>
                        <div className="text-[11px] text-white/85">
                          {active.subtitle}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mb-3 rounded-xl border border-dashed border-line px-3 py-6 text-center text-[11.5px] text-faint">
                      No active banner
                    </div>
                  )}
                  <div className="mb-2 h-2.5 w-24 rounded-full bg-line" />
                  <div className="mb-4 grid grid-cols-2 gap-2">
                    <div className="h-14 rounded-lg bg-card" />
                    <div className="h-14 rounded-lg bg-card" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {editing ? (
        <BannerModal banner={editing.banner} onClose={() => setEditing(null)} />
      ) : null}

      {deleting ? (
        <Overlay
          kind="modal"
          title="Delete banner?"
          sub={deleting.title}
          onClose={() => setDeleting(null)}
          footer={
            <div className="flex gap-2.5">
              <Button label="Cancel" onClick={() => setDeleting(null)} />
              <Button
                label="Delete banner"
                kind="redSolid"
                disabled={remove.isPending}
                onClick={() =>
                  remove.mutate(deleting.id, {
                    onSuccess: () => {
                      setDeleting(null);
                      toast("Banner deleted");
                    },
                  })
                }
              />
            </div>
          }
        >
          <div className="text-[13.5px] text-sub">
            The banner will be removed from the app immediately.
          </div>
        </Overlay>
      ) : null}
    </>
  );
}

function BannerImage({
  src,
  alt,
  className = "",
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={`w-full object-cover ${className}`} />
  ) : (
    <div
      className={`flex w-full items-center justify-center bg-bg ${className}`}
    >
      <Icon name="image" size={22} className="text-faint" />
    </div>
  );
}

function BannerModal({
  banner,
  onClose,
}: {
  banner: Banner | null;
  onClose: () => void;
}) {
  const toast = useToast();
  const saveBanner = useSaveBanner();
  const isNew = !banner;
  const [form, setForm] = useState({
    title: banner?.title ?? "",
    subtitle: banner?.subtitle ?? "",
    img: banner?.img ?? "",
    link: banner?.link ?? "parkandrelax://",
  });
  const [touched, setTouched] = useState(false);
  const set = (key: keyof typeof form) => (v: string) =>
    setForm((f) => ({ ...f, [key]: v }));
  const titleErr = touched && !form.title.trim();

  const submit = () => {
    setTouched(true);
    if (!form.title.trim()) return;
    saveBanner.mutate(
      { id: banner?.id ?? null, input: form },
      {
        onSuccess: () => {
          onClose();
          toast(isNew ? "Banner created" : "Banner updated");
        },
      },
    );
  };

  return (
    <Overlay
      kind="modal"
      title={isNew ? "New banner" : "Edit banner"}
      sub="Shown on the driver home screen"
      onClose={onClose}
      footer={
        <div className="flex gap-2.5">
          <Button label="Cancel" onClick={onClose} />
          <Button
            label={isNew ? "Create banner" : "Save changes"}
            kind="primary"
            disabled={saveBanner.isPending}
            onClick={submit}
          />
        </div>
      }
    >
      <div className="mb-4 overflow-hidden rounded-xl border border-line">
        <BannerImage src={form.img} alt={form.title} className="h-32" />
      </div>
      <FormInput
        label="Title"
        value={form.title}
        placeholder="e.g. 20% off airport parking"
        onChange={(e) => set("title")(e.target.value)}
        className={titleErr ? "border-red" : ""}
      />
      {titleErr ? (
        <div className="-mt-2.5 mb-3 text-[12px] font-semibold text-red">
          Title is required
        </div>
      ) : null}
      <FormInput
        label="Subtitle"
        value={form.subtitle}
        onChange={(e) => set("subtitle")(e.target.value)}
      />
      <FormInput
        label="Image URL"
        value={form.img}
        placeholder="https://…"
        onChange={(e) => set("img")(e.target.value)}
      />
      <FormInput
        label="Deep link"
        value={form.link}
        className="font-mono"
        onChange={(e) => set("link")(e.target.value)}
      />
    </Overlay>
  );
}
