import type {
  Booking,
  Customer,
  ParkingLocation,
  ParkingSpot,
  Payment,
  Staff,
} from "@/lib/data/types";

/**
 * Deterministic seed data. Timestamps are anchored to a fixed base date so the
 * dataset is stable across reloads (no Math.random / Date.now here). The mock
 * store clones these arrays at startup, so mutations never touch the seed.
 */

const BASE = Date.parse("2026-07-20T09:00:00.000Z");
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** ISO string `days`/`hours` offset from the fixed base. */
function at(days: number, hours = 0): string {
  return new Date(BASE + days * DAY + hours * HOUR).toISOString();
}

// --- Locations -------------------------------------------------------------

export const locations: ParkingLocation[] = [
  {
    id: "loc_1",
    name: "Downtown Central Garage",
    address: "120 Market St",
    city: "San Francisco",
    status: "open",
    totalSpots: 240,
    availableSpots: 58,
    hourlyRate: { amountMinor: 450, currency: "USD" },
    createdAt: at(-120),
    updatedAt: at(-2),
  },
  {
    id: "loc_2",
    name: "Airport Long-Stay P3",
    address: "1 Airport Blvd",
    city: "San Francisco",
    status: "open",
    totalSpots: 800,
    availableSpots: 213,
    hourlyRate: { amountMinor: 300, currency: "USD" },
    createdAt: at(-118),
    updatedAt: at(-1),
  },
  {
    id: "loc_3",
    name: "Bayview Plaza Lot",
    address: "88 Evans Ave",
    city: "San Francisco",
    status: "maintenance",
    totalSpots: 90,
    availableSpots: 0,
    hourlyRate: { amountMinor: 350, currency: "USD" },
    createdAt: at(-90),
    updatedAt: at(-4),
  },
  {
    id: "loc_4",
    name: "Mission District Structure",
    address: "2500 Mission St",
    city: "San Francisco",
    status: "open",
    totalSpots: 160,
    availableSpots: 24,
    hourlyRate: { amountMinor: 400, currency: "USD" },
    createdAt: at(-75),
    updatedAt: at(-3),
  },
  {
    id: "loc_5",
    name: "Oakland City Center",
    address: "1200 Broadway",
    city: "Oakland",
    status: "open",
    totalSpots: 320,
    availableSpots: 141,
    hourlyRate: { amountMinor: 375, currency: "USD" },
    createdAt: at(-60),
    updatedAt: at(-1),
  },
  {
    id: "loc_6",
    name: "Berkeley Marina Lot",
    address: "201 University Ave",
    city: "Berkeley",
    status: "closed",
    totalSpots: 110,
    availableSpots: 0,
    hourlyRate: { amountMinor: 300, currency: "USD" },
    createdAt: at(-45),
    updatedAt: at(-10),
  },
];

// --- Spots -----------------------------------------------------------------

const SPOT_TYPES = [
  "standard",
  "compact",
  "accessible",
  "ev_charging",
] as const;
const SPOT_STATUSES = [
  "available",
  "occupied",
  "reserved",
  "out_of_service",
] as const;

export const spots: ParkingSpot[] = Array.from({ length: 48 }, (_, i) => {
  const location = locations[i % locations.length]!;
  const level = `L${(i % 3) + 1}`;
  return {
    id: `spot_${i + 1}`,
    locationId: location.id,
    code: `${level}-${String((i % 40) + 1).padStart(3, "0")}`,
    type: SPOT_TYPES[i % SPOT_TYPES.length]!,
    status: SPOT_STATUSES[i % SPOT_STATUSES.length]!,
    level,
    createdAt: at(-100 + i),
    updatedAt: at(-1),
  };
});

// --- Customers -------------------------------------------------------------

const CUSTOMER_NAMES = [
  "Ava Thompson",
  "Liam Nguyen",
  "Sofia Martinez",
  "Noah Patel",
  "Emma Johnson",
  "Oliver Brown",
  "Mia Garcia",
  "Lucas Kim",
  "Isabella Rossi",
  "Ethan Walker",
  "Amara Okafor",
  "Daniel Cohen",
  "Priya Sharma",
  "James Wilson",
];

