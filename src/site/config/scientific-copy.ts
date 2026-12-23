import type { SiteLocale } from "./locale";

/**
 * Site-specific translated copy used only by the Dr Bulja scientific redesign.
 *
 * Unlike Platform messages, these strings are client art-direction/marketing
 * copy. Keeping them in one locale-aware owner prevents presentation
 * compositions from hard-coding English while leaving CMS-authored content in
 * EmDash as its own source of truth.
 */
export interface ScientificCopy {
  home: {
    journalOf: string;
    heroLead: string;
    exploreResearch: string;
    aboutResearcher: string;
    profileFigures: string;
    yearsResearch: string;
    patentsFiled: string;
    scientificPublications: string;
    spectrumEngineering: string;
    originalResearch: string;
    ourResearch: string;
    ourExpertise: string;
    productsEyebrow: string;
    productsIntro: string;
    originalDocumentation: string;
    previousResearch: string;
    nextResearch: string;
    frequencyLabel: string;
    portsLabel: string;
    stagesLabel: string;
    qualityLabel: string;
    powerLabel: string;
    browseResearch: string;
    originalFigure: string;
    readResearch: string;
    engineeringCapability: string;
    engineeringPractice: string;
    ourProducts: string;
    exploreProducts: string;
    product: string;
    viewRecord: string;
    invention: string;
    ourPatents: string;
    inventionHeading: string;
    inventionBody: string;
    explorePatents: string;
    technicalKnowledge: string;
    knowledgeHeading: string;
    exploreEntry: string;
    roleFallback: string;
    summaryFallback: string;
  };
  research: {
    articles: string;
    byDrBulja: string;
    editorSelection: string;
    viewFullArchive: string;
    originalFigure: string;
    featuredResearch: string;
    readResearch: string;
    completeJournal: string;
    exploreResearch: string;
    visibleTitles: string;
    allResearch: string;
    archiveSearch: string;
    browsingArchive: string;
    noMatching: string;
    closing: string;
    closingEyebrow: string;
    closingLead: string;
    closingAccent: string;
    closingBody: string;
    closingPatents: string;
    closingAbout: string;
    closingContact: string;
  };
  workshops: {
    archiveKnowledgeSeries: string;
    explore: string;
    library: string;
    sessions: string;
    title: string;
    selectTopic: string;
    featured: string;
    open: string;
    engineeringPractice: string;
    practiceTitle: string;
  };
  patents: {
    browseArchive: string;
    archive: string;
    explore: string;
    patentArchive: string;
    registryTitle: string;
    searchTitles: string;
    allRecords: string;
    records: string;
    openDetails: string;
    dossiers: string;
    patentRecord: string;
    dossier: string;
    readRecord: string;
    figureCaption: string;
    noMatching: string;
  };
  tutorials: {
    knowledgeSeries: string;
    explore: string;
    library: string;
    practicalGuides: string;
    title: string;
    read: string;
    noMatching: string;
  };
  solutions: {
    appliedEngineering: string;
    explore: string;
    archive: string;
    title: string;
    read: string;
    noMatching: string;
  };
  products: {
    exploreCatalogue: string;
    spectrumEngineering: string;
    viewProducts: string;
    portfolio: string;
    rangeTitle: string;
    showingRecords: string;
    spotlight: string;
    exploreRecord: string;
    figure: string;
    record: string;
    records: string;
    technicalRecord: string;
    viewRecord: string;
  };
  services: {
    spectrumEngineering: string;
    explore: string;
    engineeringServices: string;
    expertiseTitle: string;
    specialization: string;
    specializationTitle: string;
    groupsAria: string;
    process: string;
    processTitle: string;
    processIntro: string;
    processAlt: string;
    stages: readonly string[];
  };
}

