import type { PortableTextBlock } from "emdash";
import type { LocaleLinkData, NavigationItemData } from "@components/navigation";
import type { SiteLocale } from "@site/config/locale";

export interface SiteShellIdentity {
  siteTitle: string;
  siteTagline: string;
  siteLogo: { url?: string; alt?: string } | null;
}

export interface SiteHeaderLabels {
  home: string;
  openMenu: string;
  primaryNavigation: string;
  searchPlaceholder: string;
  languageNavigation: string;
}

export interface SiteFooterLabels {
  home: string;
  footerNavigation: string;
  languageNavigation: string;
}

export interface LocalizedContentWidgetData {
  id: string;
  type: "content";
  title: string;
  content: PortableTextBlock[];
}
export interface LocalizedMenuWidgetData {
  id: string;
  type: "menu";
  title: string;
  items: NavigationItemData[];
}
export type LocalizedWidgetData = LocalizedContentWidgetData | LocalizedMenuWidgetData;

export interface SiteHeaderProps {
  locale: SiteLocale;
  identity: SiteShellIdentity;
  items?: NavigationItemData[] | null;
  currentPath?: string;
  homeHref: string;
  contactHref: string;
  searchHref: string;
  labels: SiteHeaderLabels;
  searchApiHref: string;
  localeLinks?: readonly LocaleLinkData[] | null;
  menuAvailable?: boolean;
  menuSupplementedCount?: number;
  menuCmsCount?: number;
}

export interface SiteFooterProps {
  locale: SiteLocale;
  identity: SiteShellIdentity;
  items?: NavigationItemData[] | null;
  widgets?: readonly LocalizedWidgetData[] | null;
  currentPath?: string;
  homeHref: string;
  contactHref: string;
  contactEmail: string;
  labels: SiteFooterLabels;
  localeLinks?: readonly LocaleLinkData[] | null;
  menuAvailable?: boolean;
}
