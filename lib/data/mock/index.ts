import { NotFoundError } from "@/lib/data/errors";
import type { DataLayer } from "@/lib/data/repositories";
import type {
  AuditEvent,
  BadgeKind,
  Booking,
  BookingNote,
  BookingStatus,
  ContentPage,
  CreatePromoInput,
  ID,
  InviteMemberInput,
  Promo,
  PublishedListing,
  RefundInput,
  StaffRole,
  TeamMember,
  Transaction,
  User,
  UserStatus,
} from "@/lib/data/types";
import * as seed from "./seed";
import * as extra from "./seed-extra";
import { byString, delay, nextId, runQuery } from "./utils";

/** Mutable in-memory clones so mutations never touch the seed module. */
const db = {
  users: seed.users.map((u) => ({ ...u })),
  userVerified: new Set<ID>(["u1", "u2"]),
  userNotes: {} as Record<
    ID,
    { id: ID; author: string; text: string; at: string }[]
  >,
  hostQueue: seed.hostQueue.map((h) => ({ ...h })),
  verifiedHosts: seed.verifiedHosts.map((h) => ({ ...h })),
  listingQueue: seed.listingQueue.map((l) => ({ ...l })),
  publishedListings: seed.publishedListings.map((l) => ({
    ...l,
    address: extra.listingAddresses[l.id],
    featured: l.id === "pl1",
  })) as PublishedListing[],
  suspendedListings: extra.suspendedListings.map((l) => ({ ...l })),
  rejectedListings: extra.rejectedListings.map((l) => ({ ...l })),
  reportedListings: seed.reportedListings.map((l) => ({ ...l })),
  bookings: [
    ...seed.bookings.map((b) => ({ ...b, ...extra.bookingMeta[b.ref] })),
    ...extra.extraBookings.map((b) => ({ ...b })),
  ] as Booking[],
  /** Running refunded total (£) per booking ref — partial refunds add up. */
  bookingRefunded: {} as Record<string, number>,
  bookingNotes: {
    "PR-4790": [
      {
        id: "bn1",
        author: "F. Nartey",
        text: "Driver says barrier was closed on arrival. Host disputes — awaiting gate logs.",
        at: "03 May · 11:20",
      },
    ],
  } as Record<string, BookingNote[]>,
  transactions: seed.transactions.map((t, i) => ({
    ...t,
    ...extra.extraTransactions[i],
  })) as Transaction[],
  reconciliation: extra.reconciliation.map((r) => ({ ...r })),
  promos: seed.promos.map((p) => ({ ...p })),
  reviews: seed.reviews.map((r, i) => ({
    ...r,
    userId: ["u5", "u2", "u1"][i],
    profanity: r.flagged,
    hostReply: r.id === "r2" ? "Thanks James — see you next trip!" : undefined,
  })),
  team: seed.team.map((m) => ({ ...m })),
  audit: seed.auditEvents.map((e, i) => ({
    ...e,
    actingAs: e.meta.split("·").pop()?.trim() ?? "Operations",
    ip: `81.2.69.${140 + i}`,
  })) as AuditEvent[],
  savedReports: extra.savedReports.map((r) => ({ ...r })),
  campaigns: extra.campaigns.map((c) => ({ ...c })),
  banners: extra.banners.map((b) => ({ ...b })),
  content: extra.contentPages.map((c) => ({
    ...c,
    revisions: [...c.revisions],
  })),
  platform: structuredClone(extra.platformSettings),
};

const KIND_FOR_STATUS: Record<BookingStatus, BadgeKind> = {
  Active: "green",
  Confirmed: "blue",
  Completed: "gray",
  Refunded: "red",
  Cancelled: "gray",
  Disputed: "orange",
};

const ACTOR = { name: "S. Admin", initials: "SA", role: "Super Admin" };

/** Every admin mutation is recorded, mirroring the backend's audit trail. */
function audit(
  action: string,
  target: string,
  badge: { label: string; kind: BadgeKind },
  diff?: AuditEvent["diff"],
) {
  db.audit = [
    {
      id: nextId("e"),
      initials: ACTOR.initials,
      actor: ACTOR.name,
      action,
      target,
      meta: `Just now · ${ACTOR.role}`,
      badge,
      color: "linear-gradient(135deg,#0A84FF,#1D4ED8)",
      actingAs: ACTOR.role,
      ip: "81.2.69.160",
      diff,
    },
    ...db.audit,
  ];
}

