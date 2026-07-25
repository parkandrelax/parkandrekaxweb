import type { DataLayer, DashboardRepository } from "@/lib/data/repositories";
import type {
  Booking,
  Customer,
  DashboardMetrics,
  DashboardQuery,
  ParkingLocation,
  ParkingSpot,
  Payment,
  Staff,
} from "@/lib/data/types";
import { MockCollection } from "./collection";
import * as seed from "./seed";
import { byDate, byNumber, byString, delay } from "./utils";

// --- Customers -------------------------------------------------------------

const customers = new MockCollection<
  Customer,
  Parameters<DataLayer["customers"]["create"]>[0],
  Parameters<DataLayer["customers"]["update"]>[1],
  NonNullable<Parameters<DataLayer["customers"]["list"]>[0]>["filter"]
>(
  seed.customers,
  "Customer",
  "cus",
  {
    search: (c, t) =>
      c.name.toLowerCase().includes(t) || c.email.toLowerCase().includes(t),
    filter: (c, f) => (f?.status ? c.status === f.status : true),
    sort: {
      name: byString((c) => c.name),
      createdAt: byDate((c) => c.createdAt),
      vehicleCount: byNumber((c) => c.vehicleCount),
    },
    defaultSort: byDate((c) => c.createdAt),
  },
  (input, id, now) => ({
    id,
    ...input,
    vehicleCount: 0,
    createdAt: now,
    updatedAt: now,
  }),
  (existing, input, now) => ({ ...existing, ...input, updatedAt: now }),
);

// --- Locations -------------------------------------------------------------

const locations = new MockCollection<
  ParkingLocation,
  Parameters<DataLayer["locations"]["create"]>[0],
  Parameters<DataLayer["locations"]["update"]>[1],
  NonNullable<Parameters<DataLayer["locations"]["list"]>[0]>["filter"]
>(
  seed.locations,
  "Location",
  "loc",
  {
    search: (l, t) =>
      l.name.toLowerCase().includes(t) ||
      l.address.toLowerCase().includes(t) ||
      l.city.toLowerCase().includes(t),
    filter: (l, f) =>
      (f?.status ? l.status === f.status : true) &&
      (f?.city ? l.city === f.city : true),
    sort: {
      name: byString((l) => l.name),
      city: byString((l) => l.city),
      totalSpots: byNumber((l) => l.totalSpots),
      availableSpots: byNumber((l) => l.availableSpots),
    },
    defaultSort: byString((l) => l.name),
  },
  (input, id, now) => ({
    id,
    ...input,
    availableSpots: input.totalSpots,
    createdAt: now,
    updatedAt: now,
  }),
  (existing, input, now) => ({ ...existing, ...input, updatedAt: now }),
);

// --- Spots -----------------------------------------------------------------

const spots = new MockCollection<
  ParkingSpot,
  Parameters<DataLayer["spots"]["create"]>[0],
  Parameters<DataLayer["spots"]["update"]>[1],
  NonNullable<Parameters<DataLayer["spots"]["list"]>[0]>["filter"]
>(
  seed.spots,
  "Spot",
  "spot",
  {
    search: (s, t) =>
      s.code.toLowerCase().includes(t) || s.level.toLowerCase().includes(t),
    filter: (s, f) =>
      (f?.locationId ? s.locationId === f.locationId : true) &&
      (f?.status ? s.status === f.status : true) &&
      (f?.type ? s.type === f.type : true),
    sort: {
      code: byString((s) => s.code),
      level: byString((s) => s.level),
    },
    defaultSort: byString((s) => s.code),
  },
  (input, id, now) => ({ id, ...input, createdAt: now, updatedAt: now }),
  (existing, input, now) => ({ ...existing, ...input, updatedAt: now }),
);

// --- Bookings --------------------------------------------------------------

const bookings = new MockCollection<
  Booking,
  Parameters<DataLayer["bookings"]["create"]>[0],
  Parameters<DataLayer["bookings"]["update"]>[1],
  NonNullable<Parameters<DataLayer["bookings"]["list"]>[0]>["filter"]
>(
  seed.bookings,
  "Booking",
  "bkg",
  {
    search: (b, t) =>
      b.reference.toLowerCase().includes(t) ||
      b.vehiclePlate.toLowerCase().includes(t),
    filter: (b, f) =>
      (f?.status ? b.status === f.status : true) &&
      (f?.customerId ? b.customerId === f.customerId : true) &&
      (f?.locationId ? b.locationId === f.locationId : true) &&
      (f?.from ? Date.parse(b.startAt) >= Date.parse(f.from) : true) &&
      (f?.to ? Date.parse(b.startAt) <= Date.parse(f.to) : true),
    sort: {
      reference: byString((b) => b.reference),
      startAt: byDate((b) => b.startAt),
      amount: byNumber((b) => b.amount.amountMinor),
    },
    defaultSort: byDate((b) => b.startAt),
  },
  (input, id, now) => ({
    id,
    reference: `PR-${id.slice(-5).toUpperCase()}`,
    ...input,
    createdAt: now,
    updatedAt: now,
  }),
  (existing, input, now) => ({ ...existing, ...input, updatedAt: now }),
);

