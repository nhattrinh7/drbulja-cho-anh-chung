import type { SiteLocale } from "./locale";

/** The WordPress article header uses a short Date label instead of Published. */
export const legacyDetailDateLabel: Readonly<Record<SiteLocale, string>> = {
  en: "Date",
  fr: "Date",
  de: "Datum",
  es: "Fecha",
  ja: "日付",
  ko: "날짜",
  zh: "日期",
};


/** WordPress-origin article footer vocabulary, translated for each site locale. */
export const legacyDetailCopy: Readonly<Record<SiteLocale, {
  topics: string;
  otherPosts: string;
  shareFacebook: string;
  shareX: string;
  shareLinkedIn: string;
  unavailableDownload: string;
}>> = {
  en: { topics: "You may consider:", otherPosts: "Other Posts", shareFacebook: "Share", shareX: "Tweet", shareLinkedIn: "Share", unavailableDownload: "Document is not available" },
  fr: { topics: "À découvrir :", otherPosts: "Autres articles", shareFacebook: "Partager", shareX: "Publier", shareLinkedIn: "Partager", unavailableDownload: "Document indisponible" },
  de: { topics: "Weitere Themen:", otherPosts: "Weitere Beiträge", shareFacebook: "Teilen", shareX: "Posten", shareLinkedIn: "Teilen", unavailableDownload: "Dokument nicht verfügbar" },
  es: { topics: "También te puede interesar:", otherPosts: "Otras publicaciones", shareFacebook: "Compartir", shareX: "Publicar", shareLinkedIn: "Compartir", unavailableDownload: "Documento no disponible" },
  ja: { topics: "関連トピック：", otherPosts: "その他の記事", shareFacebook: "共有", shareX: "投稿", shareLinkedIn: "共有", unavailableDownload: "資料を利用できません" },
  ko: { topics: "관련 주제:", otherPosts: "다른 게시물", shareFacebook: "공유", shareX: "게시", shareLinkedIn: "공유", unavailableDownload: "문서를 이용할 수 없습니다" },
  zh: { topics: "您可能感兴趣：", otherPosts: "其他文章", shareFacebook: "分享", shareX: "发布", shareLinkedIn: "分享", unavailableDownload: "暂无可下载文档" },
};
