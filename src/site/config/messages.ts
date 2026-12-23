import type { SiteLocale } from "./locale";

/**
 * Platform-owned UI vocabulary.
 *
 * CMS-managed content (entry titles/body, taxonomy labels, menu labels and
 * marketing copy stored in EmDash) does not belong here. This contract only
 * covers labels and fallback copy owned by the public presentation layer.
 */
export interface SiteMessages {
	common: { untitled: string };
	sharing: { group: string; facebook: string; x: string; linkedin: string };
	shell: {
		skip: string;
		home: string;
		openMenu: string;
		primary: string;
		footer: string;
		searchPlaceholder: string;
		language: string;
		localeNames: Record<SiteLocale, string>;
	};
	posts: {
		eyebrow: string; title: string; description: string; topicsNavigation: string;
		all: string; empty: string; firstPage: string; nextPage: string; pagination: string;
		breadcrumbs: string; author: string; published: string; readingTime: string;
		readingTimeUnit: string; category: string; tags: string; inThisPost: string;
		tocLabel: string; readNext: string; latestPosts: string; downloadHere: string; comments: string;
	};
	products: {
		eyebrow: string; title: string; description: string; typesNavigation: string;
		all: string; empty: string; firstPage: string; nextPage: string; pagination: string;
		breadcrumbs: string; type: string; tags: string; viewDetails: string; imageViewer: string;
		openLargeImage: (title: string) => string; lightboxClose: string; lightboxPrevious: string;
		lightboxNext: string; inThisProduct: string; tocLabel: string; viewAll: string;
		galleryTitle: string; discoverMore: string; relatedProducts: string; downloadHere: string;
	};
	pages: { breadcrumbs: string; inThisPage: string; tocLabel: string };
	taxonomy: {
		all: string; posts: string; products: string; services: string; firstPage: string; nextPage: string;
		category: {
			kind: string; itemSingular: string; itemPlural: string; title: (label: string) => string;
			description: (label: string) => string; empty: string; pagination: string;
		};
		tag: {
			kind: string; itemSingular: string; itemPlural: string; title: (label: string) => string;
			description: (label: string) => string; empty: string; postPagination: string;
			productPagination: string; servicePagination: string;
		};
		type: {
			kind: string; itemSingular: string; itemPlural: string; title: (label: string) => string;
			description: (label: string) => string; empty: string; pagination: string; navigation: string;
		};
	};
	search: {
		title: string; titleWithQuery: (query: string) => string; description: string; summary: string;
		placeholder: string; submit: string; noResults: (query: string) => string;
		results: (count: number, query: string) => string; untitled: string; hint: string;
		collections: { posts: string; pages: string; products: string; services: string };
	};
	home: {
		heroTitle: string; viewSolutions: string; readKnowledge: string; productsEyebrow: string;
		productsTitle: string; productsSummary: string; allSolutions: string; aboutEyebrow: string;
		learnMore: string; postsEyebrow: string; postsTitle: string; postsSummary: string;
		allPosts: string; featuredPosts: string; openPost: string; exploreEyebrow: string;
		exploreTitle: string; exploreSummary: string; taxonomyNavigation: string;
		categoriesTab: string; typesTab: string; tagsTab: string;
	};
	notFound: { title: string; summary: string; home: string };
}

const LOCALE_NAMES: Record<SiteLocale, string> = {
	en: "English",
	fr: "Français",
	de: "Deutsch",
	es: "Español",
	ja: "日本語",
	ko: "한국어",
	zh: "简体中文",
};

