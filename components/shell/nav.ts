import type { IconName } from "@/components/ui/icon";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}
export interface NavGroup {
  group: string;
  items: NavItem[];
}

/** Sidebar navigation, grouped exactly as the design's `nav`. */
export const NAV: NavGroup[] = [
  {
    group: "Overview",
    items: [{ href: "/dashboard", label: "Dashboard", icon: "grid" }],
  },
  {
    group: "Operations",
    items: [
      { href: "/users", label: "Users", icon: "users" },
      { href: "/hosts", label: "Hosts", icon: "building" },
      { href: "/listings", label: "Listings", icon: "pin" },
      { href: "/bookings", label: "Bookings", icon: "ticket" },
    ],
  },
  {
    group: "Finance",
    items: [
      { href: "/payments", label: "Payments", icon: "card" },
      { href: "/promo-codes", label: "Promo codes", icon: "tag" },
    ],
  },
  {
    group: "Content",
    items: [
      { href: "/reviews", label: "Reviews", icon: "star" },
      { href: "/marketing", label: "Marketing", icon: "megaphone" },
      { href: "/content", label: "Pages & help", icon: "book" },
    ],
  },
  {
    group: "Insights",
    items: [
      { href: "/reports", label: "Reports", icon: "chart" },
      { href: "/audit-log", label: "Audit log", icon: "shield" },
    ],
  },
  {
    group: "Administration",
    items: [
      { href: "/team", label: "Team & roles", icon: "key" },
      { href: "/platform", label: "Platform settings", icon: "settings" },
    ],
  },
];
