"use client";

import { useState, type ReactNode } from "react";
import {
  Badge,
  Button,
  Card,
  CardTitle,
  ChipSelect,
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
  TextArea,
} from "@/components/ui";
import { useToast } from "@/components/shell/toast";
import {
  useContentPages,
  useCreateContent,
  useRestoreRevision,
  useSaveContent,
} from "@/lib/query/hooks";
import type {
  ContentKind,
  ContentPage,
  ContentRevision,
} from "@/lib/data/types";

const KINDS: ContentKind[] = ["Legal", "FAQ", "Help article"];
const FILTER_TABS = [
  { key: "All", label: "All" },
  ...KINDS.map((k) => ({ key: k, label: k })),
];

function statusKind(s: "Draft" | "Published") {
  return s === "Published" ? "green" : "amber";
}

export default function ContentScreen() {
  const pages = useContentPages();
  const [filter, setFilter] = useState("All");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const all = pages.data ?? [];
  const visible = filter === "All" ? all : all.filter((p) => p.kind === filter);
  const selected = all.find((p) => p.id === selectedId) ?? all[0] ?? null;

  return (
    <div>
      <PageHead
        title="Pages & help"
        sub="Terms, privacy, FAQ and help articles shown in the apps"
        right={
          <Button
            label="New page"
            kind="primary"
            icon={<Icon name="plus" size={15} className="text-white" />}
            onClick={() => setCreating(true)}
          />
        }
      />

      {pages.isPending ? (
        <Card>
          <LoadingState />
        </Card>
      ) : pages.isError ? (
        <Card>
          <ErrorState onRetry={() => pages.refetch()} />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
          <div>
            <PillTabs tabs={FILTER_TABS} active={filter} onChange={setFilter} />
            <Card>
              {visible.length === 0 ? (
                <EmptyState
                  title="No pages"
                  hint="Create one with “New page”."
                />
              ) : (
                visible.map((p) => {
                  const on = selected?.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedId(p.id)}
                      className={`block w-full border-b border-line2 px-4 py-3 text-left transition-colors last:border-0 hover:bg-row-hover ${
                        on ? "bg-row-hover" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div
                            className={`truncate text-[14px] font-bold ${
                              on ? "text-blue" : "text-ink"
                            }`}
                          >
                            {p.title}
                          </div>
                          <div className="truncate font-mono text-[12px] text-faint">
                            /{p.slug}
                          </div>
                        </div>
                        <Badge label={p.status} kind={statusKind(p.status)} />
                      </div>
                      <div className="mt-1 text-[12px] text-sub">
                        {p.kind} · Updated {p.updated}
                      </div>
                    </button>
                  );
                })
              )}
            </Card>
          </div>

          {selected ? (
            <Editor key={selected.id} page={selected} />
          ) : (
            <Card>
              <EmptyState
                title="No page selected"
                hint="Create a page to start editing."
              />
            </Card>
          )}
        </div>
      )}

      {creating ? (
        <NewPageModal
          onClose={() => setCreating(false)}
          onCreated={(p) => {
            setFilter("All");
            setSelectedId(p.id);
          }}
        />
      ) : null}
    </div>
  );
}

/* ----------------------------------------------------------------- Editor */

function Editor({ page }: { page: ContentPage }) {
  const toast = useToast();
  const save = useSaveContent();
  const restore = useRestoreRevision();
  const [title, setTitle] = useState(page.title);
  const [body, setBody] = useState(page.body);
  const [mode, setMode] = useState("Write");
  const [viewing, setViewing] = useState<ContentRevision | null>(null);

  // Re-sync local draft when the saved page changes (save / restore).
  const [base, setBase] = useState({ title: page.title, body: page.body });
  if (base.title !== page.title || base.body !== page.body) {
    setBase({ title: page.title, body: page.body });
    setTitle(page.title);
    setBody(page.body);
  }

  const dirty = title !== page.title || body !== page.body;

  const submit = (publish: boolean) =>
    save.mutate(
      {
        id: page.id,
        input: { title: title.trim() || page.title, body, publish },
      },
      { onSuccess: () => toast(publish ? "Page published" : "Draft saved") },
    );

  return (
    <div className="min-w-0">
      <Card className="mb-4">
        <CardTitle
          title={
            <span className="flex items-center gap-2">
              {page.title}
              <Badge label={page.status} kind={statusKind(page.status)} />
              {dirty ? (
                <span className="flex items-center gap-1 text-[12px] font-semibold text-amber">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber" />
                  Unsaved changes
                </span>
              ) : null}
            </span>
          }
          right={
            <span className="hidden font-mono text-[12px] text-faint sm:inline">
              /{page.slug}
            </span>
          }
        />
        <div className="p-5">
          <FormInput
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="mb-3.5 max-w-[260px]">
            <SegControl
              options={["Write", "Preview"]}
              value={mode}
              onChange={setMode}
            />
          </div>
          {mode === "Write" ? (
            <TextArea
              rows={18}
              value={body}
              spellCheck
              placeholder="# Heading&#10;&#10;Write in markdown…"
              onChange={(e) => setBody(e.target.value)}
              className="font-mono text-[13px] font-medium"
            />
          ) : (
            <div className="mb-3.5 min-h-[200px] rounded-lg border border-line bg-bg px-5 py-4">
              {body.trim() ? (
                <Markdown source={body} />
              ) : (
                <div className="text-[13px] text-faint">Nothing to preview</div>
              )}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="text-[12px] text-faint">
              Markdown: # headings, - lists, **bold**
            </div>
            <div className="flex-1" />
            <Button
              label="Save draft"
              disabled={save.isPending}
              onClick={() => submit(false)}
            />
            <Button
              label="Publish"
              kind="primary"
              icon={<Icon name="globe" size={14} className="text-white" />}
              disabled={save.isPending}
              onClick={() => submit(true)}
            />
          </div>
        </div>
      </Card>

      <Card>
        <CardTitle
          title={
            <span className="flex items-center gap-2">
              <Icon name="history" size={16} className="text-sub" />
              Revision history
            </span>
          }
        />
        {page.revisions.length === 0 ? (
          <EmptyState title="No revisions yet" />
        ) : (
          page.revisions.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center gap-3 border-b border-line2 px-5 py-3 last:border-0"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[13.5px] font-bold text-ink">
                  {r.author}
                </div>
                <div className="text-[12px] text-sub">{r.at}</div>
              </div>
              <Badge label={r.status} kind={statusKind(r.status)} />
              <Button
                label="View"
                sm
                icon={<Icon name="eye" size={13} className="text-sub" />}
                onClick={() => setViewing(r)}
              />
              <Button
                label="Restore"
                sm
                kind="dark"
                disabled={restore.isPending}
                onClick={() =>
                  restore.mutate(
                    { id: page.id, revisionId: r.id },
                    { onSuccess: () => toast("Revision restored") },
                  )
                }
              />
            </div>
          ))
        )}
      </Card>

      {viewing ? (
        <Overlay
          kind="modal"
          title="Revision"
          sub={`${viewing.author} · ${viewing.at} · ${viewing.status}`}
          onClose={() => setViewing(null)}
          footer={
            <div className="flex gap-2.5">
              <Button label="Close" onClick={() => setViewing(null)} />
              <Button
                label="Restore"
                kind="primary"
                disabled={restore.isPending}
                onClick={() =>
                  restore.mutate(
                    { id: page.id, revisionId: viewing.id },
                    {
                      onSuccess: () => {
                        setViewing(null);
                        toast("Revision restored");
                      },
                    },
                  )
                }
              />
            </div>
          }
        >
          <Markdown source={viewing.body} />
        </Overlay>
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------- New page modal */

function NewPageModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (p: ContentPage) => void;
}) {
  const toast = useToast();
  const create = useCreateContent();
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<string>("Legal");

  const submit = () => {
    if (!title.trim()) return;
    create.mutate(
      { title: title.trim(), kind: kind as ContentKind },
      {
        onSuccess: (p) => {
          onCreated(p);
          onClose();
          toast("Page created");
        },
      },
    );
  };

  return (
    <Overlay
      kind="modal"
      title="New page"
      sub="Starts as a draft"
      onClose={onClose}
      footer={
        <div className="flex gap-2.5">
          <Button label="Cancel" onClick={onClose} />
          <Button
            label="Create page"
            kind="primary"
            disabled={!title.trim() || create.isPending}
            onClick={submit}
          />
        </div>
      }
    >
      <FormInput
        label="Title"
        placeholder="e.g. Cancellation policy"
        value={title}
        autoFocus
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
        }}
      />
      <div className="mb-1">
        <FieldLabel>Kind</FieldLabel>
        <ChipSelect options={KINDS} value={kind} onChange={setKind} />
      </div>
    </Overlay>
  );
}

/* --------------------------------------------------------------- Markdown */

/** Inline `**bold**` → <strong>. */
function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={i} className="font-extrabold text-ink">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );
}

/** Tiny markdown renderer: #/##/### headings, paragraphs, `-` lists, bold. */
function Markdown({ source }: { source: string }) {
  const out: ReactNode[] = [];
  let para: string[] = [];
  let list: string[] = [];

  const flushPara = () => {
    if (para.length) {
      out.push(
        <p
          key={out.length}
          className="mb-3 text-[14px] leading-relaxed text-sub"
        >
          {inline(para.join(" "))}
        </p>,
      );
      para = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      out.push(
        <ul
          key={out.length}
          className="mb-3 list-disc space-y-1 pl-5 text-[14px] leading-relaxed text-sub"
        >
          {list.map((item, i) => (
            <li key={i}>{inline(item)}</li>
          ))}
        </ul>,
      );
      list = [];
    }
  };

  for (const raw of source.split("\n")) {
    const line = raw.trimEnd();
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    const bullet = /^\s*[-*]\s+(.*)$/.exec(line);
    if (!line.trim()) {
      flushPara();
      flushList();
    } else if (heading) {
      flushPara();
      flushList();
      const level = (heading[1] ?? "").length;
      const cls =
        level === 1
          ? "mb-3 mt-1 text-[22px] font-extrabold tracking-[-.4px] text-ink"
          : level === 2
            ? "mb-2 mt-4 text-[17px] font-extrabold text-ink"
            : "mb-1.5 mt-3 text-[14.5px] font-bold text-ink";
      const content = inline(heading[2] ?? "");
      out.push(
        level === 1 ? (
          <h1 key={out.length} className={cls}>
            {content}
          </h1>
        ) : level === 2 ? (
          <h2 key={out.length} className={cls}>
            {content}
          </h2>
        ) : (
          <h3 key={out.length} className={cls}>
            {content}
          </h3>
        ),
      );
    } else if (bullet) {
      flushPara();
      list.push(bullet[1] ?? "");
    } else {
      flushList();
      para.push(line.trim());
    }
  }
  flushPara();
  flushList();

  return <div>{out}</div>;
}
