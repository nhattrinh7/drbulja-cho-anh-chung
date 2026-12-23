import type { MediaValue } from "emdash";

export interface ServiceTermLink { label: string; href: string }
export interface ServiceView {
  title: string;
  href: string;
  excerpt?: string | null;
  image?: MediaValue | string | null;
  lines?: readonly ServiceTermLink[];
  tags?: readonly ServiceTermLink[];
  date?: string | null;
}