const MESSAGES = {
	en: {
		common: { untitled: "Untitled" },
		sharing: { group: "Share", facebook: "Share on Facebook", x: "Share on X", linkedin: "Share on LinkedIn" },
		shell: { skip: "Skip navigation", home: "Home", openMenu: "Open menu", primary: "Primary navigation", footer: "Footer navigation", searchPlaceholder: "Search...", language: "Language", localeNames: LOCALE_NAMES },
		posts: {
			eyebrow: "Insights", title: "Posts", description: "Articles, guides, and perspectives organized by topic so you can find the content you need.", topicsNavigation: "Post topics", all: "All", empty: "No posts yet.", firstPage: "First page", nextPage: "Next page", pagination: "Post pagination", breadcrumbs: "Post breadcrumbs", author: "Author", published: "Published", readingTime: "Reading time", readingTimeUnit: "min", category: "Topic", tags: "Tags", inThisPost: "In this post", tocLabel: "Post table of contents", readNext: "Read next", latestPosts: "More from this topic", downloadHere: "DOWNLOAD HERE", comments: "Comments",
		},
		products: {
			eyebrow: "Solutions", title: "Products", description: "Explore products and solution groups built for different website needs.", typesNavigation: "Product types", all: "All", empty: "No products yet.", firstPage: "First page", nextPage: "Next page", pagination: "Product pagination", breadcrumbs: "Product breadcrumbs", type: "Type", tags: "Tags", viewDetails: "View details", imageViewer: "Product image viewer", openLargeImage: (title) => `Open larger image: ${title}`, lightboxClose: "Close", lightboxPrevious: "Previous image", lightboxNext: "Next image", inThisProduct: "In this product", tocLabel: "Product table of contents", viewAll: "View all products", galleryTitle: "Product images", discoverMore: "Explore more", relatedProducts: "Related products", downloadHere: "DOWNLOAD HERE",
		},
		pages: { breadcrumbs: "Page breadcrumbs", inThisPage: "On this page", tocLabel: "Page table of contents" },
		taxonomy: {
			all: "All", posts: "Posts", products: "Products", services: "Services", firstPage: "First page", nextPage: "Next page",
			category: { kind: "Category", itemSingular: "post", itemPlural: "posts", title: (label) => `${label} — Posts`, description: (label) => `Posts in ${label}`, empty: "No posts in this category yet.", pagination: "Category post pagination" },
			tag: { kind: "Tag", itemSingular: "item", itemPlural: "items", title: (label) => `${label} — Tag`, description: (label) => `Content tagged ${label}`, empty: "No content with this tag yet.", postPagination: "Tagged post pagination", productPagination: "Tagged product pagination", servicePagination: "Tagged service pagination" },
			type: { kind: "Type", itemSingular: "product", itemPlural: "products", title: (label) => `${label} — Products`, description: (label) => `Products in ${label}`, empty: "No products in this type yet.", pagination: "Product type pagination", navigation: "Product types" },
		},
		search: {
			title: "Search", titleWithQuery: (query) => `Search: ${query}`, description: "Search website content", summary: "Search posts, pages, products, and services.", placeholder: "Enter keywords...", submit: "Search", noResults: (query) => `No results found for “${query}”.`, results: (count, query) => `${count} ${count === 1 ? "result" : "results"} for “${query}”.`, untitled: "Untitled", hint: "Enter keywords to start searching.", collections: { posts: "Posts", pages: "Pages", products: "Products", services: "Services" },
		},
		home: {
			heroTitle: "Websites, content, and digital operations for businesses.", viewSolutions: "View solutions", readKnowledge: "Read insights", productsEyebrow: "Solutions", productsTitle: "Choose the right capability for what you need now.", productsSummary: "Websites, infrastructure, and operational layers can start independently and expand as real needs emerge.", allSolutions: "View all solutions", aboutEyebrow: "About us", learnMore: "Learn more", postsEyebrow: "Insights", postsTitle: "Build and operate better websites.", postsSummary: "Recent posts come directly from the content system while preserving each post's metadata, author, publication date, and classification.", allPosts: "View all posts", featuredPosts: "Featured posts", openPost: "Open post", exploreEyebrow: "Explore", exploreTitle: "Find content by the topics you care about.", exploreSummary: "Posts, products, and tags are organized independently while remaining discoverable from one place.", taxonomyNavigation: "Content classification", categoriesTab: "Topics", typesTab: "Product types", tagsTab: "Tags",
		},
		notFound: { title: "Page not found", summary: "The address you opened does not exist or the content has moved.", home: "Back to home" },
	},
	fr: {
		common: { untitled: "Sans titre" },
		sharing: { group: "Partager", facebook: "Partager sur Facebook", x: "Partager sur X", linkedin: "Partager sur LinkedIn" },
		shell: { skip: "Ignorer la navigation", home: "Accueil", openMenu: "Ouvrir le menu", primary: "Navigation principale", footer: "Navigation de pied de page", searchPlaceholder: "Rechercher...", language: "Langue", localeNames: LOCALE_NAMES },
		posts: {
			eyebrow: "Analyses", title: "Articles", description: "Articles, guides et points de vue classés par sujet pour trouver rapidement le contenu dont vous avez besoin.", topicsNavigation: "Sujets des articles", all: "Tous", empty: "Aucun article pour le moment.", firstPage: "Première page", nextPage: "Page suivante", pagination: "Pagination des articles", breadcrumbs: "Fil d’Ariane de l’article", author: "Auteur", published: "Publié", readingTime: "Temps de lecture", readingTimeUnit: "min", category: "Sujet", tags: "Étiquettes", inThisPost: "Dans cet article", tocLabel: "Sommaire de l’article", readNext: "Lire la suite", latestPosts: "Plus sur ce sujet", downloadHere: "TÉLÉCHARGER ICI", comments: "Commentaires",
		},
		products: {
			eyebrow: "Solutions", title: "Produits", description: "Découvrez des produits et groupes de solutions conçus pour différents besoins web.", typesNavigation: "Types de produits", all: "Tous", empty: "Aucun produit pour le moment.", firstPage: "Première page", nextPage: "Page suivante", pagination: "Pagination des produits", breadcrumbs: "Fil d’Ariane du produit", type: "Type", tags: "Étiquettes", viewDetails: "Voir les détails", imageViewer: "Visionneuse d’images du produit", openLargeImage: (title) => `Ouvrir l’image en grand : ${title}`, lightboxClose: "Fermer", lightboxPrevious: "Image précédente", lightboxNext: "Image suivante", inThisProduct: "Dans ce produit", tocLabel: "Sommaire du produit", viewAll: "Voir tous les produits", galleryTitle: "Images du produit", discoverMore: "Découvrir plus", relatedProducts: "Produits associés", downloadHere: "TÉLÉCHARGER ICI",
		},
		pages: { breadcrumbs: "Fil d’Ariane de la page", inThisPage: "Sur cette page", tocLabel: "Sommaire de la page" },
		taxonomy: {
			all: "Tous", posts: "Articles", products: "Produits", services: "Services", firstPage: "Première page", nextPage: "Page suivante",
			category: { kind: "Catégorie", itemSingular: "article", itemPlural: "articles", title: (label) => `${label} — Articles`, description: (label) => `Articles dans ${label}`, empty: "Aucun article dans cette catégorie pour le moment.", pagination: "Pagination des articles par catégorie" },
			tag: { kind: "Étiquette", itemSingular: "élément", itemPlural: "éléments", title: (label) => `${label} — Étiquette`, description: (label) => `Contenu étiqueté ${label}`, empty: "Aucun contenu avec cette étiquette pour le moment.", postPagination: "Pagination des articles étiquetés", productPagination: "Pagination des produits étiquetés", servicePagination: "Pagination des services étiquetés" },
			type: { kind: "Type", itemSingular: "produit", itemPlural: "produits", title: (label) => `${label} — Produits`, description: (label) => `Produits dans ${label}`, empty: "Aucun produit de ce type pour le moment.", pagination: "Pagination des produits par type", navigation: "Types de produits" },
		},
		search: {
			title: "Recherche", titleWithQuery: (query) => `Recherche : ${query}`, description: "Rechercher dans le contenu du site", summary: "Recherchez dans les articles, pages, produits et services.", placeholder: "Saisissez des mots-clés...", submit: "Rechercher", noResults: (query) => `Aucun résultat trouvé pour « ${query} » .`, results: (count, query) => `${count} résultat${count > 1 ? "s" : ""} pour « ${query} » .`, untitled: "Sans titre", hint: "Saisissez des mots-clés pour lancer la recherche.", collections: { posts: "Articles", pages: "Pages", products: "Produits", services: "Services" },
		},
		home: {
			heroTitle: "Sites web, contenus et opérations numériques pour les entreprises.", viewSolutions: "Voir les solutions", readKnowledge: "Lire les analyses", productsEyebrow: "Solutions", productsTitle: "Choisissez la capacité adaptée à votre besoin actuel.", productsSummary: "Les sites web, l’infrastructure et les couches opérationnelles peuvent démarrer séparément puis évoluer avec les besoins réels.", allSolutions: "Voir toutes les solutions", aboutEyebrow: "À propos", learnMore: "En savoir plus", postsEyebrow: "Analyses", postsTitle: "Construire et exploiter de meilleurs sites web.", postsSummary: "Les articles récents proviennent directement du système de contenu tout en conservant métadonnées, auteur, date de publication et classification.", allPosts: "Voir tous les articles", featuredPosts: "Articles à la une", openPost: "Ouvrir l’article", exploreEyebrow: "Explorer", exploreTitle: "Trouvez du contenu selon les sujets qui vous intéressent.", exploreSummary: "Articles, produits et étiquettes sont organisés indépendamment tout en restant accessibles depuis un même endroit.", taxonomyNavigation: "Classification du contenu", categoriesTab: "Sujets", typesTab: "Types de produits", tagsTab: "Étiquettes",
		},
		notFound: { title: "Page introuvable", summary: "L’adresse ouverte n’existe pas ou le contenu a été déplacé.", home: "Retour à l’accueil" },
	},
	de: {
		common: { untitled: "Ohne Titel" },
		sharing: { group: "Teilen", facebook: "Auf Facebook teilen", x: "Auf X teilen", linkedin: "Auf LinkedIn teilen" },
		shell: { skip: "Navigation überspringen", home: "Startseite", openMenu: "Menü öffnen", primary: "Hauptnavigation", footer: "Fußzeilennavigation", searchPlaceholder: "Suchen...", language: "Sprache", localeNames: LOCALE_NAMES },
		posts: {
			eyebrow: "Einblicke", title: "Beiträge", description: "Artikel, Anleitungen und Perspektiven nach Themen geordnet, damit Sie schnell die passenden Inhalte finden.", topicsNavigation: "Beitragsthemen", all: "Alle", empty: "Noch keine Beiträge.", firstPage: "Erste Seite", nextPage: "Nächste Seite", pagination: "Beitragsseiten", breadcrumbs: "Breadcrumbs des Beitrags", author: "Autor", published: "Veröffentlicht", readingTime: "Lesezeit", readingTimeUnit: "Min.", category: "Thema", tags: "Tags", inThisPost: "In diesem Beitrag", tocLabel: "Inhaltsverzeichnis des Beitrags", readNext: "Weiterlesen", latestPosts: "Mehr zu diesem Thema", downloadHere: "HIER HERUNTERLADEN", comments: "Kommentare",
		},
		products: {
			eyebrow: "Lösungen", title: "Produkte", description: "Entdecken Sie Produkte und Lösungsgruppen für unterschiedliche Website-Anforderungen.", typesNavigation: "Produkttypen", all: "Alle", empty: "Noch keine Produkte.", firstPage: "Erste Seite", nextPage: "Nächste Seite", pagination: "Produktseiten", breadcrumbs: "Breadcrumbs des Produkts", type: "Typ", tags: "Tags", viewDetails: "Details anzeigen", imageViewer: "Produktbildanzeige", openLargeImage: (title) => `Größeres Bild öffnen: ${title}`, lightboxClose: "Schließen", lightboxPrevious: "Vorheriges Bild", lightboxNext: "Nächstes Bild", inThisProduct: "In diesem Produkt", tocLabel: "Inhaltsverzeichnis des Produkts", viewAll: "Alle Produkte anzeigen", galleryTitle: "Produktbilder", discoverMore: "Mehr entdecken", relatedProducts: "Ähnliche Produkte", downloadHere: "HIER HERUNTERLADEN",
		},
		pages: { breadcrumbs: "Breadcrumbs der Seite", inThisPage: "Auf dieser Seite", tocLabel: "Inhaltsverzeichnis der Seite" },
		taxonomy: {
			all: "Alle", posts: "Beiträge", products: "Produkte", services: "Dienstleistungen", firstPage: "Erste Seite", nextPage: "Nächste Seite",
			category: { kind: "Kategorie", itemSingular: "Beitrag", itemPlural: "Beiträge", title: (label) => `${label} — Beiträge`, description: (label) => `Beiträge in ${label}`, empty: "In dieser Kategorie gibt es noch keine Beiträge.", pagination: "Kategorieseiten für Beiträge" },
			tag: { kind: "Tag", itemSingular: "Eintrag", itemPlural: "Einträge", title: (label) => `${label} — Tag`, description: (label) => `Mit ${label} markierte Inhalte`, empty: "Noch keine Inhalte mit diesem Tag.", postPagination: "Seiten markierter Beiträge", productPagination: "Seiten markierter Produkte", servicePagination: "Seiten markierter Dienstleistungen" },
			type: { kind: "Typ", itemSingular: "Produkt", itemPlural: "Produkte", title: (label) => `${label} — Produkte`, description: (label) => `Produkte in ${label}`, empty: "Noch keine Produkte dieses Typs.", pagination: "Produkttyp-Seiten", navigation: "Produkttypen" },
		},
		search: {
			title: "Suche", titleWithQuery: (query) => `Suche: ${query}`, description: "Website-Inhalte durchsuchen", summary: "Beiträge, Seiten, Produkte und Dienstleistungen durchsuchen.", placeholder: "Suchbegriffe eingeben...", submit: "Suchen", noResults: (query) => `Keine Ergebnisse für „${query}“ gefunden.`, results: (count, query) => `${count} ${count === 1 ? "Ergebnis" : "Ergebnisse"} für „${query}“.`, untitled: "Ohne Titel", hint: "Geben Sie Suchbegriffe ein, um die Suche zu starten.", collections: { posts: "Beiträge", pages: "Seiten", products: "Produkte", services: "Dienstleistungen" },
		},
		home: {
			heroTitle: "Websites, Inhalte und digitale Abläufe für Unternehmen.", viewSolutions: "Lösungen ansehen", readKnowledge: "Einblicke lesen", productsEyebrow: "Lösungen", productsTitle: "Wählen Sie die passende Fähigkeit für Ihren aktuellen Bedarf.", productsSummary: "Websites, Infrastruktur und operative Ebenen können unabhängig starten und mit dem tatsächlichen Bedarf wachsen.", allSolutions: "Alle Lösungen ansehen", aboutEyebrow: "Über uns", learnMore: "Mehr erfahren", postsEyebrow: "Einblicke", postsTitle: "Bessere Websites entwickeln und betreiben.", postsSummary: "Aktuelle Beiträge kommen direkt aus dem Content-System und behalten Metadaten, Autor, Veröffentlichungsdatum und Klassifizierung bei.", allPosts: "Alle Beiträge ansehen", featuredPosts: "Ausgewählte Beiträge", openPost: "Beitrag öffnen", exploreEyebrow: "Entdecken", exploreTitle: "Finden Sie Inhalte zu den Themen, die Sie interessieren.", exploreSummary: "Beiträge, Produkte und Tags sind unabhängig organisiert und dennoch zentral auffindbar.", taxonomyNavigation: "Inhaltsklassifizierung", categoriesTab: "Themen", typesTab: "Produkttypen", tagsTab: "Tags",
		},
		notFound: { title: "Seite nicht gefunden", summary: "Die aufgerufene Adresse existiert nicht oder der Inhalt wurde verschoben.", home: "Zur Startseite" },
	},
	es: {
		common: { untitled: "Sin título" },
		sharing: { group: "Compartir", facebook: "Compartir en Facebook", x: "Compartir en X", linkedin: "Compartir en LinkedIn" },
		shell: { skip: "Saltar navegación", home: "Inicio", openMenu: "Abrir menú", primary: "Navegación principal", footer: "Navegación del pie", searchPlaceholder: "Buscar...", language: "Idioma", localeNames: LOCALE_NAMES },
		posts: {
			eyebrow: "Perspectivas", title: "Artículos", description: "Artículos, guías y perspectivas organizados por tema para que encuentre el contenido que necesita.", topicsNavigation: "Temas de artículos", all: "Todos", empty: "Aún no hay artículos.", firstPage: "Primera página", nextPage: "Página siguiente", pagination: "Paginación de artículos", breadcrumbs: "Migas de pan del artículo", author: "Autor", published: "Publicado", readingTime: "Tiempo de lectura", readingTimeUnit: "min", category: "Tema", tags: "Etiquetas", inThisPost: "En este artículo", tocLabel: "Índice del artículo", readNext: "Leer a continuación", latestPosts: "Más sobre este tema", downloadHere: "DESCARGAR AQUÍ", comments: "Comentarios",
		},
		products: {
			eyebrow: "Soluciones", title: "Productos", description: "Explore productos y grupos de soluciones creados para diferentes necesidades web.", typesNavigation: "Tipos de producto", all: "Todos", empty: "Aún no hay productos.", firstPage: "Primera página", nextPage: "Página siguiente", pagination: "Paginación de productos", breadcrumbs: "Migas de pan del producto", type: "Tipo", tags: "Etiquetas", viewDetails: "Ver detalles", imageViewer: "Visor de imágenes del producto", openLargeImage: (title) => `Abrir imagen ampliada: ${title}`, lightboxClose: "Cerrar", lightboxPrevious: "Imagen anterior", lightboxNext: "Imagen siguiente", inThisProduct: "En este producto", tocLabel: "Índice del producto", viewAll: "Ver todos los productos", galleryTitle: "Imágenes del producto", discoverMore: "Descubrir más", relatedProducts: "Productos relacionados", downloadHere: "DESCARGAR AQUÍ",
		},
		pages: { breadcrumbs: "Migas de pan de la página", inThisPage: "En esta página", tocLabel: "Índice de la página" },
		taxonomy: {
			all: "Todos", posts: "Artículos", products: "Productos", services: "Servicios", firstPage: "Primera página", nextPage: "Página siguiente",
			category: { kind: "Categoría", itemSingular: "artículo", itemPlural: "artículos", title: (label) => `${label} — Artículos`, description: (label) => `Artículos en ${label}`, empty: "Aún no hay artículos en esta categoría.", pagination: "Paginación de artículos por categoría" },
			tag: { kind: "Etiqueta", itemSingular: "elemento", itemPlural: "elementos", title: (label) => `${label} — Etiqueta`, description: (label) => `Contenido con la etiqueta ${label}`, empty: "Aún no hay contenido con esta etiqueta.", postPagination: "Paginación de artículos etiquetados", productPagination: "Paginación de productos etiquetados", servicePagination: "Paginación de servicios etiquetados" },
			type: { kind: "Tipo", itemSingular: "producto", itemPlural: "productos", title: (label) => `${label} — Productos`, description: (label) => `Productos en ${label}`, empty: "Aún no hay productos de este tipo.", pagination: "Paginación por tipo de producto", navigation: "Tipos de producto" },
		},
		search: {
			title: "Buscar", titleWithQuery: (query) => `Buscar: ${query}`, description: "Buscar contenido del sitio", summary: "Busque en artículos, páginas, productos y servicios.", placeholder: "Introduzca palabras clave...", submit: "Buscar", noResults: (query) => `No se encontraron resultados para «${query}».`, results: (count, query) => `${count} ${count === 1 ? "resultado" : "resultados"} para «${query}».`, untitled: "Sin título", hint: "Introduzca palabras clave para empezar a buscar.", collections: { posts: "Artículos", pages: "Páginas", products: "Productos", services: "Servicios" },
		},
		home: {
			heroTitle: "Sitios web, contenido y operaciones digitales para empresas.", viewSolutions: "Ver soluciones", readKnowledge: "Leer perspectivas", productsEyebrow: "Soluciones", productsTitle: "Elija la capacidad adecuada para lo que necesita ahora.", productsSummary: "Los sitios web, la infraestructura y las capas operativas pueden comenzar de forma independiente y crecer con las necesidades reales.", allSolutions: "Ver todas las soluciones", aboutEyebrow: "Sobre nosotros", learnMore: "Más información", postsEyebrow: "Perspectivas", postsTitle: "Crear y operar mejores sitios web.", postsSummary: "Los artículos recientes proceden directamente del sistema de contenido y conservan metadatos, autor, fecha de publicación y clasificación.", allPosts: "Ver todos los artículos", featuredPosts: "Artículos destacados", openPost: "Abrir artículo", exploreEyebrow: "Explorar", exploreTitle: "Encuentre contenido por los temas que le interesan.", exploreSummary: "Artículos, productos y etiquetas se organizan de forma independiente, pero siguen siendo accesibles desde un mismo lugar.", taxonomyNavigation: "Clasificación del contenido", categoriesTab: "Temas", typesTab: "Tipos de producto", tagsTab: "Etiquetas",
		},
		notFound: { title: "Página no encontrada", summary: "La dirección que ha abierto no existe o el contenido se ha movido.", home: "Volver al inicio" },
	},
	ja: {
		common: { untitled: "無題" },
		sharing: { group: "共有", facebook: "Facebookで共有", x: "Xで共有", linkedin: "LinkedInで共有" },
		shell: { skip: "ナビゲーションをスキップ", home: "ホーム", openMenu: "メニューを開く", primary: "メインナビゲーション", footer: "フッターナビゲーション", searchPlaceholder: "検索...", language: "言語", localeNames: LOCALE_NAMES },
		posts: {
			eyebrow: "知見", title: "記事", description: "記事、ガイド、見解をテーマ別に整理し、必要なコンテンツを見つけやすくしています。", topicsNavigation: "記事のトピック", all: "すべて", empty: "記事はまだありません。", firstPage: "最初のページ", nextPage: "次のページ", pagination: "記事のページ送り", breadcrumbs: "記事のパンくず", author: "著者", published: "公開日", readingTime: "読了時間", readingTimeUnit: "分", category: "トピック", tags: "タグ", inThisPost: "この記事の内容", tocLabel: "記事の目次", readNext: "次を読む", latestPosts: "このトピックの関連記事", downloadHere: "ここからダウンロード", comments: "コメント",
		},
		products: {
			eyebrow: "ソリューション", title: "製品", description: "さまざまなWebサイトのニーズに対応する製品とソリューショングループをご覧ください。", typesNavigation: "製品タイプ", all: "すべて", empty: "製品はまだありません。", firstPage: "最初のページ", nextPage: "次のページ", pagination: "製品のページ送り", breadcrumbs: "製品のパンくず", type: "タイプ", tags: "タグ", viewDetails: "詳細を見る", imageViewer: "製品画像ビューア", openLargeImage: (title) => `拡大画像を開く：${title}`, lightboxClose: "閉じる", lightboxPrevious: "前の画像", lightboxNext: "次の画像", inThisProduct: "この製品の内容", tocLabel: "製品の目次", viewAll: "すべての製品を見る", galleryTitle: "製品画像", discoverMore: "さらに見る", relatedProducts: "関連製品", downloadHere: "ここからダウンロード",
		},
		pages: { breadcrumbs: "ページのパンくず", inThisPage: "このページの内容", tocLabel: "ページの目次" },
		taxonomy: {
			all: "すべて", posts: "記事", products: "製品", services: "サービス", firstPage: "最初のページ", nextPage: "次のページ",
			category: { kind: "カテゴリー", itemSingular: "記事", itemPlural: "記事", title: (label) => `${label} — 記事`, description: (label) => `${label} の記事`, empty: "このカテゴリーの記事はまだありません。", pagination: "カテゴリー記事のページ送り" },
			tag: { kind: "タグ", itemSingular: "項目", itemPlural: "項目", title: (label) => `${label} — タグ`, description: (label) => `${label} タグのコンテンツ`, empty: "このタグのコンテンツはまだありません。", postPagination: "タグ付き記事のページ送り", productPagination: "タグ付き製品のページ送り", servicePagination: "タグ付きサービスのページ送り" },
			type: { kind: "タイプ", itemSingular: "製品", itemPlural: "製品", title: (label) => `${label} — 製品`, description: (label) => `${label} の製品`, empty: "このタイプの製品はまだありません。", pagination: "製品タイプのページ送り", navigation: "製品タイプ" },
		},
		search: {
			title: "検索", titleWithQuery: (query) => `検索：${query}`, description: "サイト内コンテンツを検索", summary: "記事、ページ、製品、サービスを検索します。", placeholder: "キーワードを入力...", submit: "検索", noResults: (query) => `「${query}」に一致する結果はありません。`, results: (count, query) => `「${query}」の検索結果：${count}件`, untitled: "無題", hint: "キーワードを入力して検索を開始してください。", collections: { posts: "記事", pages: "ページ", products: "製品", services: "サービス" },
		},
		home: {
			heroTitle: "企業のためのWebサイト、コンテンツ、デジタル運用。", viewSolutions: "ソリューションを見る", readKnowledge: "知見を読む", productsEyebrow: "ソリューション", productsTitle: "今必要な機能を選択してください。", productsSummary: "Webサイト、インフラ、運用レイヤーは個別に開始し、実際のニーズに合わせて拡張できます。", allSolutions: "すべてのソリューションを見る", aboutEyebrow: "私たちについて", learnMore: "詳しく見る", postsEyebrow: "知見", postsTitle: "より良いWebサイトを構築・運用する。", postsSummary: "最新記事はコンテンツシステムから直接取得し、各記事のメタデータ、著者、公開日、分類を保持します。", allPosts: "すべての記事を見る", featuredPosts: "注目の記事", openPost: "記事を開く", exploreEyebrow: "探す", exploreTitle: "関心のあるテーマからコンテンツを見つける。", exploreSummary: "記事、製品、タグは独立して整理されながら、一つの場所から探せます。", taxonomyNavigation: "コンテンツ分類", categoriesTab: "トピック", typesTab: "製品タイプ", tagsTab: "タグ",
		},
		notFound: { title: "ページが見つかりません", summary: "開いたアドレスは存在しないか、コンテンツが移動されています。", home: "ホームに戻る" },
	},
	ko: {
		common: { untitled: "제목 없음" },
		sharing: { group: "공유", facebook: "Facebook에 공유", x: "X에 공유", linkedin: "LinkedIn에 공유" },
		shell: { skip: "탐색 건너뛰기", home: "홈", openMenu: "메뉴 열기", primary: "기본 탐색", footer: "바닥글 탐색", searchPlaceholder: "검색...", language: "언어", localeNames: LOCALE_NAMES },
		posts: {
			eyebrow: "인사이트", title: "게시물", description: "필요한 콘텐츠를 쉽게 찾을 수 있도록 기사, 가이드, 관점을 주제별로 정리했습니다.", topicsNavigation: "게시물 주제", all: "전체", empty: "아직 게시물이 없습니다.", firstPage: "첫 페이지", nextPage: "다음 페이지", pagination: "게시물 페이지 이동", breadcrumbs: "게시물 이동 경로", author: "작성자", published: "게시일", readingTime: "읽는 시간", readingTimeUnit: "분", category: "주제", tags: "태그", inThisPost: "이 게시물에서", tocLabel: "게시물 목차", readNext: "다음 글 읽기", latestPosts: "이 주제의 더 많은 글", downloadHere: "여기에서 다운로드", comments: "댓글",
		},
		products: {
			eyebrow: "솔루션", title: "제품", description: "다양한 웹사이트 요구에 맞춘 제품과 솔루션 그룹을 살펴보세요.", typesNavigation: "제품 유형", all: "전체", empty: "아직 제품이 없습니다.", firstPage: "첫 페이지", nextPage: "다음 페이지", pagination: "제품 페이지 이동", breadcrumbs: "제품 이동 경로", type: "유형", tags: "태그", viewDetails: "자세히 보기", imageViewer: "제품 이미지 뷰어", openLargeImage: (title) => `큰 이미지 열기: ${title}`, lightboxClose: "닫기", lightboxPrevious: "이전 이미지", lightboxNext: "다음 이미지", inThisProduct: "이 제품에서", tocLabel: "제품 목차", viewAll: "모든 제품 보기", galleryTitle: "제품 이미지", discoverMore: "더 알아보기", relatedProducts: "관련 제품", downloadHere: "여기에서 다운로드",
		},
		pages: { breadcrumbs: "페이지 이동 경로", inThisPage: "이 페이지에서", tocLabel: "페이지 목차" },
		taxonomy: {
			all: "전체", posts: "게시물", products: "제품", services: "서비스", firstPage: "첫 페이지", nextPage: "다음 페이지",
			category: { kind: "카테고리", itemSingular: "게시물", itemPlural: "게시물", title: (label) => `${label} — 게시물`, description: (label) => `${label}의 게시물`, empty: "이 카테고리에 아직 게시물이 없습니다.", pagination: "카테고리 게시물 페이지 이동" },
			tag: { kind: "태그", itemSingular: "항목", itemPlural: "항목", title: (label) => `${label} — 태그`, description: (label) => `${label} 태그가 지정된 콘텐츠`, empty: "이 태그의 콘텐츠가 아직 없습니다.", postPagination: "태그 게시물 페이지 이동", productPagination: "태그 제품 페이지 이동", servicePagination: "태그 서비스 페이지 이동" },
			type: { kind: "유형", itemSingular: "제품", itemPlural: "제품", title: (label) => `${label} — 제품`, description: (label) => `${label}의 제품`, empty: "이 유형의 제품이 아직 없습니다.", pagination: "제품 유형 페이지 이동", navigation: "제품 유형" },
		},
		search: {
			title: "검색", titleWithQuery: (query) => `검색: ${query}`, description: "웹사이트 콘텐츠 검색", summary: "게시물, 페이지, 제품 및 서비스를 검색합니다.", placeholder: "키워드 입력...", submit: "검색", noResults: (query) => `“${query}”에 대한 결과가 없습니다.`, results: (count, query) => `“${query}”에 대한 결과 ${count}개`, untitled: "제목 없음", hint: "키워드를 입력하여 검색을 시작하세요.", collections: { posts: "게시물", pages: "페이지", products: "제품", services: "서비스" },
		},
		home: {
			heroTitle: "기업을 위한 웹사이트, 콘텐츠 및 디지털 운영.", viewSolutions: "솔루션 보기", readKnowledge: "인사이트 읽기", productsEyebrow: "솔루션", productsTitle: "지금 필요한 기능을 선택하세요.", productsSummary: "웹사이트, 인프라 및 운영 계층은 각각 시작한 뒤 실제 요구에 따라 확장할 수 있습니다.", allSolutions: "모든 솔루션 보기", aboutEyebrow: "소개", learnMore: "자세히 알아보기", postsEyebrow: "인사이트", postsTitle: "더 나은 웹사이트를 구축하고 운영하세요.", postsSummary: "최근 게시물은 콘텐츠 시스템에서 직접 가져오며 각 게시물의 메타데이터, 작성자, 게시일 및 분류를 유지합니다.", allPosts: "모든 게시물 보기", featuredPosts: "추천 게시물", openPost: "게시물 열기", exploreEyebrow: "탐색", exploreTitle: "관심 있는 주제로 콘텐츠를 찾아보세요.", exploreSummary: "게시물, 제품, 태그는 독립적으로 구성되면서도 한곳에서 탐색할 수 있습니다.", taxonomyNavigation: "콘텐츠 분류", categoriesTab: "주제", typesTab: "제품 유형", tagsTab: "태그",
		},
		notFound: { title: "페이지를 찾을 수 없습니다", summary: "열어 본 주소가 존재하지 않거나 콘텐츠가 이동되었습니다.", home: "홈으로 돌아가기" },
	},
	zh: {
		common: { untitled: "无标题" },
		sharing: { group: "分享", facebook: "分享到 Facebook", x: "分享到 X", linkedin: "分享到 LinkedIn" },
		shell: { skip: "跳过导航", home: "首页", openMenu: "打开菜单", primary: "主导航", footer: "页脚导航", searchPlaceholder: "搜索...", language: "语言", localeNames: LOCALE_NAMES },
		posts: {
			eyebrow: "知识", title: "文章", description: "按主题整理文章、指南和观点，帮助你快速找到所需内容。", topicsNavigation: "文章主题", all: "全部", empty: "暂无文章。", firstPage: "第一页", nextPage: "下一页", pagination: "文章分页", breadcrumbs: "文章路径", author: "作者", published: "发布", readingTime: "阅读时间", readingTimeUnit: "分钟", category: "主题", tags: "标签", inThisPost: "本文内容", tocLabel: "文章目录", readNext: "继续阅读", latestPosts: "更多相关内容", downloadHere: "在此下载", comments: "评论",
		},
		products: {
			eyebrow: "解决方案", title: "产品", description: "探索面向不同网站需求构建的产品和解决方案。", typesNavigation: "产品类型", all: "全部", empty: "暂无产品。", firstPage: "第一页", nextPage: "下一页", pagination: "产品分页", breadcrumbs: "产品路径", type: "类型", tags: "标签", viewDetails: "查看详情", imageViewer: "查看产品图片", openLargeImage: (title) => `打开大图：${title}`, lightboxClose: "关闭", lightboxPrevious: "上一张图片", lightboxNext: "下一张图片", inThisProduct: "产品内容", tocLabel: "产品目录", viewAll: "查看全部产品", galleryTitle: "产品图片", discoverMore: "探索更多", relatedProducts: "相关产品", downloadHere: "在此下载",
		},
		pages: { breadcrumbs: "页面路径", inThisPage: "本页内容", tocLabel: "页面目录" },
		taxonomy: {
			all: "全部", posts: "文章", products: "产品", services: "服务", firstPage: "第一页", nextPage: "下一页",
			category: { kind: "分类", itemSingular: "篇文章", itemPlural: "篇文章", title: (label) => `${label} — 文章`, description: (label) => `${label} 分类下的文章`, empty: "此分类暂无文章。", pagination: "分类文章分页" },
			tag: { kind: "标签", itemSingular: "项内容", itemPlural: "项内容", title: (label) => `${label} — 标签`, description: (label) => `带有 ${label} 标签的内容`, empty: "此标签暂无内容。", postPagination: "标签文章分页", productPagination: "标签产品分页", servicePagination: "标签服务分页" },
			type: { kind: "类型", itemSingular: "个产品", itemPlural: "个产品", title: (label) => `${label} — 产品`, description: (label) => `${label} 类型下的产品`, empty: "此类型暂无产品。", pagination: "产品类型分页", navigation: "产品类型" },
		},
		search: {
			title: "搜索", titleWithQuery: (query) => `搜索：${query}`, description: "搜索网站内容", summary: "搜索文章、页面、产品和服务。", placeholder: "输入关键词...", submit: "搜索", noResults: (query) => `没有找到“${query}”的相关结果。`, results: (count, query) => `找到 ${count} 条关于“${query}”的结果。`, untitled: "无标题", hint: "输入关键词开始搜索。", collections: { posts: "文章", pages: "页面", products: "产品", services: "服务" },
		},
		home: {
			heroTitle: "面向企业的网站、内容与数字化运营。", viewSolutions: "查看解决方案", readKnowledge: "阅读知识", productsEyebrow: "解决方案", productsTitle: "为当前需求选择合适的能力。", productsSummary: "网站、基础设施和运营层可以独立起步，并随着实际需求逐步扩展。", allSolutions: "查看全部解决方案", aboutEyebrow: "关于我们", learnMore: "了解更多", postsEyebrow: "知识", postsTitle: "持续改进网站的建设与运营。", postsSummary: "最新文章直接来自内容系统，并保留每篇文章的元数据、作者、发布日期和分类信息。", allPosts: "查看全部文章", featuredPosts: "精选文章", openPost: "打开文章", exploreEyebrow: "探索", exploreTitle: "按你关注的主题查找内容。", exploreSummary: "文章、产品和标签分别组织，同时可以从同一入口进行探索。", taxonomyNavigation: "内容分类", categoriesTab: "主题", typesTab: "产品类型", tagsTab: "标签",
		},
		notFound: { title: "页面未找到", summary: "你访问的地址不存在，或内容已移动到其他位置。", home: "返回首页" },
	},
} satisfies Record<SiteLocale, SiteMessages>;

export function getSiteMessages(locale: SiteLocale): SiteMessages {
	return MESSAGES[locale];
}
