import { IconPackageExport, IconSquarePlus, IconZoomQuestion } from "@tabler/icons-react";
import type { PathSegment } from "@/components/Path";
import type { NavItem } from "@/components/navigation";
import samplePhoto from "./sample-photo.svg";

export { samplePhoto };

const day = 24 * 60 * 60 * 1000;

export function daysAgo(days: number): Date {
  return new Date(Date.now() - days * day);
}

export const sampleViews: NavItem[] = [
  { name: "Out", to: "/views/out", count: 2, icon: IconPackageExport },
  { name: "Missing", to: "/views/missing", count: 1, icon: IconZoomQuestion },
  { name: "Recently added", to: "/views/recently-added", count: 9, icon: IconSquarePlus },
];

export const binPath: PathSegment[] = [
  { name: "Garage", to: "/design" },
  { name: "Shelf 2", to: "/design" },
  { name: "Network cables", to: "/design" },
];

export const shelfPath: PathSegment[] = binPath.slice(0, 2);
