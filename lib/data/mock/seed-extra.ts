import type {
  Banner,
  Booking,
  ContentPage,
  EmailTemplate,
  PlatformSettings,
  PublishedListing,
  PushCampaign,
  ReconciliationRow,
  SavedReport,
  Transaction,
} from "@/lib/data/types";

/**
 * Seed data for the admin capabilities required by the product spec
 * (`park-and-relax/WEB_SPEC.md` §9) that the design reference doesn't draw:
 * disputes, reconciliation, saved reports, marketing, content, platform
 * settings. Kept apart from `seed.ts`, which is transcribed from the design.
 */

const G = {
  blue: "linear-gradient(135deg,#0A84FF,#1D4ED8)",
  orange: "linear-gradient(135deg,#FB923C,#C2410C)",
} as const;

/** Host + start date for the design's bookings (keyed by ref). */
export const bookingMeta: Record<string, { host: string; date: string }> = {
  "PR-4827": { host: "CityPark Group", date: "2026-05-13" },
  "PR-4826": { host: "Riverside Wharf", date: "2026-05-17" },
  "PR-4811": { host: "JetPark Ltd", date: "2026-05-11" },
  "PR-4799": { host: "CityPark Group", date: "2026-05-05" },
};

export const extraBookings: Booking[] = [
  {
    ref: "PR-4790",
    initials: "MO",
    driver: "Michael Owusu",
    color: G.orange,
    space: "Waterloo Arches",
    time: "02 May · 08–17",
    status: "Disputed",
    kind: "orange",
    amount: "£27.50",
    host: "CityPark Group",
    date: "2026-05-02",
  },
];

export const extraTransactions: Partial<Transaction>[] = [
  {
    stripeId: "pi_3PqA1x2eZvKYlo2C0aB9921",
    bookingRef: "PR-4827",
    fee: "£1.79",
    payoutStatus: "Pending",
    refunded: "£0.00",
    date: "2026-05-13",
  },
  {
    stripeId: "pi_3PqA0s2eZvKYlo2C1mF9920",
    bookingRef: "—",
    fee: "£0.00",
    payoutStatus: "—",
    refunded: "£0.00",
    date: "2026-05-12",
  },
  {
    stripeId: "pi_3Pp9Zq2eZvKYlo2C0Kd9918",
    bookingRef: "PR-4811",
    fee: "£1.05",
    payoutStatus: "—",
    refunded: "£7.00",
    date: "2026-05-11",
    mismatch: true,
  },
  {
    stripeId: "pi_3Pp8Yd2eZvKYlo2C2Lr9915",
    bookingRef: "PR-4790",
    fee: "£2.10",
    payoutStatus: "—",
    refunded: "£0.00",
    date: "2026-05-02",
  },
];

export const reconciliation: ReconciliationRow[] = [
  {
    id: "rc1",
    txn: "#T-9918",
    stripeId: "pi_3Pp9Zq2eZvKYlo2C0Kd9918",
    ledgerAmount: "−£7.00",
    stripeAmount: "−£5.95",
    issue: "Refund amount differs (fee not reversed)",
    resolved: false,
  },
  {
    id: "rc2",
    txn: "#T-9902",
    stripeId: "pi_3Pp1Qa2eZvKYlo2C0Zz9902",
    ledgerAmount: "£18.00",
    stripeAmount: "—",
    issue: "Charge missing in Stripe (webhook not received)",
    resolved: false,
  },
];

export const suspendedListings: PublishedListing[] = [
  {
    id: "sl1",
    space: "Old Kent Road Garage",
    host: "S. Bello",
    price: "£1.80/hr",
    rating: 3.9,
    status: "Suspended",
    address: "412 Old Kent Rd, London SE1",
    reason: "Repeated access complaints",
  },
];

export const rejectedListings: PublishedListing[] = [];

export const listingAddresses: Record<string, string> = {
  pl1: "Hatton Cross, Hounslow TW6",
  pl2: "Kew Green, Richmond TW9",
  pl3: "Bath Rd, Hounslow TW6",
};

