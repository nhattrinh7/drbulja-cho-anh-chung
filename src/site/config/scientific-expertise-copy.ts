import type { SiteLocale } from "./locale";

/**
 * Approved homepage Expertise editorial copy for installations where the
 * published Home Page predates the `expertise` Page Block.
 *
 * The preferred source is still `home.data.layout` from EmDash. This fallback
 * exists because deploying the frontend does not reseed D1, and the older
 * published Home entries contain no `expertise` block. Unlike an arbitrary
 * list of Services, these three cards faithfully describe the approved demo.
 * Once an `expertise` block is published, its editor-owned items take priority.
 */
export interface ScientificExpertiseCard {
  readonly icon: "simulation" | "filter" | "manufacturing";
  readonly title: string;
  readonly description: string;
}

const expertiseCopy = {
  en: [
    {
      icon: "simulation",
      title: "Simulation & Evaluations",
      description: "We can rapidly create concept designs using protected distributed resonator technology, where we provide an optimum solution based on input parameters, such as size, insertion losses, spurious response, power handling capability and temperature stability. We also optimize the designs for particular manufacturing constraints, processes and capabilities.",
    },
    {
      icon: "filter",
      title: "Specialized Filter Design",
      description: "We have a strong portfolio of patented technologies available for adaption and licensing across a range of frequencies and specifications based on our patented distributed filter technology with over 20 years of world-class filter research and design expertise. We partner with our customers during all stages of the product — from initial concept designs, to prototypes to manufacturing products at scale.",
    },
    {
      icon: "manufacturing",
      title: "Manufacturing Validation",
      description: "We have expert manufacturing partners globally using state of the art manufacturing techniques to rapidly produce novel, superior and cost-effective filter solutions to suit all our customers' needs.",
    },
  ],
  fr: [
    {
      icon: "simulation",
      title: "Simulation et évaluations",
      description: "Nous pouvons élaborer rapidement des concepts grâce à notre technologie protégée de résonateurs distribués et proposer une solution optimale en fonction des paramètres d’entrée, tels que les dimensions, les pertes d’insertion, les réponses parasites, la tenue en puissance et la stabilité thermique. Nous optimisons également les conceptions selon les contraintes, les procédés et les capacités de fabrication propres à chaque projet.",
    },
    {
      icon: "filter",
      title: "Conception de filtres spécialisés",
      description: "Nous disposons d’un solide portefeuille de technologies brevetées, adaptables et disponibles sous licence pour différentes fréquences et spécifications. Il repose sur notre technologie brevetée de filtres distribués et sur plus de vingt ans d’expertise de premier plan en recherche et conception de filtres. Nous accompagnons nos clients à toutes les étapes du produit : du concept initial au prototype, puis à la fabrication à grande échelle.",
    },
    {
      icon: "manufacturing",
      title: "Validation de la fabrication",
      description: "Nous collaborons avec des partenaires de fabrication spécialisés dans le monde entier, qui utilisent des techniques de pointe pour produire rapidement des solutions de filtrage innovantes, performantes et économiques, adaptées aux besoins de chaque client.",
    },
  ],
  de: [
    {
      icon: "simulation",
      title: "Simulation und Bewertung",
      description: "Mithilfe unserer geschützten Technologie verteilter Resonatoren entwickeln wir in kurzer Zeit Konzeptentwürfe und erarbeiten optimale Lösungen auf Grundlage von Eingangsparametern wie Größe, Einfügedämpfung, unerwünschten Resonanzen, Belastbarkeit und Temperaturstabilität. Dabei berücksichtigen und optimieren wir auch die jeweiligen Fertigungsbedingungen, Verfahren und Möglichkeiten.",
    },
    {
      icon: "filter",
      title: "Spezialisierte Filterentwicklung",
      description: "Wir verfügen über ein umfangreiches Portfolio patentierter Technologien, die sich für unterschiedliche Frequenzen und Spezifikationen anpassen und lizenzieren lassen. Grundlage sind unsere patentierte Technologie verteilter Filter und mehr als 20 Jahre erstklassige Erfahrung in der Filterforschung und -entwicklung. Wir begleiten unsere Kunden in jeder Produktphase – vom ersten Konzept über Prototypen bis zur Fertigung im großen Maßstab.",
    },
    {
      icon: "manufacturing",
      title: "Fertigungsvalidierung",
      description: "Unsere erfahrenen Fertigungspartner weltweit nutzen modernste Verfahren, um rasch innovative, leistungsfähige und kosteneffiziente Filterlösungen herzustellen, die den Anforderungen unserer Kunden entsprechen.",
    },
  ],
  es: [
    {
      icon: "simulation",
      title: "Simulación y evaluaciones",
      description: "Podemos desarrollar rápidamente diseños conceptuales mediante nuestra tecnología protegida de resonadores distribuidos y ofrecer una solución óptima según los parámetros de entrada, como el tamaño, las pérdidas de inserción, la respuesta espuria, la capacidad de manejo de potencia y la estabilidad térmica. También optimizamos los diseños conforme a las restricciones, los procesos y las capacidades de fabricación de cada proyecto.",
    },
    {
      icon: "filter",
      title: "Diseño especializado de filtros",
      description: "Contamos con una amplia cartera de tecnologías patentadas que pueden adaptarse y licenciarse para distintas frecuencias y especificaciones. Se basa en nuestra tecnología patentada de filtros distribuidos y en más de 20 años de experiencia de primer nivel en investigación y diseño de filtros. Colaboramos con nuestros clientes en todas las etapas del producto: desde los conceptos iniciales hasta los prototipos y la fabricación a escala.",
    },
    {
      icon: "manufacturing",
      title: "Validación de fabricación",
      description: "Trabajamos con socios expertos de fabricación en todo el mundo que emplean técnicas de última generación para producir rápidamente soluciones de filtrado innovadoras, superiores y rentables, adaptadas a las necesidades de cada cliente.",
    },
  ],
  ja: [
    {
      icon: "simulation",
      title: "シミュレーションと評価",
      description: "独自の分布共振器技術を活用して、コンセプト設計を迅速に作成します。寸法、挿入損失、スプリアス応答、電力耐性、温度安定性などの入力条件に基づき、最適なソリューションを提案します。また、製造上の制約、工程、設備能力に合わせて設計を最適化します。",
    },
    {
      icon: "filter",
      title: "特殊フィルター設計",
      description: "当社は特許取得済みの分布型フィルター技術を基盤として、幅広い周波数帯域と仕様に対応する技術ポートフォリオを有し、応用・ライセンス提供が可能です。20年以上にわたる世界水準のフィルター研究・設計の専門知識を活かし、初期コンセプト、試作、量産に至るまで、製品開発のすべての段階でお客様と協力します。",
    },
    {
      icon: "manufacturing",
      title: "製造検証",
      description: "世界各地の専門製造パートナーと連携し、最先端の製造技術を用いて、お客様のニーズに合った革新的で高性能、かつ費用対効果の高いフィルターソリューションを迅速に製造します。",
    },
  ],
  ko: [
    {
      icon: "simulation",
      title: "시뮬레이션 및 평가",
      description: "보호된 분산 공진기 기술을 활용해 개념 설계를 신속하게 개발하고, 크기, 삽입 손실, 불요 응답, 전력 처리 능력, 온도 안정성 등의 입력 조건에 따라 최적의 솔루션을 제공합니다. 또한 각 프로젝트의 제조 제약 조건, 공정 및 생산 역량에 맞춰 설계를 최적화합니다.",
    },
    {
      icon: "filter",
      title: "특수 필터 설계",
      description: "당사는 특허받은 분산 필터 기술과 20년 이상의 세계적 수준의 필터 연구·설계 경험을 바탕으로, 다양한 주파수와 사양에 맞춰 적용 및 라이선스할 수 있는 폭넓은 특허 기술 포트폴리오를 보유하고 있습니다. 초기 개념 설계부터 시제품 제작, 대규모 생산까지 제품 개발의 모든 단계에서 고객과 협력합니다.",
    },
    {
      icon: "manufacturing",
      title: "제조 검증",
      description: "전 세계의 전문 제조 파트너와 협력하여 최신 제조 기술로 고객의 요구에 맞는 혁신적이고 우수하며 비용 효율적인 필터 솔루션을 신속하게 생산합니다.",
    },
  ],
  zh: [
    {
      icon: "simulation",
      title: "仿真与评估",
      description: "我们利用受保护的分布式谐振器技术快速完成概念设计，并根据尺寸、插入损耗、杂散响应、功率处理能力及温度稳定性等输入参数提供优化方案。同时，我们也会针对具体制造限制、工艺和生产能力优化设计。",
    },
    {
      icon: "filter",
      title: "专业滤波器设计",
      description: "我们拥有丰富的专利技术组合，可根据不同频段和技术规格进行适配及许可。依托自主专利分布式滤波器技术和二十余年世界一流水平的滤波器研发经验，我们与客户合作完成产品开发的各个阶段：从初始概念设计、样机制作到规模化生产。",
    },
    {
      icon: "manufacturing",
      title: "制造验证",
      description: "我们与全球专业制造合作伙伴协作，采用先进的制造工艺，快速生产满足客户需求的创新型、高性能且经济高效的滤波器解决方案。",
    },
  ],
} as const satisfies Record<SiteLocale, readonly ScientificExpertiseCard[]>;

export function getScientificExpertiseFallback(locale: SiteLocale): readonly ScientificExpertiseCard[] {
  return expertiseCopy[locale];
}