// --- Payments --------------------------------------------------------------

const payments = new MockCollection<
  Payment,
  Parameters<DataLayer["payments"]["create"]>[0],
  Parameters<DataLayer["payments"]["update"]>[1],
  NonNullable<Parameters<DataLayer["payments"]["list"]>[0]>["filter"]
>(
  seed.payments,
  "Payment",
  "pay",
  {
    search: (p, t) =>
      p.id.toLowerCase().includes(t) || p.bookingId.toLowerCase().includes(t),
    filter: (p, f) =>
      (f?.status ? p.status === f.status : true) &&
      (f?.method ? p.method === f.method : true) &&
      (f?.customerId ? p.customerId === f.customerId : true) &&
      (f?.bookingId ? p.bookingId === f.bookingId : true),
    sort: {
      amount: byNumber((p) => p.amount.amountMinor),
      createdAt: byDate((p) => p.createdAt),
    },
    defaultSort: byDate((p) => p.createdAt),
  },
  (input, id, now) => ({
    id,
    ...input,
    processedAt: input.status === "paid" ? now : null,
    createdAt: now,
    updatedAt: now,
  }),
  (existing, input, now) => ({ ...existing, ...input, updatedAt: now }),
);

// --- Staff -----------------------------------------------------------------

const staff = new MockCollection<
  Staff,
  Parameters<DataLayer["staff"]["create"]>[0],
  Parameters<DataLayer["staff"]["update"]>[1],
  NonNullable<Parameters<DataLayer["staff"]["list"]>[0]>["filter"]
>(
  seed.staff,
  "Staff",
  "stf",
  {
    search: (s, t) =>
      s.name.toLowerCase().includes(t) || s.email.toLowerCase().includes(t),
    filter: (s, f) =>
      (f?.role ? s.role === f.role : true) &&
      (f?.status ? s.status === f.status : true),
    sort: {
      name: byString((s) => s.name),
      role: byString((s) => s.role),
    },
    defaultSort: byString((s) => s.name),
  },
  (input, id, now) => ({
    id,
    ...input,
    lastActiveAt: null,
    createdAt: now,
    updatedAt: now,
  }),
  (existing, input, now) => ({ ...existing, ...input, updatedAt: now }),
);

// --- Dashboard (read-only aggregate) --------------------------------------

const dashboard: DashboardRepository = {
  async getMetrics(query?: DashboardQuery): Promise<DashboardMetrics> {
    await delay();
    const rangeDays =
      query?.range === "90d" ? 90 : query?.range === "7d" ? 7 : 30;

    const paid = seed.payments.filter((p) => p.status === "paid");
    const revenueMinor = paid.reduce((sum, p) => sum + p.amount.amountMinor, 0);
    const activeCustomers = seed.customers.filter(
      (c) => c.status === "active",
    ).length;
    const totalSpots = seed.locations.reduce((s, l) => s + l.totalSpots, 0);
    const available = seed.locations.reduce((s, l) => s + l.availableSpots, 0);
    const occupancyRate =
      totalSpots > 0 ? (totalSpots - available) / totalSpots : 0;

    const buckets = Math.min(rangeDays, 12);
    const revenueSeries = Array.from({ length: buckets }, (_, i) => ({
      label: `D${i + 1}`,
      value: Math.round((revenueMinor / buckets) * (0.6 + (i % 5) * 0.16)),
    }));
    const bookingsSeries = Array.from({ length: buckets }, (_, i) => ({
      label: `D${i + 1}`,
      value: 8 + ((i * 3) % 14),
    }));

    const recentBookings = [...seed.bookings]
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, 6);

    return {
      totals: {
        revenue: { amountMinor: revenueMinor, currency: "USD" },
        bookings: seed.bookings.length,
        activeCustomers,
        occupancyRate,
      },
      deltas: {
        revenue: 0.124,
        bookings: 0.083,
        activeCustomers: -0.021,
        occupancyRate: 0.045,
      },
      revenueSeries,
      bookingsSeries,
      recentBookings,
    };
  },
};

export const mockDataLayer: DataLayer = {
  customers,
  locations,
  spots,
  bookings,
  payments,
  staff,
  dashboard,
};