export const savedReports: SavedReport[] = [
  {
    id: "revenue-by-region",
    title: "Revenue by region",
    description: "Gross booking value split by operating city",
    columns: ["Region", "Bookings", "GMV", "Commission"],
    rows: [
      ["London", 2840, "£38,120", "£5,718"],
      ["Manchester", 412, "£5,240", "£786"],
      ["Birmingham", 288, "£3,410", "£512"],
      ["Bristol", 96, "£1,440", "£216"],
    ],
    chart: [
      { label: "London", value: 38120 },
      { label: "Manchester", value: 5240 },
      { label: "Birmingham", value: 3410 },
      { label: "Bristol", value: 1440 },
    ],
  },
  {
    id: "top-hosts",
    title: "Top hosts",
    description: "Hosts ranked by earnings this period",
    columns: ["Host", "Spaces", "Bookings", "Earnings", "Rating"],
    rows: [
      ["CityPark Group", 14, 1204, "£4,820", "4.9"],
      ["Riverside Wharf", 6, 388, "£1,240", "4.7"],
      ["S. Bello", 2, 96, "£380", "4.8"],
      ["JetPark Ltd", 3, 41, "£312", "4.6"],
    ],
    chart: [
      { label: "CityPark", value: 4820 },
      { label: "Riverside", value: 1240 },
      { label: "S. Bello", value: 380 },
      { label: "JetPark", value: 312 },
    ],
  },
  {
    id: "booking-funnel",
    title: "Booking funnel",
    description: "Search → view → checkout → paid conversion",
    columns: ["Step", "Sessions", "Conversion"],
    rows: [
      ["Searched", 48210, "100%"],
      ["Viewed a space", 21940, "45.5%"],
      ["Started checkout", 6120, "12.7%"],
      ["Paid", 3636, "7.5%"],
    ],
    chart: [
      { label: "Search", value: 48210 },
      { label: "View", value: 21940 },
      { label: "Checkout", value: 6120 },
      { label: "Paid", value: 3636 },
    ],
  },
  {
    id: "cancellation-reasons",
    title: "Cancellation reasons",
    description: "Why bookings were cancelled this period",
    columns: ["Reason", "Count", "Share"],
    rows: [
      ["Plans changed", 34, "44.7%"],
      ["Found cheaper parking", 18, "23.7%"],
      ["Host cancelled", 12, "15.8%"],
      ["Access problem", 8, "10.5%"],
      ["Other", 4, "5.3%"],
    ],
    chart: [
      { label: "Plans", value: 34 },
      { label: "Cheaper", value: 18 },
      { label: "Host", value: 12 },
      { label: "Access", value: 8 },
      { label: "Other", value: 4 },
    ],
  },
];

export const campaigns: PushCampaign[] = [
  {
    id: "pc1",
    title: "Summer is here ☀️",
    body: "Save 20% on airport parking with SUMMER20.",
    deepLink: "parkandrelax://promo/SUMMER20",
    audience: "All drivers",
    status: "Sent",
    sendAt: "01 May · 09:00",
    reach: 6240,
  },
  {
    id: "pc2",
    title: "Heading to Heathrow?",
    body: "Book T5 Secure now — spaces go fast on bank holidays.",
    deepLink: "parkandrelax://space/pl1",
    audience: "Drivers · London",
    status: "Scheduled",
    sendAt: "24 May · 08:00",
  },
];

export const emailTemplates: EmailTemplate[] = [
  {
    id: "et1",
    name: "Booking confirmation",
    postmarkAlias: "booking-confirmed",
    variables: ["driver_name", "space_name", "start_time", "end_time", "ref"],
    lastSent: "Today · 14:02",
  },
  {
    id: "et2",
    name: "Host payout sent",
    postmarkAlias: "payout-sent",
    variables: ["host_name", "amount", "arrival_date"],
    lastSent: "01 May",
  },
  {
    id: "et3",
    name: "Monthly newsletter",
    postmarkAlias: "newsletter",
    variables: ["first_name", "featured_spaces", "promo_code"],
    lastSent: "01 May",
  },
];