export const customers: Customer[] = CUSTOMER_NAMES.map((name, i) => {
  const handle = name.toLowerCase().replace(/[^a-z]+/g, ".");
  return {
    id: `cus_${i + 1}`,
    name,
    email: `${handle}@example.com`,
    phone: i % 4 === 0 ? null : `+1415555${String(1000 + i).slice(-4)}`,
    status: i % 7 === 0 ? "suspended" : i % 5 === 0 ? "inactive" : "active",
    vehicleCount: (i % 3) + 1,
    createdAt: at(-80 + i * 3),
    updatedAt: at(-i),
  };
});

// --- Bookings --------------------------------------------------------------

const BOOKING_STATUSES = [
  "confirmed",
  "active",
  "completed",
  "pending",
  "cancelled",
] as const;

export const bookings: Booking[] = Array.from({ length: 22 }, (_, i) => {
  const customer = customers[i % customers.length]!;
  const location = locations[i % locations.length]!;
  const spot = spots[i % spots.length]!;
  const status = BOOKING_STATUSES[i % BOOKING_STATUSES.length]!;
  const startDay = -10 + i;
  const durationHrs = (i % 6) + 1;
  const amountMinor = location.hourlyRate.amountMinor * durationHrs;
  return {
    id: `bkg_${i + 1}`,
    reference: `PR-${String(10000 + i)}`,
    customerId: customer.id,
    locationId: location.id,
    spotId: status === "pending" ? null : spot.id,
    status,
    startAt: at(startDay, 8),
    endAt: at(startDay, 8 + durationHrs),
    vehiclePlate: `${7 + (i % 3)}ABC${100 + i}`,
    amount: { amountMinor, currency: "USD" },
    createdAt: at(startDay - 1),
    updatedAt: at(startDay),
  };
});

// --- Payments --------------------------------------------------------------

const PAYMENT_METHODS = ["card", "wallet", "cash"] as const;

export const payments: Payment[] = bookings
  .filter((b) => b.status !== "pending" && b.status !== "cancelled")
  .map((b, i) => {
    const status = i % 8 === 0 ? "failed" : i % 11 === 0 ? "refunded" : "paid";
    return {
      id: `pay_${i + 1}`,
      bookingId: b.id,
      customerId: b.customerId,
      amount: b.amount,
      status,
      method: PAYMENT_METHODS[i % PAYMENT_METHODS.length]!,
      processedAt: status === "paid" ? b.updatedAt : null,
      createdAt: b.createdAt,
      updatedAt: b.updatedAt,
    };
  });

// --- Staff -----------------------------------------------------------------

export const staff: Staff[] = [
  {
    id: "stf_1",
    name: "Grace Adekunle",
    email: "grace.adekunle@parkandrelax.com",
    role: "super_admin",
    status: "active",
    locationIds: [],
    lastActiveAt: at(0, -1),
    createdAt: at(-200),
    updatedAt: at(0),
  },
  {
    id: "stf_2",
    name: "Marcus Lee",
    email: "marcus.lee@parkandrelax.com",
    role: "manager",
    status: "active",
    locationIds: ["loc_1", "loc_4"],
    lastActiveAt: at(-1),
    createdAt: at(-150),
    updatedAt: at(-1),
  },
  {
    id: "stf_3",
    name: "Fatima Zahra",
    email: "fatima.zahra@parkandrelax.com",
    role: "operator",
    status: "active",
    locationIds: ["loc_2"],
    lastActiveAt: at(-2),
    createdAt: at(-120),
    updatedAt: at(-2),
  },
  {
    id: "stf_4",
    name: "Tom Becker",
    email: "tom.becker@parkandrelax.com",
    role: "support",
    status: "invited",
    locationIds: [],
    lastActiveAt: null,
    createdAt: at(-5),
    updatedAt: at(-5),
  },
  {
    id: "stf_5",
    name: "Nadia Petrova",
    email: "nadia.petrova@parkandrelax.com",
    role: "operator",
    status: "disabled",
    locationIds: ["loc_5"],
    lastActiveAt: at(-30),
    createdAt: at(-90),
    updatedAt: at(-30),
  },
];