const COPY = {
  en: {
    home: {
      ourExpertise: "Our Expertise",
      productsEyebrow: "03 / RF & MICROWAVE PRODUCTS",
      productsIntro: "Dr Bulja’s engineering work spans fabricated 10 GHz variable power dividers and 52 GHz SIW bandpass filters. Explore the original devices, specifications and measured performance.",
      originalDocumentation: "DR BULJA / ORIGINAL DOCUMENTATION",
      previousResearch: "Previous research",
      nextResearch: "Next research",
      frequencyLabel: "Centre frequency",
      portsLabel: "Input / outputs",
      stagesLabel: "Attenuation stages",
      qualityLabel: "Q factor",
      powerLabel: "RF power",

      journalOf: "THE PERSONAL SCIENTIFIC JOURNAL OF",
      heroLead: "RF, microwave and wireless engineering — from scientific investigation to practical technologies.",
      exploreResearch: "Explore research",
      aboutResearcher: "About Dr Bulja",
      profileFigures: "Professional profile figures",
      yearsResearch: "Years of research",
      patentsFiled: "Patents filed",
      scientificPublications: "Scientific publications",
      spectrumEngineering: "RF / MICROWAVE / WIRELESS ENGINEERING",
      originalResearch: "01 / ORIGINAL RESEARCH",
      ourResearch: "Our Research",
      browseResearch: "BROWSE ALL RESEARCH ↗",
      originalFigure: "ORIGINAL SCIENTIFIC FIGURE",
      readResearch: "Read research",
      engineeringCapability: "02 / ENGINEERING CAPABILITY",
      engineeringPractice: "03 / ENGINEERING PRACTICE",
      ourProducts: "Our Products",
      exploreProducts: "EXPLORE PRODUCTS ↗",
      product: "PRODUCT",
      viewRecord: "View record",
      invention: "04 / INVENTION",
      ourPatents: "Our Patents",
      inventionHeading: "Invention through evidence.",
      inventionBody: "Explore documented RF, microwave and wireless inventions from Dr Bulja's archive.",
      explorePatents: "Explore patent archive",
      technicalKnowledge: "05 / TECHNICAL KNOWLEDGE",
      knowledgeHeading: "Workshops, Tutorials & Solutions",
      exploreEntry: "Explore entry",
      roleFallback: "SCIENTIST · INVENTOR · ENGINEERING RESEARCH LEADER",
      summaryFallback: "RF, microwave and wireless engineering.",
    },
    research: { articles: "ARTICLES", byDrBulja: "BY DR. SENAD BULJA", editorSelection: "01 / EDITOR'S SELECTION", viewFullArchive: "VIEW FULL ARCHIVE", originalFigure: "ORIGINAL FIGURE", featuredResearch: "FEATURED RESEARCH", readResearch: "Read the research", completeJournal: "02 / COMPLETE JOURNAL", exploreResearch: "Explore the research", visibleTitles: "VISIBLE RESEARCH TITLES", allResearch: "All research", archiveSearch: "Research archive search", browsingArchive: "Browsing the current EmDash archive", noMatching: "No matching research.", closing: "Explore the thinking behind the technology.", closingEyebrow: "MORE THAN A PUBLICATION LIST", closingLead: "Explore the thinking", closingAccent: "behind the technology.", closingBody: "Discover the broader work in RF engineering, inventions and applied research.", closingPatents: "Explore patents", closingAbout: "Meet Dr Bulja", closingContact: "Discuss research" },
    workshops: { archiveKnowledgeSeries: "ARCHIVE / KNOWLEDGE SERIES", explore: "Explore workshops", library: "WORKSHOP LIBRARY", sessions: "SESSIONS", title: "Explore the workshops.", selectTopic: "SELECT A TOPIC", featured: "FEATURED WORKSHOP", open: "Open workshop", engineeringPractice: "ENGINEERING PRACTICE", practiceTitle: "From design to measurement." },
    patents: { browseArchive: "Browse patents archive", archive: "ARCHIVE", explore: "Explore patents", patentArchive: "PATENT ARCHIVE", registryTitle: "The invention registry.", searchTitles: "Search patent titles", allRecords: "All records", records: "EmDash records", openDetails: "OPEN A RECORD TO VIEW DETAILS", dossiers: "DOSSIERS", patentRecord: "PATENT RECORD", dossier: "PATENT DOSSIER", readRecord: "Read the patent record", figureCaption: "Figure from the EmDash patent entry", noMatching: "No matching filings." },
    tutorials: { knowledgeSeries: "KNOWLEDGE SERIES", explore: "Explore tutorials", library: "TUTORIAL LIBRARY", practicalGuides: "PRACTICAL GUIDES", title: "The practical guides", read: "Read tutorial", noMatching: "No matching tutorials." },
    solutions: { appliedEngineering: "APPLIED ENGINEERING", explore: "Explore solutions", archive: "SOLUTION ARCHIVE", title: "Engineering perspectives", read: "Explore solution", noMatching: "No matching solutions." },
    products: { exploreCatalogue: "Explore products catalogue", spectrumEngineering: "RF / MICROWAVE ENGINEERING", viewProducts: "View products", portfolio: "DR BULJA / PRODUCT PORTFOLIO", rangeTitle: "The product range", showingRecords: "Showing {count} product records", spotlight: "PRODUCT SPOTLIGHT", exploreRecord: "Explore technical record", figure: "EMDASH PRODUCT FIGURE", record: "RECORD", records: "RECORDS", technicalRecord: "Technical record", viewRecord: "View record" },
    services: { spectrumEngineering: "RF / MICROWAVE ENGINEERING", explore: "Explore services", engineeringServices: "ENGINEERING SERVICES", expertiseTitle: "Our Expertise", specialization: "SPECIALIZATION", specializationTitle: "Specialization", groupsAria: "Service groups", process: "ENGINEERING PROCESS", processTitle: "From concept to production.", processIntro: "Six connected stages, from initial proposal through to production support.", processAlt: "Six-stage RF engineering process", stages: ["Concept Proposal", "Simulation & Evaluation", "Product Design", "Product Prototyping", "Testing & Validation", "Production Support"] },
  },
  fr: {
    home: {
      ourExpertise: "Notre expertise",
      productsEyebrow: "03 / PRODUITS RF ET MICRO-ONDES",
      productsIntro: "Les travaux de Dr Bulja comprennent des diviseurs de puissance variables à 10 GHz et des filtres SIW à 52 GHz. Découvrez les appareils et leurs performances mesurées.",
      originalDocumentation: "DR BULJA / DOCUMENTATION ORIGINALE",
      previousResearch: "Recherche précédente",
      nextResearch: "Recherche suivante",
      frequencyLabel: "Fréquence centrale",
      portsLabel: "Entrée / sorties",
      stagesLabel: "Étages d’atténuation",
      qualityLabel: "Facteur Q",
      powerLabel: "Puissance RF",
      journalOf: "LE JOURNAL SCIENTIFIQUE PERSONNEL DE", heroLead: "Ingénierie RF, micro-ondes et sans fil — de l'investigation scientifique aux technologies pratiques.", exploreResearch: "Explorer la recherche", aboutResearcher: "À propos de Dr Bulja", profileFigures: "Chiffres du profil professionnel", yearsResearch: "Années de recherche", patentsFiled: "Brevets déposés", scientificPublications: "Publications scientifiques", spectrumEngineering: "INGÉNIERIE RF / MICRO-ONDES / SANS FIL", originalResearch: "01 / RECHERCHE ORIGINALE", ourResearch: "Nos recherches", browseResearch: "PARCOURIR TOUTE LA RECHERCHE ↗", originalFigure: "FIGURE SCIENTIFIQUE ORIGINALE", readResearch: "Lire la recherche", engineeringCapability: "02 / CAPACITÉ D'INGÉNIERIE", engineeringPractice: "03 / PRATIQUE D'INGÉNIERIE", ourProducts: "Nos produits", exploreProducts: "EXPLORER LES PRODUITS ↗", product: "PRODUIT", viewRecord: "Voir la fiche", invention: "04 / INVENTION", ourPatents: "Nos brevets", inventionHeading: "L'invention fondée sur les preuves.", inventionBody: "Explorez les inventions RF, micro-ondes et sans fil documentées dans les archives de Dr Bulja.", explorePatents: "Explorer les archives de brevets", technicalKnowledge: "05 / CONNAISSANCES TECHNIQUES", knowledgeHeading: "Ateliers, tutoriels et solutions", exploreEntry: "Explorer l'entrée", roleFallback: "SCIENTIFIQUE · INVENTEUR · RESPONSABLE DE RECHERCHE EN INGÉNIERIE", summaryFallback: "Ingénierie RF, micro-ondes et sans fil." },
    research: { articles: "ARTICLES", byDrBulja: "PAR DR. SENAD BULJA", editorSelection: "01 / SÉLECTION DE LA RÉDACTION", viewFullArchive: "VOIR TOUTES LES ARCHIVES", originalFigure: "FIGURE ORIGINALE", featuredResearch: "RECHERCHE À LA UNE", readResearch: "Lire la recherche", completeJournal: "02 / JOURNAL COMPLET", exploreResearch: "Explorer la recherche", visibleTitles: "TITRES DE RECHERCHE VISIBLES", allResearch: "Toute la recherche", archiveSearch: "Recherche dans les archives", browsingArchive: "Consultation des archives EmDash actuelles", noMatching: "Aucune recherche correspondante.", closing: "Explorez la réflexion derrière la technologie.", closingEyebrow: "AU-DELÀ DES PUBLICATIONS", closingLead: "Explorer la réflexion", closingAccent: "derrière la technologie.", closingBody: "Découvrez l’ensemble des travaux en ingénierie RF, inventions et recherche appliquée.", closingPatents: "Explorer les brevets", closingAbout: "Rencontrer Dr Bulja", closingContact: "Discuter de recherche" },
    workshops: { archiveKnowledgeSeries: "ARCHIVES / SÉRIE DE CONNAISSANCES", explore: "Explorer les ateliers", library: "BIBLIOTHÈQUE D'ATELIERS", sessions: "SESSIONS", title: "Explorer les ateliers.", selectTopic: "SÉLECTIONNER UN SUJET", featured: "ATELIER À LA UNE", open: "Ouvrir l'atelier", engineeringPractice: "PRATIQUE D'INGÉNIERIE", practiceTitle: "De la conception à la mesure." },
    patents: { browseArchive: "Parcourir les archives de brevets", archive: "ARCHIVES", explore: "Explorer les brevets", patentArchive: "ARCHIVES DE BREVETS", registryTitle: "Le registre des inventions.", searchTitles: "Rechercher des titres de brevets", allRecords: "Tous les dossiers", records: "dossiers EmDash", openDetails: "OUVRIR UN DOSSIER POUR VOIR LES DÉTAILS", dossiers: "DOSSIERS", patentRecord: "FICHE DE BREVET", dossier: "DOSSIER DE BREVET", readRecord: "Lire la fiche de brevet", figureCaption: "Figure issue de l'entrée de brevet EmDash", noMatching: "Aucun dépôt correspondant." },
    tutorials: { knowledgeSeries: "SÉRIE DE CONNAISSANCES", explore: "Explorer les tutoriels", library: "BIBLIOTHÈQUE DE TUTORIELS", practicalGuides: "GUIDES PRATIQUES", title: "Les guides pratiques", read: "Lire le tutoriel", noMatching: "Aucun tutoriel correspondant." },
    solutions: { appliedEngineering: "INGÉNIERIE APPLIQUÉE", explore: "Explorer les solutions", archive: "ARCHIVES DE SOLUTIONS", title: "Perspectives d'ingénierie", read: "Explorer la solution", noMatching: "Aucune solution correspondante." },
    products: { exploreCatalogue: "Explorer le catalogue de produits", spectrumEngineering: "INGÉNIERIE RF / MICRO-ONDES", viewProducts: "Voir les produits", portfolio: "DR BULJA / PORTEFEUILLE DE PRODUITS", rangeTitle: "La gamme de produits", showingRecords: "{count} fiches produit affichées", spotlight: "PRODUIT À LA UNE", exploreRecord: "Explorer la fiche technique", figure: "FIGURE PRODUIT EMDASH", record: "FICHE", records: "FICHES", technicalRecord: "Fiche technique", viewRecord: "Voir la fiche" },
    services: { spectrumEngineering: "INGÉNIERIE RF / MICRO-ONDES", explore: "Explorer les services", engineeringServices: "SERVICES D'INGÉNIERIE", expertiseTitle: "Notre expertise", specialization: "SPÉCIALISATION", specializationTitle: "Spécialisation", groupsAria: "Groupes de services", process: "PROCESSUS D'INGÉNIERIE", processTitle: "Du concept à la production.", processIntro: "Six étapes reliées, de la proposition initiale au support de production.", processAlt: "Processus d'ingénierie RF en six étapes", stages: ["Proposition de concept", "Simulation et évaluation", "Conception du produit", "Prototypage du produit", "Tests et validation", "Support de production"] },
  },
  de: {
    home: {
      ourExpertise: "Unsere Expertise",
      productsEyebrow: "03 / HF- UND MIKROWELLENPRODUKTE",
      productsIntro: "Dr Buljas Arbeiten umfassen gefertigte variable 10-GHz-Leistungsteiler und 52-GHz-SIW-Bandpassfilter. Entdecken Sie Geräte, Spezifikationen und Messdaten.",
      originalDocumentation: "DR BULJA / ORIGINALDOKUMENTATION",
      previousResearch: "Vorherige Forschung",
      nextResearch: "Nächste Forschung",
      frequencyLabel: "Mittenfrequenz",
      portsLabel: "Eingang / Ausgänge",
      stagesLabel: "Dämpfungsstufen",
      qualityLabel: "Gütefaktor",
      powerLabel: "HF-Leistung",
      journalOf: "DAS PERSÖNLICHE WISSENSCHAFTLICHE JOURNAL VON", heroLead: "HF-, Mikrowellen- und Funktechnik — von wissenschaftlicher Untersuchung zu praktischen Technologien.", exploreResearch: "Forschung entdecken", aboutResearcher: "Über Dr Bulja", profileFigures: "Kennzahlen des Berufsprofils", yearsResearch: "Jahre Forschung", patentsFiled: "Eingereichte Patente", scientificPublications: "Wissenschaftliche Publikationen", spectrumEngineering: "HF- / MIKROWELLEN- / FUNKTECHNIK", originalResearch: "01 / ORIGINALFORSCHUNG", ourResearch: "Unsere Forschung", browseResearch: "GESAMTE FORSCHUNG ANSEHEN ↗", originalFigure: "ORIGINALE WISSENSCHAFTLICHE ABBILDUNG", readResearch: "Forschung lesen", engineeringCapability: "02 / ENGINEERING-KOMPETENZ", engineeringPractice: "03 / ENGINEERING-PRAXIS", ourProducts: "Unsere Produkte", exploreProducts: "PRODUKTE ENTDECKEN ↗", product: "PRODUKT", viewRecord: "Datensatz ansehen", invention: "04 / ERFINDUNG", ourPatents: "Unsere Patente", inventionHeading: "Erfindung durch Evidenz.", inventionBody: "Entdecken Sie dokumentierte HF-, Mikrowellen- und Funkerfindungen aus Dr Buljas Archiv.", explorePatents: "Patentarchiv entdecken", technicalKnowledge: "05 / TECHNISCHES WISSEN", knowledgeHeading: "Workshops, Tutorials & Lösungen", exploreEntry: "Eintrag öffnen", roleFallback: "WISSENSCHAFTLER · ERFINDER · LEITER ENGINEERING-FORSCHUNG", summaryFallback: "HF-, Mikrowellen- und Funktechnik." },
    research: { articles: "ARTIKEL", byDrBulja: "VON DR. SENAD BULJA", editorSelection: "01 / AUSWAHL DER REDAKTION", viewFullArchive: "VOLLSTÄNDIGES ARCHIV", originalFigure: "ORIGINALABBILDUNG", featuredResearch: "AUSGEWÄHLTE FORSCHUNG", readResearch: "Forschung lesen", completeJournal: "02 / VOLLSTÄNDIGES JOURNAL", exploreResearch: "Forschung entdecken", visibleTitles: "SICHTBARE FORSCHUNGSTITEL", allResearch: "Alle Forschungen", archiveSearch: "Forschungsarchiv durchsuchen", browsingArchive: "Aktuelles EmDash-Archiv durchsuchen", noMatching: "Keine passende Forschung.", closing: "Entdecken Sie die Gedanken hinter der Technologie.", closingEyebrow: "MEHR ALS EINE PUBLIKATIONSLISTE", closingLead: "Entdecken Sie die Ideen", closingAccent: "hinter der Technologie.", closingBody: "Erfahren Sie mehr über HF-Technik, Erfindungen und angewandte Forschung.", closingPatents: "Patente entdecken", closingAbout: "Dr Bulja kennenlernen", closingContact: "Forschung besprechen" },
    workshops: { archiveKnowledgeSeries: "ARCHIV / WISSENSSERIE", explore: "Workshops entdecken", library: "WORKSHOP-BIBLIOTHEK", sessions: "SITZUNGEN", title: "Workshops entdecken.", selectTopic: "THEMA AUSWÄHLEN", featured: "AUSGEWÄHLTER WORKSHOP", open: "Workshop öffnen", engineeringPractice: "ENGINEERING-PRAXIS", practiceTitle: "Vom Entwurf zur Messung." },
    patents: { browseArchive: "Patentarchiv durchsuchen", archive: "ARCHIV", explore: "Patente entdecken", patentArchive: "PATENTARCHIV", registryTitle: "Das Erfindungsregister.", searchTitles: "Patenttitel durchsuchen", allRecords: "Alle Datensätze", records: "EmDash-Datensätze", openDetails: "DATENSATZ ÖFFNEN, UM DETAILS ZU SEHEN", dossiers: "DOSSIERS", patentRecord: "PATENTDATENSATZ", dossier: "PATENTDOSSIER", readRecord: "Patentdatensatz lesen", figureCaption: "Abbildung aus dem EmDash-Patenteintrag", noMatching: "Keine passenden Anmeldungen." },
    tutorials: { knowledgeSeries: "WISSENSSERIE", explore: "Tutorials entdecken", library: "TUTORIAL-BIBLIOTHEK", practicalGuides: "PRAXISLEITFÄDEN", title: "Die Praxisleitfäden", read: "Tutorial lesen", noMatching: "Keine passenden Tutorials." },
    solutions: { appliedEngineering: "ANGEWANDTES ENGINEERING", explore: "Lösungen entdecken", archive: "LÖSUNGSARCHIV", title: "Engineering-Perspektiven", read: "Lösung entdecken", noMatching: "Keine passenden Lösungen." },
    products: { exploreCatalogue: "Produktkatalog entdecken", spectrumEngineering: "HF- / MIKROWELLENTECHNIK", viewProducts: "Produkte ansehen", portfolio: "DR BULJA / PRODUKTPORTFOLIO", rangeTitle: "Das Produktsortiment", showingRecords: "{count} Produktdatensätze angezeigt", spotlight: "PRODUKT IM FOKUS", exploreRecord: "Technischen Datensatz öffnen", figure: "EMDASH-PRODUKTABBILDUNG", record: "DATENSATZ", records: "DATENSÄTZE", technicalRecord: "Technischer Datensatz", viewRecord: "Datensatz ansehen" },
    services: { spectrumEngineering: "HF- / MIKROWELLENTECHNIK", explore: "Services entdecken", engineeringServices: "ENGINEERING-SERVICES", expertiseTitle: "Unsere Expertise", specialization: "SPEZIALISIERUNG", specializationTitle: "Spezialisierung", groupsAria: "Servicegruppen", process: "ENGINEERING-PROZESS", processTitle: "Vom Konzept zur Produktion.", processIntro: "Sechs verbundene Stufen vom ersten Vorschlag bis zur Produktionsunterstützung.", processAlt: "Sechsstufiger HF-Engineering-Prozess", stages: ["Konzeptvorschlag", "Simulation & Bewertung", "Produktdesign", "Produktprototyping", "Test & Validierung", "Produktionsunterstützung"] },
  },
  es: {
    home: {
      ourExpertise: "Nuestra experiencia",
      productsEyebrow: "03 / PRODUCTOS DE RF Y MICROONDAS",
      productsIntro: "El trabajo de Dr Bulja incluye divisores variables de potencia de 10 GHz y filtros SIW de 52 GHz. Explore los dispositivos, sus especificaciones y los resultados medidos.",
      originalDocumentation: "DR BULJA / DOCUMENTACIÓN ORIGINAL",
      previousResearch: "Investigación anterior",
      nextResearch: "Investigación siguiente",
      frequencyLabel: "Frecuencia central",
      portsLabel: "Entrada / salidas",
      stagesLabel: "Etapas de atenuación",
      qualityLabel: "Factor Q",
      powerLabel: "Potencia RF",
      journalOf: "EL DIARIO CIENTÍFICO PERSONAL DE", heroLead: "Ingeniería RF, microondas e inalámbrica: de la investigación científica a las tecnologías prácticas.", exploreResearch: "Explorar investigación", aboutResearcher: "Sobre Dr Bulja", profileFigures: "Cifras del perfil profesional", yearsResearch: "Años de investigación", patentsFiled: "Patentes presentadas", scientificPublications: "Publicaciones científicas", spectrumEngineering: "INGENIERÍA RF / MICROONDAS / INALÁMBRICA", originalResearch: "01 / INVESTIGACIÓN ORIGINAL", ourResearch: "Nuestra investigación", browseResearch: "VER TODA LA INVESTIGACIÓN ↗", originalFigure: "FIGURA CIENTÍFICA ORIGINAL", readResearch: "Leer investigación", engineeringCapability: "02 / CAPACIDAD DE INGENIERÍA", engineeringPractice: "03 / PRÁCTICA DE INGENIERÍA", ourProducts: "Nuestros productos", exploreProducts: "EXPLORAR PRODUCTOS ↗", product: "PRODUCTO", viewRecord: "Ver ficha", invention: "04 / INVENCIÓN", ourPatents: "Nuestras patentes", inventionHeading: "Invención basada en evidencia.", inventionBody: "Explore las invenciones documentadas de RF, microondas e inalámbricas del archivo de Dr Bulja.", explorePatents: "Explorar archivo de patentes", technicalKnowledge: "05 / CONOCIMIENTO TÉCNICO", knowledgeHeading: "Talleres, tutoriales y soluciones", exploreEntry: "Explorar entrada", roleFallback: "CIENTÍFICO · INVENTOR · LÍDER DE INVESTIGACIÓN EN INGENIERÍA", summaryFallback: "Ingeniería RF, microondas e inalámbrica." },
    research: { articles: "ARTÍCULOS", byDrBulja: "POR DR. SENAD BULJA", editorSelection: "01 / SELECCIÓN EDITORIAL", viewFullArchive: "VER ARCHIVO COMPLETO", originalFigure: "FIGURA ORIGINAL", featuredResearch: "INVESTIGACIÓN DESTACADA", readResearch: "Leer la investigación", completeJournal: "02 / DIARIO COMPLETO", exploreResearch: "Explorar la investigación", visibleTitles: "TÍTULOS DE INVESTIGACIÓN VISIBLES", allResearch: "Toda la investigación", archiveSearch: "Buscar en el archivo de investigación", browsingArchive: "Explorando el archivo actual de EmDash", noMatching: "No hay investigaciones coincidentes.", closing: "Explore el pensamiento detrás de la tecnología.", closingEyebrow: "MÁS QUE UNA LISTA DE PUBLICACIONES", closingLead: "Explore las ideas", closingAccent: "detrás de la tecnología.", closingBody: "Descubra el trabajo en ingeniería RF, invenciones e investigación aplicada.", closingPatents: "Explorar patentes", closingAbout: "Conocer a Dr Bulja", closingContact: "Hablar de investigación" },
    workshops: { archiveKnowledgeSeries: "ARCHIVO / SERIE DE CONOCIMIENTO", explore: "Explorar talleres", library: "BIBLIOTECA DE TALLERES", sessions: "SESIONES", title: "Explorar los talleres.", selectTopic: "SELECCIONAR UN TEMA", featured: "TALLER DESTACADO", open: "Abrir taller", engineeringPractice: "PRÁCTICA DE INGENIERÍA", practiceTitle: "Del diseño a la medición." },
    patents: { browseArchive: "Explorar archivo de patentes", archive: "ARCHIVO", explore: "Explorar patentes", patentArchive: "ARCHIVO DE PATENTES", registryTitle: "El registro de invenciones.", searchTitles: "Buscar títulos de patentes", allRecords: "Todos los registros", records: "registros de EmDash", openDetails: "ABRA UN REGISTRO PARA VER LOS DETALLES", dossiers: "EXPEDIENTES", patentRecord: "REGISTRO DE PATENTE", dossier: "EXPEDIENTE DE PATENTE", readRecord: "Leer el registro de patente", figureCaption: "Figura de la entrada de patente de EmDash", noMatching: "No hay solicitudes coincidentes." },
    tutorials: { knowledgeSeries: "SERIE DE CONOCIMIENTO", explore: "Explorar tutoriales", library: "BIBLIOTECA DE TUTORIALES", practicalGuides: "GUÍAS PRÁCTICAS", title: "Las guías prácticas", read: "Leer tutorial", noMatching: "No hay tutoriales coincidentes." },
    solutions: { appliedEngineering: "INGENIERÍA APLICADA", explore: "Explorar soluciones", archive: "ARCHIVO DE SOLUCIONES", title: "Perspectivas de ingeniería", read: "Explorar solución", noMatching: "No hay soluciones coincidentes." },
    products: { exploreCatalogue: "Explorar catálogo de productos", spectrumEngineering: "INGENIERÍA RF / MICROONDAS", viewProducts: "Ver productos", portfolio: "DR BULJA / PORTAFOLIO DE PRODUCTOS", rangeTitle: "La gama de productos", showingRecords: "Mostrando {count} fichas de producto", spotlight: "PRODUCTO DESTACADO", exploreRecord: "Explorar ficha técnica", figure: "FIGURA DE PRODUCTO EMDASH", record: "FICHA", records: "FICHAS", technicalRecord: "Ficha técnica", viewRecord: "Ver ficha" },
    services: { spectrumEngineering: "INGENIERÍA RF / MICROONDAS", explore: "Explorar servicios", engineeringServices: "SERVICIOS DE INGENIERÍA", expertiseTitle: "Nuestra experiencia", specialization: "ESPECIALIZACIÓN", specializationTitle: "Especialización", groupsAria: "Grupos de servicios", process: "PROCESO DE INGENIERÍA", processTitle: "Del concepto a la producción.", processIntro: "Seis etapas conectadas, desde la propuesta inicial hasta el soporte de producción.", processAlt: "Proceso de ingeniería RF de seis etapas", stages: ["Propuesta conceptual", "Simulación y evaluación", "Diseño de producto", "Prototipado de producto", "Pruebas y validación", "Soporte de producción"] },
  },
  ja: {
    home: {
      ourExpertise: "専門技術",
      productsEyebrow: "03 / RF・マイクロ波製品",
      productsIntro: "Dr Buljaの技術には、10 GHz可変電力分配器や52 GHz SIW帯域通過フィルタなどがあります。実機、仕様、測定結果をご覧ください。",
      originalDocumentation: "DR BULJA / 原資料",
      previousResearch: "前の研究",
      nextResearch: "次の研究",
      frequencyLabel: "中心周波数",
      portsLabel: "入力 / 出力",
      stagesLabel: "減衰段数",
      qualityLabel: "Q値",
      powerLabel: "RF電力",
      journalOf: "個人科学ジャーナル", heroLead: "RF・マイクロ波・無線工学 — 科学的探究から実用技術へ。", exploreResearch: "研究を見る", aboutResearcher: "Dr Buljaについて", profileFigures: "専門プロフィールの数値", yearsResearch: "研究年数", patentsFiled: "出願特許", scientificPublications: "科学出版物", spectrumEngineering: "RF / マイクロ波 / 無線工学", originalResearch: "01 / オリジナル研究", ourResearch: "研究", browseResearch: "すべての研究を見る ↗", originalFigure: "オリジナル科学図", readResearch: "研究を読む", engineeringCapability: "02 / エンジニアリング能力", engineeringPractice: "03 / エンジニアリング実践", ourProducts: "製品", exploreProducts: "製品を見る ↗", product: "製品", viewRecord: "記録を見る", invention: "04 / 発明", ourPatents: "特許", inventionHeading: "証拠に基づく発明。", inventionBody: "Dr Buljaのアーカイブに記録されたRF・マイクロ波・無線の発明をご覧ください。", explorePatents: "特許アーカイブを見る", technicalKnowledge: "05 / 技術知識", knowledgeHeading: "ワークショップ、チュートリアル、ソリューション", exploreEntry: "項目を見る", roleFallback: "科学者 · 発明家 · エンジニアリング研究リーダー", summaryFallback: "RF・マイクロ波・無線工学。" },
    research: { articles: "記事", byDrBulja: "DR. SENAD BULJA", editorSelection: "01 / 編集部セレクション", viewFullArchive: "全アーカイブを見る", originalFigure: "オリジナル図", featuredResearch: "注目の研究", readResearch: "研究を読む", completeJournal: "02 / 完全ジャーナル", exploreResearch: "研究を見る", visibleTitles: "表示中の研究タイトル", allResearch: "すべての研究", archiveSearch: "研究アーカイブ検索", browsingArchive: "現在のEmDashアーカイブを閲覧中", noMatching: "一致する研究はありません。", closing: "技術の背後にある思考を探る。", closingEyebrow: "論文リストの先へ", closingLead: "技術を支える", closingAccent: "発想を探る。", closingBody: "RF工学、発明、応用研究にわたる幅広い取り組みをご覧ください。", closingPatents: "特許を見る", closingAbout: "Dr Buljaを知る", closingContact: "研究について相談" },
    workshops: { archiveKnowledgeSeries: "アーカイブ / ナレッジシリーズ", explore: "ワークショップを見る", library: "ワークショップライブラリ", sessions: "セッション", title: "ワークショップを見る。", selectTopic: "トピックを選択", featured: "注目のワークショップ", open: "ワークショップを開く", engineeringPractice: "エンジニアリング実践", practiceTitle: "設計から測定へ。" },
    patents: { browseArchive: "特許アーカイブを見る", archive: "アーカイブ", explore: "特許を見る", patentArchive: "特許アーカイブ", registryTitle: "発明登録簿。", searchTitles: "特許タイトルを検索", allRecords: "すべての記録", records: "EmDash記録", openDetails: "記録を開いて詳細を表示", dossiers: "資料", patentRecord: "特許記録", dossier: "特許資料", readRecord: "特許記録を読む", figureCaption: "EmDash特許エントリの図", noMatching: "一致する出願はありません。" },
    tutorials: { knowledgeSeries: "ナレッジシリーズ", explore: "チュートリアルを見る", library: "チュートリアルライブラリ", practicalGuides: "実践ガイド", title: "実践ガイド", read: "チュートリアルを読む", noMatching: "一致するチュートリアルはありません。" },
    solutions: { appliedEngineering: "応用エンジニアリング", explore: "ソリューションを見る", archive: "ソリューションアーカイブ", title: "エンジニアリングの視点", read: "ソリューションを見る", noMatching: "一致するソリューションはありません。" },
    products: { exploreCatalogue: "製品カタログを見る", spectrumEngineering: "RF / マイクロ波工学", viewProducts: "製品を見る", portfolio: "DR BULJA / 製品ポートフォリオ", rangeTitle: "製品ラインナップ", showingRecords: "{count}件の製品記録を表示", spotlight: "注目製品", exploreRecord: "技術記録を見る", figure: "EMDASH製品図", record: "記録", records: "記録", technicalRecord: "技術記録", viewRecord: "記録を見る" },
    services: { spectrumEngineering: "RF / マイクロ波工学", explore: "サービスを見る", engineeringServices: "エンジニアリングサービス", expertiseTitle: "専門性", specialization: "専門分野", specializationTitle: "専門分野", groupsAria: "サービスグループ", process: "エンジニアリング工程", processTitle: "構想から生産へ。", processIntro: "初期提案から生産支援まで、6つの連続した工程です。", processAlt: "6段階のRFエンジニアリング工程", stages: ["コンセプト提案", "シミュレーション・評価", "製品設計", "製品試作", "試験・検証", "生産支援"] },
  },
  ko: {
    home: {
      ourExpertise: "전문 역량",
      productsEyebrow: "03 / RF 및 마이크로파 제품",
      productsIntro: "Dr Bulja의 기술에는 10 GHz 가변 전력 분배기와 52 GHz SIW 대역통과 필터가 포함됩니다. 실제 장치, 사양 및 측정 성능을 살펴보세요.",
      originalDocumentation: "DR BULJA / 원본 자료",
      previousResearch: "이전 연구",
      nextResearch: "다음 연구",
      frequencyLabel: "중심 주파수",
      portsLabel: "입력 / 출력",
      stagesLabel: "감쇠 단계",
      qualityLabel: "Q 계수",
      powerLabel: "RF 출력",
      journalOf: "개인 과학 저널", heroLead: "RF·마이크로파·무선 엔지니어링 — 과학적 탐구에서 실용 기술까지.", exploreResearch: "연구 살펴보기", aboutResearcher: "Dr Bulja 소개", profileFigures: "전문 프로필 수치", yearsResearch: "연구 경력", patentsFiled: "출원 특허", scientificPublications: "과학 출판물", spectrumEngineering: "RF / 마이크로파 / 무선 엔지니어링", originalResearch: "01 / 원본 연구", ourResearch: "연구", browseResearch: "모든 연구 보기 ↗", originalFigure: "원본 과학 도표", readResearch: "연구 읽기", engineeringCapability: "02 / 엔지니어링 역량", engineeringPractice: "03 / 엔지니어링 실무", ourProducts: "제품", exploreProducts: "제품 살펴보기 ↗", product: "제품", viewRecord: "기록 보기", invention: "04 / 발명", ourPatents: "특허", inventionHeading: "근거에서 시작하는 발명.", inventionBody: "Dr Bulja의 아카이브에 기록된 RF·마이크로파·무선 발명을 살펴보세요.", explorePatents: "특허 아카이브 보기", technicalKnowledge: "05 / 기술 지식", knowledgeHeading: "워크숍, 튜토리얼 및 솔루션", exploreEntry: "항목 보기", roleFallback: "과학자 · 발명가 · 엔지니어링 연구 리더", summaryFallback: "RF·마이크로파·무선 엔지니어링." },
    research: { articles: "기사", byDrBulja: "DR. SENAD BULJA", editorSelection: "01 / 편집자 선정", viewFullArchive: "전체 아카이브 보기", originalFigure: "원본 도표", featuredResearch: "주요 연구", readResearch: "연구 읽기", completeJournal: "02 / 전체 저널", exploreResearch: "연구 살펴보기", visibleTitles: "표시 중인 연구 제목", allResearch: "모든 연구", archiveSearch: "연구 아카이브 검색", browsingArchive: "현재 EmDash 아카이브 탐색 중", noMatching: "일치하는 연구가 없습니다.", closing: "기술 뒤의 사고를 살펴보세요.", closingEyebrow: "논문 목록 그 이상의 이야기", closingLead: "기술 뒤에 있는", closingAccent: "아이디어를 탐구하세요.", closingBody: "RF 엔지니어링, 발명 및 응용 연구 전반의 작업을 살펴보세요.", closingPatents: "특허 살펴보기", closingAbout: "Dr Bulja 알아보기", closingContact: "연구 상담하기" },
    workshops: { archiveKnowledgeSeries: "아카이브 / 지식 시리즈", explore: "워크숍 살펴보기", library: "워크숍 라이브러리", sessions: "세션", title: "워크숍 살펴보기.", selectTopic: "주제 선택", featured: "주요 워크숍", open: "워크숍 열기", engineeringPractice: "엔지니어링 실무", practiceTitle: "설계에서 측정까지." },
    patents: { browseArchive: "특허 아카이브 보기", archive: "아카이브", explore: "특허 살펴보기", patentArchive: "특허 아카이브", registryTitle: "발명 등록부.", searchTitles: "특허 제목 검색", allRecords: "모든 기록", records: "EmDash 기록", openDetails: "기록을 열어 상세 정보 보기", dossiers: "자료", patentRecord: "특허 기록", dossier: "특허 자료", readRecord: "특허 기록 읽기", figureCaption: "EmDash 특허 항목의 도표", noMatching: "일치하는 출원이 없습니다." },
    tutorials: { knowledgeSeries: "지식 시리즈", explore: "튜토리얼 살펴보기", library: "튜토리얼 라이브러리", practicalGuides: "실전 가이드", title: "실전 가이드", read: "튜토리얼 읽기", noMatching: "일치하는 튜토리얼이 없습니다." },
    solutions: { appliedEngineering: "응용 엔지니어링", explore: "솔루션 살펴보기", archive: "솔루션 아카이브", title: "엔지니어링 관점", read: "솔루션 살펴보기", noMatching: "일치하는 솔루션이 없습니다." },
    products: { exploreCatalogue: "제품 카탈로그 보기", spectrumEngineering: "RF / 마이크로파 엔지니어링", viewProducts: "제품 보기", portfolio: "DR BULJA / 제품 포트폴리오", rangeTitle: "제품군", showingRecords: "제품 기록 {count}개 표시", spotlight: "주요 제품", exploreRecord: "기술 기록 보기", figure: "EMDASH 제품 도표", record: "기록", records: "기록", technicalRecord: "기술 기록", viewRecord: "기록 보기" },
    services: { spectrumEngineering: "RF / 마이크로파 엔지니어링", explore: "서비스 살펴보기", engineeringServices: "엔지니어링 서비스", expertiseTitle: "전문성", specialization: "전문 분야", specializationTitle: "전문 분야", groupsAria: "서비스 그룹", process: "엔지니어링 프로세스", processTitle: "개념에서 생산까지.", processIntro: "초기 제안부터 생산 지원까지 이어지는 6단계입니다.", processAlt: "6단계 RF 엔지니어링 프로세스", stages: ["개념 제안", "시뮬레이션 및 평가", "제품 설계", "제품 프로토타이핑", "시험 및 검증", "생산 지원"] },
  },
  zh: {
    home: {
      ourExpertise: "我们的专长",
      productsEyebrow: "03 / 射频与微波产品",
      productsIntro: "Dr Bulja 的工程成果包括 10 GHz 可变功率分配器和 52 GHz SIW 带通滤波器。了解原始器件、技术规格与测量性能。",
      originalDocumentation: "DR BULJA / 原始技术资料",
      previousResearch: "上一篇研究",
      nextResearch: "下一篇研究",
      frequencyLabel: "中心频率",
      portsLabel: "输入 / 输出",
      stagesLabel: "衰减级数",
      qualityLabel: "品质因数",
      powerLabel: "射频功率",
      journalOf: "个人科学期刊", heroLead: "射频、微波与无线工程——从科学研究走向实用技术。", exploreResearch: "浏览研究", aboutResearcher: "关于 Dr Bulja", profileFigures: "专业履历数据", yearsResearch: "研究年限", patentsFiled: "已提交专利", scientificPublications: "科学出版物", spectrumEngineering: "射频 / 微波 / 无线工程", originalResearch: "01 / 原创研究", ourResearch: "我们的研究", browseResearch: "浏览全部研究 ↗", originalFigure: "原创科学图", readResearch: "阅读研究", engineeringCapability: "02 / 工程能力", engineeringPractice: "03 / 工程实践", ourProducts: "我们的产品", exploreProducts: "浏览产品 ↗", product: "产品", viewRecord: "查看记录", invention: "04 / 发明", ourPatents: "我们的专利", inventionHeading: "以证据驱动发明。", inventionBody: "浏览 Dr Bulja 档案中记录的射频、微波与无线发明。", explorePatents: "浏览专利档案", technicalKnowledge: "05 / 技术知识", knowledgeHeading: "研讨会、教程与解决方案", exploreEntry: "查看条目", roleFallback: "科学家 · 发明家 · 工程研究负责人", summaryFallback: "射频、微波与无线工程。" },
    research: { articles: "文章", byDrBulja: "DR. SENAD BULJA", editorSelection: "01 / 编辑精选", viewFullArchive: "查看完整档案", originalFigure: "原始图", featuredResearch: "精选研究", readResearch: "阅读研究", completeJournal: "02 / 完整期刊", exploreResearch: "浏览研究", visibleTitles: "可见研究标题", allResearch: "全部研究", archiveSearch: "研究档案搜索", browsingArchive: "正在浏览当前 EmDash 档案", noMatching: "没有匹配的研究。", closing: "探索技术背后的思考。", closingEyebrow: "不止于论文目录", closingLead: "探索技术背后的", closingAccent: "思考与创新。", closingBody: "了解射频工程、发明和应用研究领域的更多工作。", closingPatents: "浏览专利", closingAbout: "了解 Dr Bulja", closingContact: "交流研究" },
    workshops: { archiveKnowledgeSeries: "档案 / 知识系列", explore: "浏览研讨会", library: "研讨会资料库", sessions: "场", title: "浏览研讨会。", selectTopic: "选择主题", featured: "精选研讨会", open: "打开研讨会", engineeringPractice: "工程实践", practiceTitle: "从设计到测量。" },
    patents: { browseArchive: "浏览专利档案", archive: "档案", explore: "浏览专利", patentArchive: "专利档案", registryTitle: "发明登记册。", searchTitles: "搜索专利标题", allRecords: "全部记录", records: "EmDash 记录", openDetails: "打开记录查看详情", dossiers: "档案", patentRecord: "专利记录", dossier: "专利档案", readRecord: "阅读专利记录", figureCaption: "来自 EmDash 专利条目的图", noMatching: "没有匹配的申请。" },
    tutorials: { knowledgeSeries: "知识系列", explore: "浏览教程", library: "教程资料库", practicalGuides: "实用指南", title: "实用指南", read: "阅读教程", noMatching: "没有匹配的教程。" },
    solutions: { appliedEngineering: "应用工程", explore: "浏览解决方案", archive: "解决方案档案", title: "工程视角", read: "浏览解决方案", noMatching: "没有匹配的解决方案。" },
    products: { exploreCatalogue: "浏览产品目录", spectrumEngineering: "射频 / 微波工程", viewProducts: "查看产品", portfolio: "DR BULJA / 产品组合", rangeTitle: "产品系列", showingRecords: "显示 {count} 条产品记录", spotlight: "精选产品", exploreRecord: "查看技术记录", figure: "EMDASH 产品图", record: "记录", records: "记录", technicalRecord: "技术记录", viewRecord: "查看记录" },
    services: { spectrumEngineering: "射频 / 微波工程", explore: "浏览服务", engineeringServices: "工程服务", expertiseTitle: "我们的专长", specialization: "专业领域", specializationTitle: "专业领域", groupsAria: "服务分组", process: "工程流程", processTitle: "从概念到生产。", processIntro: "从初步方案到生产支持，共六个相互衔接的阶段。", processAlt: "六阶段射频工程流程", stages: ["概念方案", "仿真与评估", "产品设计", "产品原型", "测试与验证", "生产支持"] },
  },
} satisfies Record<SiteLocale, ScientificCopy>;

export function getScientificCopy(locale: SiteLocale): ScientificCopy {
  return COPY[locale];
}

export function interpolateScientificCopy(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}