export const banners: Banner[] = [
  {
    id: "b1",
    title: "20% off summer trips",
    subtitle: "Use SUMMER20 at checkout",
    img: "https://images.unsplash.com/photo-1506521781263-d8422e82f27a?auto=format&fit=crop&w=420&q=70",
    link: "parkandrelax://promo/SUMMER20",
    active: true,
  },
  {
    id: "b2",
    title: "Become a host",
    subtitle: "Earn from your empty driveway",
    img: "https://images.unsplash.com/photo-1470224114660-3f6686c562eb?auto=format&fit=crop&w=420&q=70",
    link: "parkandrelax://host/onboard",
    active: false,
  },
];

const TERMS = `# Terms & Conditions

Last updated: 1 May 2026

## 1. Who we are
Park & Relax Ltd operates a marketplace connecting drivers with hosts.

## 2. Bookings
A booking is confirmed once payment succeeds. Cancellations more than
24 hours before the start time are refunded in full.`;

export const contentPages: ContentPage[] = [
  {
    id: "c1",
    slug: "terms",
    title: "Terms & Conditions",
    kind: "Legal",
    status: "Published",
    body: TERMS,
    updated: "01 May 2026",
    revisions: [
      {
        id: "c1r2",
        body: TERMS,
        author: "S. Admin",
        at: "01 May 2026 · 10:14",
        status: "Published",
      },
      {
        id: "c1r1",
        body: TERMS.replace("24 hours", "48 hours"),
        author: "S. Admin",
        at: "12 Jan 2026 · 16:40",
        status: "Published",
      },
    ],
  },
  {
    id: "c2",
    slug: "privacy",
    title: "Privacy Policy",
    kind: "Legal",
    status: "Published",
    body: "# Privacy Policy\n\nWe process your data under UK GDPR. You can request an export or deletion at any time from Settings → Privacy.",
    updated: "01 May 2026",
    revisions: [],
  },
  {
    id: "c3",
    slug: "faq",
    title: "Frequently asked questions",
    kind: "FAQ",
    status: "Published",
    body: "## How do I get into the car park?\nUse the QR code in your booking.\n\n## Can I extend my booking?\nYes — from the booking screen, if the space is free.",
    updated: "20 Apr 2026",
    revisions: [],
  },
  {
    id: "c4",
    slug: "help/host-payouts",
    title: "When do hosts get paid?",
    kind: "Help article",
    status: "Draft",
    body: "Payouts are sent every Monday via Stripe Connect and arrive in 1–2 business days.",
    updated: "Yesterday",
    revisions: [],
  },
];

export const platformSettings: PlatformSettings = {
  feePercent: 15,
  regions: [
    { id: "rg1", city: "London", active: true },
    { id: "rg2", city: "Manchester", active: true },
    { id: "rg3", city: "Birmingham", active: true },
    { id: "rg4", city: "Bristol", active: false },
    { id: "rg5", city: "Edinburgh", active: false },
  ],
  pricing: {
    minHourly: "1.00",
    maxHourly: "25.00",
    defaultDailyCap: "40.00",
    cancellationWindowHours: 24,
  },
  flags: [
    {
      key: "new_bookings",
      label: "Accept new bookings",
      description: "Kill switch — stops all new checkouts platform-wide",
      enabled: true,
    },
    {
      key: "host_signups",
      label: "Host sign-ups",
      description: "Allow new hosts to start onboarding",
      enabled: true,
    },
    {
      key: "wallet_topups",
      label: "Wallet top-ups",
      description: "Let drivers add funds to their wallet",
      enabled: true,
    },
    {
      key: "instant_payouts",
      label: "Instant payouts",
      description: "Hosts can request same-day payouts (Stripe fee applies)",
      enabled: false,
    },
  ],
  stripe: {
    accountId: "acct_1PqA0s2eZvKYlo2C",
    mode: "Test",
    payoutSchedule: "Weekly · Monday",
    connectedHosts: 312,
  },
};
