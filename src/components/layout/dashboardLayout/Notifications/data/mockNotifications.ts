import { INotification } from "@/src/types/notification";

const hoursAgo = (h: number) => new Date(Date.UTC(2026, 11, 8, 12) - h * 3_600_000).toISOString();

export const SEED_NOTIFICATIONS: INotification[] = [
  {
    id: "ntf-1",
    title: "Supplier request issued",
    message: "Proto cmt WS with SMS was issued to Texeurop (BD) Ltd.",
    kind: "success",
    source: "Supplier Request",
    href: "/admin/product-development/2027-main/men/t-shirts/212632?tab=Supplier%20Request",
    read: false,
    createdAt: hoursAgo(1),
  },
  {
    id: "ntf-2",
    title: "New customer claim",
    message: "Design Change was reported on style 212632.",
    kind: "warning",
    source: "Issues",
    href: "/admin/product-development/2027-main/men/t-shirts/212632?tab=Issues",
    read: false,
    createdAt: hoursAgo(5),
  },
  {
    id: "ntf-3",
    title: "Material approved",
    message: "FA-CK-1245002 Cotton Jersey 180gsm is now Approved.",
    kind: "info",
    source: "Material",
    href: "/admin/product-development/material",
    read: true,
    createdAt: hoursAgo(26),
  },
];