function nowLabel() {
  return new Date().toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function parseMoney(s: string): number {
  return Number(s.replace(/[^0-9.]/g, "")) || 0;
}
function money(n: number): string {
  return `£${n.toFixed(2)}`;
}

function findOrThrow<T>(
  list: T[],
  pred: (t: T) => boolean,
  what: string,
  id: string,
) {
  const idx = list.findIndex(pred);
  if (idx < 0) throw new NotFoundError(what, id);
  return idx;
}

const liveDataLayer: DataLayer = {
  dashboard: {
    async getMetrics() {
      await delay();
      return {
        kpis: seed.dashboardKpis,
        revenueSeries: seed.revenueBars.map((value, i) => ({
          label: seed.monthLabels[i] ?? "",
          value,
        })),
        occupancyRate: 0.78,
        recentBookings: db.bookings.slice(0, 4),
      };
    },
    async attention() {
      await delay();
      return {
        pendingListings: db.listingQueue.length,
        kycQueue: db.hostQueue.length,
        flaggedReviews: db.reviews.filter((r) => r.flagged).length,
        disputedBookings: db.bookings.filter((b) => b.status === "Disputed")
          .length,
        failedPayments: db.transactions.filter((t) => t.status === "Failed")
          .length,
      };
    },
  },

  users: {
    async list(params) {
      await delay();
      return runQuery(db.users, params, {
        search: (u, t) =>
          u.name.toLowerCase().includes(t) ||
          u.email.toLowerCase().includes(t) ||
          u.phone.replace(/\s/g, "").includes(t.replace(/\s/g, "")),
        filter: (u, f) =>
          (!f?.role || f.role === "All roles" || u.roles.includes(f.role)) &&
          (!f?.status || f.status === "All status" || u.status === f.status),
        defaultSort: byString((u) => u.name),
      });
    },
    async setStatus(id: ID, status: UserStatus): Promise<User> {
      await delay();
      const idx = findOrThrow(db.users, (u) => u.id === id, "User", id);
      const prev = db.users[idx]!;
      db.users[idx] = { ...prev, status };
      audit(
        status === "Active"
          ? "reinstated user"
          : `${status.toLowerCase()} user`,
        prev.name,
        { label: "User", kind: status === "Active" ? "green" : "red" },
        [{ field: "status", before: prev.status, after: status }],
      );
      return db.users[idx]!;
    },
    async get(id) {
      await delay();
      const user = db.users.find((u) => u.id === id);
      if (!user) throw new NotFoundError("User", id);
      const bookings = db.bookings.filter((b) => b.driver === user.name);
      return {
        user,
        verified: db.userVerified.has(id),
        lastActive: user.status === "Active" ? "Today · 09:14" : "3 weeks ago",
        recentBookings: (bookings.length
          ? bookings
          : db.bookings.slice(0, 2)
        ).map((b) => ({
          ref: b.ref,
          space: b.space,
          date: b.time.split("·")[0]!.trim(),
          amount: b.amount,
        })),
        recentPayments: db.transactions.slice(0, 3).map((t) => ({
          id: t.id,
          method: t.method,
          date: t.date ?? "—",
          amount: t.amount,
        })),
        activity: db.audit
          .filter((e) => e.target.includes(user.name))
          .map((e) => ({
            id: e.id,
            text: `${e.actor} ${e.action}`,
            at: e.meta,
          })),
        notes: db.userNotes[id] ?? [],
      };
    },
    async setVerified(id, verified) {
      await delay();
      const user = db.users.find((u) => u.id === id);
      if (!user) throw new NotFoundError("User", id);
      if (verified) db.userVerified.add(id);
      else db.userVerified.delete(id);
      audit(verified ? "verified user" : "unverified user", user.name, {
        label: "User",
        kind: "blue",
      });
    },
    async forcePasswordReset(id) {
      await delay();
      const user = db.users.find((u) => u.id === id);
      if (!user) throw new NotFoundError("User", id);
      audit("forced password reset for", user.name, {
        label: "Security",
        kind: "purple",
      });
    },
    async addNote(id, text) {
      await delay();
      const user = db.users.find((u) => u.id === id);
      if (!user) throw new NotFoundError("User", id);
      const note = {
        id: nextId("n"),
        author: ACTOR.name,
        text,
        at: nowLabel(),
      };
      db.userNotes[id] = [note, ...(db.userNotes[id] ?? [])];
      audit("added a note on", user.name, { label: "Note", kind: "gray" });
      return note;
    },
    async exportData(id) {
      await delay();
      const user = db.users.find((u) => u.id === id);
      if (!user) throw new NotFoundError("User", id);
      audit("exported GDPR data for", user.name, {
        label: "GDPR",
        kind: "purple",
      });
      return {
        exportedAt: new Date().toISOString(),
        profile: user,
        bookings: db.bookings.filter((b) => b.driver === user.name),
        reviews: db.reviews.filter((r) => r.name === user.name),
        notes: db.userNotes[id] ?? [],
      };
    },
    async eraseData(id) {
      await delay();
      const idx = findOrThrow(db.users, (u) => u.id === id, "User", id);
      const prev = db.users[idx]!;
      db.users[idx] = {
        ...prev,
        name: "Deleted user",
        initials: "DU",
        email: `deleted-${id}@redacted.invalid`,
        phone: "—",
        status: "Banned",
        color: "linear-gradient(135deg,#94A3B8,#475569)",
      };
      delete db.userNotes[id];
      audit("erased personal data (GDPR) for", prev.name, {
        label: "GDPR",
        kind: "red",
      });
    },
  },

  hosts: {
    async listQueue() {
      await delay();
      return db.hostQueue;
    },
    async listVerified() {
      await delay();
      return db.verifiedHosts;
    },
    async approve(id) {
      await delay();
      const h = db.hostQueue.find((x) => x.id === id);
      db.hostQueue = db.hostQueue.filter((x) => x.id !== id);
      if (h) {
        db.verifiedHosts = [
          ...db.verifiedHosts,
          {
            id: h.id,
            initials: h.initials,
            name: h.name,
            color: h.color,
            spaces: 0,
            earnings: "£0",
            rating: 0,
            status: "Verified",
          },
        ];
        audit("approved host", h.name, { label: "Approval", kind: "green" });
      }
    },
    async reject(id, reason) {
      await delay();
      const h = db.hostQueue.find((x) => x.id === id);
      db.hostQueue = db.hostQueue.filter((x) => x.id !== id);
      if (h)
        audit("rejected host", `${h.name} · ${reason}`, {
          label: "Approval",
          kind: "red",
        });
    },
    async requestInfo(id, message) {
      await delay();
      const h = db.hostQueue.find((x) => x.id === id);
      if (!h) throw new NotFoundError("Host", id);
      audit("requested more info from", `${h.name} · ${message}`, {
        label: "Approval",
        kind: "amber",
      });
    },
    async get(id) {
      await delay();
      const host = db.verifiedHosts.find((h) => h.id === id);
      if (!host) throw new NotFoundError("Host", id);
      const score = Math.round(
        host.rating * 18 + (host.status === "Verified" ? 8 : 0),
      );
      return {
        host,
        email: `${host.name.toLowerCase().replace(/[^a-z]+/g, ".")}@email.com`,
        kycStatus: host.status === "Verified" ? "Verified" : "Action required",
        performanceScore: Math.min(100, score),
        acceptanceRate: host.status === "Verified" ? 96 : 81,
        cancellationRate: host.status === "Verified" ? 1.8 : 6.4,
        responseTime: host.status === "Verified" ? "12 min" : "3 h",
        payouts: [
          {
            id: "p1",
            date: "01 Jun",
            amount: host.earnings,
            status: "Pending",
          },
          { id: "p2", date: "01 May", amount: "£3,960", status: "Paid" },
          { id: "p3", date: "01 Apr", amount: "£3,410", status: "Paid" },
        ],
        listings: [...db.publishedListings, ...db.suspendedListings]
          .filter((l) => l.host === host.name)
          .map((l) => l.space),
      };
    },
    async setStatus(id, status) {
      await delay();
      const idx = findOrThrow(db.verifiedHosts, (h) => h.id === id, "Host", id);
      const prev = db.verifiedHosts[idx]!;
      db.verifiedHosts[idx] = { ...prev, status };
      audit(
        status === "Suspended" ? "suspended host" : "reinstated host",
        prev.name,
        { label: "Host", kind: status === "Suspended" ? "red" : "green" },
        [{ field: "status", before: prev.status, after: status }],
      );
    },
  },

  listings: {
    async listPending() {
      await delay();
      return db.listingQueue;
    },
    async listPublished() {
      await delay();
      return db.publishedListings;
    },
    async listReported() {
      await delay();
      return db.reportedListings;
    },
    async listSuspended() {
      await delay();
      return db.suspendedListings;
    },
    async listRejected() {
      await delay();
      return db.rejectedListings;
    },
    async approve(id) {
      await delay();
      const l = db.listingQueue.find((x) => x.id === id);
      db.listingQueue = db.listingQueue.filter((x) => x.id !== id);
      if (l) {
        db.publishedListings = [
          {
            id: l.id,
            space: l.title,
            host: l.host,
            price: `£${l.price}/hr`,
            rating: 0,
            status: "Published",
          },
          ...db.publishedListings,
        ];
        audit("approved listing", l.title, { label: "Listing", kind: "green" });
      }
    },
    async hide(id) {
      await delay();
      const l = db.listingQueue.find((x) => x.id === id);
      db.listingQueue = db.listingQueue.filter((x) => x.id !== id);
      if (l) audit("hid listing", l.title, { label: "Listing", kind: "gray" });
    },
    async remove(id) {
      await delay();
      const l = db.listingQueue.find((x) => x.id === id);
      db.listingQueue = db.listingQueue.filter((x) => x.id !== id);
      if (l)
        audit("removed listing", l.title, { label: "Listing", kind: "red" });
    },
    async reject(id, reason) {
      await delay();
      const l = db.listingQueue.find((x) => x.id === id);
      if (!l) throw new NotFoundError("Listing", id);
      db.listingQueue = db.listingQueue.filter((x) => x.id !== id);
      db.rejectedListings = [
        {
          id: l.id,
          space: l.title,
          host: l.host,
          price: `£${l.price}/hr`,
          rating: 0,
          status: "Rejected",
          reason,
        },
        ...db.rejectedListings,
      ];
      audit("rejected listing", `${l.title} · ${reason}`, {
        label: "Listing",
        kind: "red",
      });
    },
    async suspend(id, reason) {
      await delay();
      const l = db.publishedListings.find((x) => x.id === id);
      if (!l) throw new NotFoundError("Listing", id);
      db.publishedListings = db.publishedListings.filter((x) => x.id !== id);
      db.suspendedListings = [
        { ...l, status: "Suspended", reason, featured: false },
        ...db.suspendedListings,
      ];
      audit("suspended listing", `${l.space} · ${reason}`, {
        label: "Listing",
        kind: "amber",
      });
    },
    async reinstate(id) {
      await delay();
      const l =
        db.suspendedListings.find((x) => x.id === id) ??
        db.rejectedListings.find((x) => x.id === id);
      if (!l) throw new NotFoundError("Listing", id);
      db.suspendedListings = db.suspendedListings.filter((x) => x.id !== id);
      db.rejectedListings = db.rejectedListings.filter((x) => x.id !== id);
      db.publishedListings = [
        { ...l, status: "Published", reason: undefined },
        ...db.publishedListings,
      ];
      audit("reinstated listing", l.space, { label: "Listing", kind: "green" });
    },
    async update(id, input) {
      await delay();
      const idx = findOrThrow(
        db.publishedListings,
        (l) => l.id === id,
        "Listing",
        id,
      );
      const prev = db.publishedListings[idx]!;
      const next = {
        ...prev,
        space: input.space ?? prev.space,
        price: input.price ?? prev.price,
        address: input.address ?? prev.address,
      };
      db.publishedListings[idx] = next;
      const diff = (["space", "price", "address"] as const)
        .filter((k) => prev[k] !== next[k])
        .map((k) => ({
          field: k,
          before: String(prev[k] ?? "—"),
          after: String(next[k] ?? "—"),
        }));
      audit(
        "edited listing",
        next.space,
        { label: "Listing", kind: "blue" },
        diff,
      );
      return next;
    },
    async setFeatured(id, featured) {
      await delay();
      const idx = findOrThrow(
        db.publishedListings,
        (l) => l.id === id,
        "Listing",
        id,
      );
      db.publishedListings[idx] = { ...db.publishedListings[idx]!, featured };
      audit(
        featured ? "featured listing" : "unfeatured listing",
        db.publishedListings[idx]!.space,
        { label: "Listing", kind: "blue" },
      );
    },
    async dismissReport(id) {
      await delay();
      const l = db.reportedListings.find((x) => x.id === id);
      db.reportedListings = db.reportedListings.filter((x) => x.id !== id);
      if (l)
        audit("dismissed reports on", l.space, {
          label: "Listing",
          kind: "gray",
        });
    },
    async removeReported(id) {
      await delay();
      const l = db.reportedListings.find((x) => x.id === id);
      db.reportedListings = db.reportedListings.filter((x) => x.id !== id);
      if (l)
        audit("took down reported listing", l.space, {
          label: "Listing",
          kind: "red",
        });
    },
  },

  bookings: {
    async list(params) {
      await delay();
      return runQuery(db.bookings, params, {
        search: (b, t) =>
          b.ref.toLowerCase().includes(t) ||
          b.driver.toLowerCase().includes(t) ||
          b.space.toLowerCase().includes(t) ||
          (b.host ?? "").toLowerCase().includes(t),
        filter: (b, f) =>
          (!f?.status ||
            f.status === "All statuses" ||
            b.status === f.status) &&
          (!f?.from || !b.date || b.date >= f.from) &&
          (!f?.to || !b.date || b.date <= f.to) &&
          (!f?.host ||
            (b.host ?? "").toLowerCase().includes(f.host.toLowerCase())),
      });
    },
    async get(ref) {
      await delay();
      const booking = db.bookings.find((b) => b.ref === ref);
      if (!booking) throw new NotFoundError("Booking", ref);
      const txn = db.transactions.find((t) => t.bookingRef === ref);
      return {
        booking,
        notes: db.bookingNotes[ref] ?? [],
        stripePaymentIntent:
          txn?.stripeId ?? `pi_mock_${ref.replace(/[^0-9]/g, "")}`,
        refundedAmount: money(
          db.bookingRefunded[ref] ??
            (booking.status === "Refunded" ? parseMoney(booking.amount) : 0),
        ),
        messages: [
          {
            from: booking.driver,
            text: "Is there height restriction?",
            at: "09:40",
          },
          {
            from: booking.host ?? "Host",
            text: "2.1m — you're fine with a car.",
            at: "09:52",
          },
        ],
      };
    },
    async refund(ref, input) {
      return refundBooking(ref, input, false);
    },
    async cancel(ref) {
      const b = await updateBooking(ref, (b) => ({
        ...b,
        status: "Cancelled",
        kind: "gray",
      }));
      audit("cancelled booking", ref, { label: "Booking", kind: "gray" });
      return b;
    },
    async cancelAndRefund(ref, input) {
      return refundBooking(ref, input, true);
    },
    async setStatus(ref, status: BookingStatus) {
      const b = await updateBooking(ref, (b) => ({
        ...b,
        status,
        kind: KIND_FOR_STATUS[status],
      }));
      audit(`set status ${status} on`, ref, { label: "Booking", kind: "blue" });
      return b;
    },
    async markDisputed(ref) {
      const b = await updateBooking(ref, (b) => ({
        ...b,
        status: "Disputed",
        kind: KIND_FOR_STATUS.Disputed,
      }));
      audit("marked as disputed", ref, { label: "Dispute", kind: "orange" });
      return b;
    },
    async resolveDispute(ref, outcome) {
      const status: BookingStatus =
        outcome === "Refund driver" ? "Refunded" : "Completed";
      const b = await updateBooking(ref, (b) => ({
        ...b,
        status,
        kind: KIND_FOR_STATUS[status],
        amount:
          status === "Refunded" ? "−" + b.amount.replace("−", "") : b.amount,
      }));
      audit(`resolved dispute (${outcome.toLowerCase()})`, ref, {
        label: "Dispute",
        kind: "green",
      });
      return b;
    },
    async addNote(ref, text) {
      await delay();
      if (!db.bookings.some((b) => b.ref === ref))
        throw new NotFoundError("Booking", ref);
      const note = {
        id: nextId("bn"),
        author: ACTOR.name,
        text,
        at: nowLabel(),
      };
      db.bookingNotes[ref] = [note, ...(db.bookingNotes[ref] ?? [])];
      audit("added a note on", ref, { label: "Note", kind: "gray" });
      return note;
    },
  },

  payments: {
    async listTransactions(filter) {
      await delay();
      return db.transactions.filter(
        (t) =>
          (!filter?.status ||
            filter.status === "All statuses" ||
            t.status === filter.status) &&
          (!filter?.mismatchOnly || t.mismatch) &&
          (!filter?.from || !t.date || t.date >= filter.from) &&
          (!filter?.to || !t.date || t.date <= filter.to),
      );
    },
    async listPayouts() {
      await delay();
      return seed.payouts;
    },
    async refund(txnId, input) {
      await delay();
      const idx = findOrThrow(
        db.transactions,
        (t) => t.id === txnId,
        "Transaction",
        txnId,
      );
      const prev = db.transactions[idx]!;
      const amount = input.amount
        ? Number(input.amount)
        : parseMoney(prev.amount);
      const already = parseMoney(prev.refunded ?? "£0");
      db.transactions[idx] = { ...prev, refunded: money(already + amount) };
      const refundTxn: Transaction = {
        id: `#T-${Math.floor(9930 + Math.random() * 60)}`,
        type: "Refund",
        method: prev.method,
        status: "Processed",
        kind: "blue",
        amount: `−${money(amount)}`,
        negative: true,
        bookingRef: prev.bookingRef,
        stripeId: `re_${prev.stripeId?.slice(3) ?? "mock"}`,
        fee: "£0.00",
        payoutStatus: "—",
        refunded: "—",
        date: new Date().toISOString().slice(0, 10),
      };
      db.transactions = [refundTxn, ...db.transactions];
      audit("issued manual refund", `${money(amount)} · ${txnId}`, {
        label: "Refund",
        kind: "amber",
      });
      return refundTxn;
    },
    async reconciliation() {
      await delay();
      return db.reconciliation;
    },
    async resolveMismatch(id) {
      await delay();
      const idx = findOrThrow(
        db.reconciliation,
        (r) => r.id === id,
        "Reconciliation",
        id,
      );
      db.reconciliation[idx] = { ...db.reconciliation[idx]!, resolved: true };
      const txn = db.reconciliation[idx]!.txn;
      db.transactions = db.transactions.map((t) =>
        t.id === txn ? { ...t, mismatch: false } : t,
      );
      audit("resolved reconciliation mismatch", txn, {
        label: "Finance",
        kind: "green",
      });
    },
    async processPayouts() {
      await delay();
      audit("sent payout batch", "£6,372.00 · 3 hosts", {
        label: "Payout",
        kind: "green",
      });
    },
  },

  promos: {
    async list(params) {
      await delay();
      return runQuery(db.promos, params, {
        search: (p, t) => p.code.toLowerCase().includes(t),
        defaultSort: byString((p) => p.code),
      });
    },
    async toggle(code) {
      await delay();
      const idx = findOrThrow(db.promos, (p) => p.code === code, "Promo", code);
      db.promos[idx] = { ...db.promos[idx]!, active: !db.promos[idx]!.active };
      return db.promos[idx]!;
    },
    async create(input: CreatePromoInput): Promise<Promo> {
      await delay();
      const promo: Promo = {
        code: (input.code || "NEWCODE").toUpperCase(),
        type: "% discount",
        value: input.value || "15%",
        usage: "0 / " + (input.limit || "500"),
        expires: input.expiry || "31 Dec",
        active: true,
      };
      db.promos = [...db.promos, promo];
      audit("created promo code", promo.code, {
        label: "Marketing",
        kind: "purple",
      });
      return promo;
    },
    async update(originalCode, input) {
      await delay();
      const idx = findOrThrow(
        db.promos,
        (p) => p.code === originalCode,
        "Promo",
        originalCode,
      );
      const prev = db.promos[idx]!;
      db.promos[idx] = {
        ...prev,
        code: (input.code || prev.code).toUpperCase(),
        value: input.value || prev.value,
        expires: input.expiry || prev.expires,
      };
      return db.promos[idx]!;
    },
  },

  reviews: {
    async list() {
      await delay();
      return db.reviews;
    },
    async remove(id, opts) {
      await delay();
      const r = db.reviews.find((x) => x.id === id);
      db.reviews = db.reviews.filter((x) => x.id !== id);
      if (r)
        audit(
          opts?.notify ? "removed review and emailed" : "removed review by",
          r.name,
          { label: "Review", kind: "red" },
        );
    },
    async approve(id) {
      await delay();
      const idx = findOrThrow(db.reviews, (r) => r.id === id, "Review", id);
      db.reviews[idx] = {
        ...db.reviews[idx]!,
        flagged: false,
        profanity: false,
      };
      audit("approved review by", db.reviews[idx]!.name, {
        label: "Review",
        kind: "green",
      });
    },
    async banReviewer(id) {
      await delay();
      const r = db.reviews.find((x) => x.id === id);
      if (!r) throw new NotFoundError("Review", id);
      db.reviews = db.reviews.filter((x) => x.id !== id);
      db.users = db.users.map((u) =>
        u.id === r.userId || u.name === r.name ? { ...u, status: "Banned" } : u,
      );
      audit("banned reviewer", r.name, { label: "User", kind: "red" });
    },
  },

  team: {
    async list(params) {
      await delay();
      return runQuery(db.team, params, {
        search: (m, t) =>
          m.name.toLowerCase().includes(t) || m.email.toLowerCase().includes(t),
        defaultSort: byString((m) => m.name),
      });
    },
    async invite(input: InviteMemberInput): Promise<TeamMember> {
      await delay();
      const initials =
        input.name
          .split(" ")
          .map((w) => w[0])
          .join("")
          .slice(0, 2)
          .toUpperCase() || "NA";
      const member: TeamMember = {
        id: nextId("a"),
        initials,
        name: input.name || "New Admin",
        email: input.email || "new@parkandrelax.com",
        role: input.role,
        color: "linear-gradient(135deg,#0A84FF,#1D4ED8)",
        last: "Invited",
      };
      db.team = [...db.team, member];
      audit("invited team member", `${member.name} · ${member.role}`, {
        label: "Team",
        kind: "blue",
      });
      return member;
    },
    async setRole(id: ID, role: StaffRole): Promise<TeamMember> {
      await delay();
      const idx = findOrThrow(db.team, (m) => m.id === id, "TeamMember", id);
      const prev = db.team[idx]!;
      db.team[idx] = { ...prev, role };
      audit("changed role of", prev.name, { label: "Team", kind: "blue" }, [
        { field: "role", before: prev.role, after: role },
      ]);
      return db.team[idx]!;
    },
    async remove(id) {
      await delay();
      const m = db.team.find((x) => x.id === id);
      db.team = db.team.filter((x) => x.id !== id);
      if (m)
        audit("removed team member", m.name, { label: "Team", kind: "red" });
    },
    async capabilities() {
      await delay();
      return seed.capabilities;
    },
  },

  notifications: {
    async list() {
      await delay();
      return seed.notifications;
    },
  },

  audit: {
    async list(params) {
      await delay();
      return runQuery(db.audit, params, {
        search: (e, t) =>
          e.actor.toLowerCase().includes(t) ||
          e.action.toLowerCase().includes(t) ||
          e.target.toLowerCase().includes(t),
        filter: (e, f) =>
          (!f?.actor || f.actor === "All actors" || e.actor === f.actor) &&
          (!f?.category ||
            f.category === "All actions" ||
            e.badge.label === f.category),
      });
    },
  },

  reports: {
    async get(range) {
      await delay();
      return {
        range,
        kpis: seed.reportKpis,
        revenueSeries: seed.reportRevenueBars,
        peakHours: seed.peakHours,
        popularLocations: seed.popularLocations,
      };
    },
    async saved() {
      await delay();
      return db.savedReports;
    },
    async getSaved(id) {
      await delay();
      const r = db.savedReports.find((x) => x.id === id);
      if (!r) throw new NotFoundError("Report", id);
      return r;
    },
    async schedule(id, schedule) {
      await delay();
      db.savedReports = db.savedReports.map((r) =>
        r.id === id ? { ...r, schedule: schedule ?? undefined } : r,
      );
      audit(
        schedule
          ? `scheduled ${schedule.frequency.toLowerCase()} report`
          : "unscheduled report",
        id,
        { label: "Report", kind: "gray" },
      );
    },
  },

  marketing: {
    async listCampaigns() {
      await delay();
      return db.campaigns;
    },
    async createCampaign(input) {
      await delay();
      const c = {
        id: nextId("pc"),
        ...input,
        status: input.sendAt ? ("Scheduled" as const) : ("Sent" as const),
        sendAt: input.sendAt || nowLabel(),
        reach: input.sendAt ? undefined : 5810,
      };
      db.campaigns = [c, ...db.campaigns];
      audit(
        input.sendAt ? "scheduled push campaign" : "sent push campaign",
        c.title,
        { label: "Marketing", kind: "purple" },
      );
      return c;
    },
    async deleteCampaign(id) {
      await delay();
      db.campaigns = db.campaigns.filter((c) => c.id !== id);
    },
    async listEmailTemplates() {
      await delay();
      return extra.emailTemplates;
    },
    async listBanners() {
      await delay();
      return db.banners;
    },
    async saveBanner(id, input) {
      await delay();
      if (id) {
        const idx = findOrThrow(db.banners, (b) => b.id === id, "Banner", id);
        db.banners[idx] = { ...db.banners[idx]!, ...input };
        audit("edited in-app banner", input.title, {
          label: "Marketing",
          kind: "purple",
        });
        return db.banners[idx]!;
      }
      const b = { id: nextId("b"), ...input, active: false };
      db.banners = [...db.banners, b];
      audit("created in-app banner", input.title, {
        label: "Marketing",
        kind: "purple",
      });
      return b;
    },
    async toggleBanner(id) {
      await delay();
      const idx = findOrThrow(db.banners, (b) => b.id === id, "Banner", id);
      db.banners[idx] = {
        ...db.banners[idx]!,
        active: !db.banners[idx]!.active,
      };
    },
    async deleteBanner(id) {
      await delay();
      db.banners = db.banners.filter((b) => b.id !== id);
    },
  },

  content: {
    async list() {
      await delay();
      return db.content;
    },
    async get(id) {
      await delay();
      const c = db.content.find((x) => x.id === id);
      if (!c) throw new NotFoundError("Content", id);
      return c;
    },
    async create(input) {
      await delay();
      const c: ContentPage = {
        id: nextId("c"),
        slug: input.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        title: input.title,
        kind: input.kind,
        status: "Draft",
        body: `# ${input.title}\n\n`,
        updated: "Just now",
        revisions: [],
      };
      db.content = [...db.content, c];
      audit("created page", c.title, { label: "Content", kind: "gray" });
      return c;
    },
    async save(id, input) {
      await delay();
      const idx = findOrThrow(db.content, (c) => c.id === id, "Content", id);
      const prev = db.content[idx]!;
      const status = input.publish ? "Published" : "Draft";
      const next: ContentPage = {
        ...prev,
        title: input.title,
        body: input.body,
        status: input.publish
          ? "Published"
          : prev.status === "Published"
            ? "Published"
            : "Draft",
        updated: "Just now",
        revisions: [
          {
            id: nextId("rev"),
            body: input.body,
            author: ACTOR.name,
            at: nowLabel(),
            status,
          },
          ...prev.revisions,
        ],
      };
      db.content[idx] = next;
      audit(input.publish ? "published page" : "saved draft of", next.title, {
        label: "Content",
        kind: input.publish ? "green" : "gray",
      });
      return next;
    },
    async restore(id, revisionId) {
      await delay();
      const idx = findOrThrow(db.content, (c) => c.id === id, "Content", id);
      const prev = db.content[idx]!;
      const rev = prev.revisions.find((r) => r.id === revisionId);
      if (!rev) throw new NotFoundError("Revision", revisionId);
      db.content[idx] = { ...prev, body: rev.body, updated: "Just now" };
      audit("restored a revision of", prev.title, {
        label: "Content",
        kind: "gray",
      });
      return db.content[idx]!;
    },
  },

  platform: {
    async get() {
      await delay();
      return db.platform;
    },
    async update(input) {
      await delay();
      const prev = db.platform;
      db.platform = { ...prev, ...input };
      const diff: NonNullable<AuditEvent["diff"]> = [];
      if (
        input.feePercent !== undefined &&
        input.feePercent !== prev.feePercent
      )
        diff.push({
          field: "feePercent",
          before: `${prev.feePercent}%`,
          after: `${input.feePercent}%`,
        });
      input.flags?.forEach((f) => {
        const old = prev.flags.find((o) => o.key === f.key);
        if (old && old.enabled !== f.enabled)
          diff.push({
            field: `flag.${f.key}`,
            before: String(old.enabled),
            after: String(f.enabled),
          });
      });
      input.regions?.forEach((r) => {
        const old = prev.regions.find((o) => o.id === r.id);
        if (old && old.active !== r.active)
          diff.push({
            field: `region.${r.city}`,
            before: old.active ? "on" : "off",
            after: r.active ? "on" : "off",
          });
      });
      audit(
        "updated platform settings",
        diff.map((d) => d.field).join(", ") || "pricing",
        {
          label: "Settings",
          kind: "purple",
        },
        diff,
      );
      return db.platform;
    },
  },

  auth: {
    async signIn(email, password) {
      await delay();
      if (!email.includes("@") || password.length < 1)
        throw new Error("Enter your work email and password");
      return { mfaRequired: true };
    },
    async verifyMfa(code) {
      await delay();
      if (!/^\d{6}$/.test(code))
        throw new Error("Enter the 6-digit code from your authenticator app");
      return {
        name: ACTOR.name,
        email: "admin@parkandrelax.com",
        role: "Super Admin",
        mfaVerified: true,
      };
    },
    async signOut() {
      await delay(100);
    },
  },
};

async function updateBooking(
  ref: string,
  fn: (b: Booking) => Booking,
): Promise<Booking> {
  await delay();
  const idx = findOrThrow(db.bookings, (b) => b.ref === ref, "Booking", ref);
  db.bookings[idx] = fn(db.bookings[idx]!);
  return db.bookings[idx]!;
}

async function refundBooking(
  ref: string,
  input: RefundInput | undefined,
  cancel: boolean,
): Promise<Booking> {
  const requested = input?.amount ? Number(input.amount) : null;
  const current = db.bookings.find((x) => x.ref === ref);
  const total = current ? parseMoney(current.amount) : 0;
  const already = db.bookingRefunded[ref] ?? 0;
  // Never refund more than what's left on the booking.
  const partial =
    requested !== null ? Math.min(requested, total - already) : null;
  const b = await updateBooking(ref, (b) => {
    const total = parseMoney(b.amount);
    const isPartial = partial !== null && partial < total;
    if (isPartial && !cancel) return b; // partial refund keeps the booking live
    return {
      ...b,
      status: cancel && isPartial ? "Cancelled" : "Refunded",
      kind: cancel && isPartial ? "gray" : "red",
      amount: isPartial ? b.amount : "−" + b.amount.replace("−", ""),
    };
  });
  const refundedNow = partial ?? total - already;
  db.bookingRefunded[ref] = already + refundedNow;
  const amount = money(refundedNow);
  audit(
    cancel
      ? "cancelled and refunded"
      : partial !== null
        ? "partially refunded"
        : "refunded",
    `${amount} · ${ref}`,
    { label: "Refund", kind: "amber" },
  );
  return b;
}

/**
 * Every call returns a deep copy, like data parsed from an HTTP response.
 * Handing out the live in-memory rows lets React Query see an already-cached
 * object as "unchanged" after an in-place mutation, so views go stale.
 */
function detached<T extends object>(repo: T): T {
  return Object.fromEntries(
    Object.entries(repo).map(([name, fn]) => [
      name,
      async (...args: unknown[]) =>
        structuredClone(await (fn as (...a: unknown[]) => unknown)(...args)),
    ]),
  ) as T;
}

export const mockDataLayer: DataLayer = Object.fromEntries(
  Object.entries(liveDataLayer).map(([k, repo]) => [k, detached(repo)]),
) as unknown as DataLayer;
