import { NotFoundError } from "@/lib/data/errors";
import type { DataLayer } from "@/lib/data/repositories";
import type {
  Booking,
  BookingStatus,
  CreatePromoInput,
  ID,
  InviteMemberInput,
  Promo,
  StaffRole,
  TeamMember,
  User,
  UserStatus,
} from "@/lib/data/types";
import * as seed from "./seed";
import { byString, delay, nextId, runQuery } from "./utils";

/** Mutable in-memory clones so mutations never touch the seed module. */
const db = {
  users: seed.users.map((u) => ({ ...u })),
  hostQueue: seed.hostQueue.map((h) => ({ ...h })),
  verifiedHosts: seed.verifiedHosts.map((h) => ({ ...h })),
  listingQueue: seed.listingQueue.map((l) => ({ ...l })),
  publishedListings: seed.publishedListings.map((l) => ({ ...l })),
  reportedListings: seed.reportedListings.map((l) => ({ ...l })),
  bookings: seed.bookings.map((b) => ({ ...b })),
  promos: seed.promos.map((p) => ({ ...p })),
  reviews: seed.reviews.map((r) => ({ ...r })),
  team: seed.team.map((m) => ({ ...m })),
};

const KIND_FOR_STATUS: Record<BookingStatus, Booking["kind"]> = {
  Active: "green",
  Confirmed: "blue",
  Completed: "gray",
  Refunded: "red",
  Cancelled: "gray",
};

export const mockDataLayer: DataLayer = {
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
        recentBookings: db.bookings,
      };
    },
  },

  users: {
    async list(params) {
      await delay();
      return runQuery(db.users, params, {
        search: (u, t) =>
          u.name.toLowerCase().includes(t) || u.email.toLowerCase().includes(t),
        filter: (u, f) =>
          (!f?.role || f.role === "All roles" || u.roles.includes(f.role)) &&
          (!f?.status || f.status === "All status" || u.status === f.status),
        defaultSort: byString((u) => u.name),
      });
    },
    async setStatus(id: ID, status: UserStatus): Promise<User> {
      await delay();
      const idx = db.users.findIndex((u) => u.id === id);
      if (idx < 0) throw new NotFoundError("User", id);
      db.users[idx] = { ...db.users[idx]!, status };
      return db.users[idx]!;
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
      db.hostQueue = db.hostQueue.filter((h) => h.id !== id);
    },
    async reject(id) {
      await delay();
      db.hostQueue = db.hostQueue.filter((h) => h.id !== id);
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
    async approve(id) {
      await delay();
      db.listingQueue = db.listingQueue.filter((l) => l.id !== id);
    },
    async hide(id) {
      await delay();
      db.listingQueue = db.listingQueue.filter((l) => l.id !== id);
    },
    async remove(id) {
      await delay();
      db.listingQueue = db.listingQueue.filter((l) => l.id !== id);
    },
  },

  bookings: {
    async list(params) {
      await delay();
      return runQuery(db.bookings, params, {
        search: (b, t) =>
          b.ref.toLowerCase().includes(t) ||
          b.driver.toLowerCase().includes(t) ||
          b.space.toLowerCase().includes(t),
        filter: (b, f) =>
          !f?.status || f.status === "All statuses" || b.status === f.status,
      });
    },
    async refund(ref) {
      return updateBooking(ref, (b) => ({
        ...b,
        status: "Refunded",
        kind: "red",
        amount: "−" + b.amount.replace("−", ""),
      }));
    },
    async cancel(ref) {
      return updateBooking(ref, (b) => ({
        ...b,
        status: "Cancelled",
        kind: "gray",
      }));
    },
    async setStatus(ref, status: BookingStatus) {
      return updateBooking(ref, (b) => ({
        ...b,
        status,
        kind: KIND_FOR_STATUS[status],
      }));
    },
  },

  payments: {
    async listTransactions() {
      await delay();
      return seed.transactions;
    },
    async listPayouts() {
      await delay();
      return seed.payouts;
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
      const idx = db.promos.findIndex((p) => p.code === code);
      if (idx < 0) throw new NotFoundError("Promo", code);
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
      return promo;
    },
    async update(originalCode, input) {
      await delay();
      const idx = db.promos.findIndex((p) => p.code === originalCode);
      if (idx < 0) throw new NotFoundError("Promo", originalCode);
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
    async remove(id) {
      await delay();
      db.reviews = db.reviews.filter((r) => r.id !== id);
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
      return member;
    },
    async setRole(id: ID, role: StaffRole): Promise<TeamMember> {
      await delay();
      const idx = db.team.findIndex((m) => m.id === id);
      if (idx < 0) throw new NotFoundError("TeamMember", id);
      db.team[idx] = { ...db.team[idx]!, role };
      return db.team[idx]!;
    },
    async remove(id) {
      await delay();
      db.team = db.team.filter((m) => m.id !== id);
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
      return runQuery(seed.auditEvents, params, {
        search: (e, t) =>
          e.actor.toLowerCase().includes(t) ||
          e.action.toLowerCase().includes(t) ||
          e.target.toLowerCase().includes(t),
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
  },
};

async function updateBooking(
  ref: string,
  fn: (b: Booking) => Booking,
): Promise<Booking> {
  await delay();
  const idx = db.bookings.findIndex((b) => b.ref === ref);
  if (idx < 0) throw new NotFoundError("Booking", ref);
  db.bookings[idx] = fn(db.bookings[idx]!);
  return db.bookings[idx]!;
}
