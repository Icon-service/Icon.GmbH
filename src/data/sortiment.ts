import type { Block } from "./leistungen";
import { PLANNER_BAUREIHEN, type PlannerCategory } from "./plannerCatalog";

// Pro Baureihe eine Seite; `categories` (nach Größen gruppiert) kommt direkt aus
// plannerCatalog.ts, damit Sortiment-Seite und Grundrissplaner übereinstimmen.

export type SpecSection = {
  heading: string;
  rows: { label: string; value: string }[];
};

export type DimensionRow = {
  size: string;
  outer: string;
  inner: string;
  area: string;
  weight: string;
};

export type InsulationRow = {
  material: string;
  thickness: string;
  uValue: string;
};

export type TechnicalDescription = {
  sourceNote: string;
  dimensions: DimensionRow[];
  sections: SpecSection[];
  insulationTable: InsulationRow[];
  loadNote: string;
  extraSections?: SpecSection[];
};

export type SortimentProduct = {
  id: string;
  slugDe: string;
  slugEn: string;
  name: { de: string; en: string };
  excerpt: { de: string; en: string };
  heroLead: { de: string; en: string };
  introExtra?: string;
  categories: PlannerCategory[];
  detailBlocksDe: Block[];
  technicalDescription: TechnicalDescription;
};

const SOURCE_NOTE =
  "Technische Änderungen vorbehalten. Maße und Kennwerte werden im Angebot verbindlich bestätigt.";

function technicalSections(d: {
  einsatzdauer: string;
  einsatzart: string;
  konstruktion: string;
  nutzlast: string;
  schneelast: string;
  brandschutz: string;
  dach: string;
  wand: string;
  boden: string;
  laenge: string;
  breite: string;
  aussenhoehe: string;
  raumhoehe: string;
}): SpecSection[] {
  return [
    {
      heading: "Einsatz",
      rows: [
        { label: "Einsatzdauer", value: d.einsatzdauer },
        { label: "Einsatzart", value: d.einsatzart },
        { label: "Konstruktion", value: d.konstruktion },
      ],
    },
    {
      heading: "Tragfähigkeit & Brandschutz",
      rows: [
        { label: "Typenstatik", value: "3-geschossig" },
        { label: "Nutzlast", value: d.nutzlast },
        { label: "Schneelast", value: d.schneelast },
        { label: "Brandschutz", value: d.brandschutz },
      ],
    },
    {
      heading: "Wärmedurchgangskoeffizient",
      rows: [
        { label: "Dach", value: d.dach },
        { label: "Wand", value: d.wand },
        { label: "Boden", value: d.boden },
      ],
    },
    {
      heading: "Abmessung",
      rows: [
        { label: "Länge", value: d.laenge },
        { label: "Breite", value: d.breite },
        { label: "Außenhöhe", value: d.aussenhoehe },
        { label: "Raumhöhe", value: d.raumhoehe },
      ],
    },
  ];
}

function categoriesFor(baureiheId: string): PlannerCategory[] {
  return PLANNER_BAUREIHEN.find((b) => b.id === baureiheId)!.categories;
}

export const sortiment: SortimentProduct[] = [
  {
    id: "icon-basic",
    slugDe: "icon-basic",
    slugEn: "icon-basic",
    name: { de: "ICON Basic", en: "ICON Basic" },
    excerpt: {
      de: "Die wirtschaftliche Standardlösung für Baustellenunterkünfte, Baustellenbüros und Sanitärcontainer — als temporäre Lösung bei Umbau- oder Sanierungsmaßnahmen.",
      en: "The economical standard solution for site accommodation, site offices and sanitary containers — a temporary solution during renovation work.",
    },
    heroLead: {
      de: "ICON Basic ist die wirtschaftliche Einstiegslösung für die Bauindustrie — vollverzinkter, geschweißter Stahlrahmen mit Sandwichwänden, ideal für Baustellenunterkünfte, Baustellenbüros und Sanitärcontainer bei temporärem Bedarf.",
      en: "ICON Basic is the economical entry-level solution for the construction industry — fully galvanized, welded steel frame with sandwich walls, ideal for site accommodation, site offices and sanitary containers for temporary needs.",
    },
    categories: categoriesFor("icon-basic"),
    detailBlocksDe: [
      {
        type: "paragraphs",
        heading: "Produktbeschreibung und Einsatzbereiche",
        text: [
          "ICON Basic ist die wirtschaftliche Standardlösung für die Bauindustrie: Baustellenunterkünfte, Baustellenbüros und Sanitärcontainer, sowie Übergangslösungen bei Umbau- und Sanierungsmaßnahmen.",
          "Vollverzinkter, geschweißter Stahlrahmen mit Sandwichwänden auf PU-Kernbasis — eine robuste, kosteneffiziente Bauweise für temporäre Standorte mit hohem Praxisbedarf.",
        ],
      },
    ],
    technicalDescription: {
      sourceNote: SOURCE_NOTE,
      dimensions: [],
      sections: technicalSections({
        einsatzdauer: "Temporäre Lösung",
        einsatzart: "Baustellenunterkünfte, Baustellenbüros, Sanitärcontainer, Übergangslösung bei Umbau-/Sanierungsmaßnahmen",
        konstruktion: "Vollverzinkter, geschweißter Stahlrahmen, Sandwichwände mit PU-Kern",
        nutzlast: "2,0 kN/m²",
        schneelast: "1,0 kN/m²",
        brandschutz: "auf Anfrage",
        dach: "U = 0,412 W/m²K",
        wand: "U = 0,380 W/m²K",
        boden: "U = 0,598 W/m²K",
        laenge: "6,058 m",
        breite: "2,438 m",
        aussenhoehe: "2,800 m",
        raumhoehe: "2,500 m",
      }),
      insulationTable: [],
      loadNote: "Nutzlast 2,0 kN/m², Dach-Schneelast im Standard 1,0 kN/m² (Verstärkung auf Anfrage). Die zulässige Schneelast am Aufstellort ist vor Bestellung zu prüfen.",
    },
  },
  {
    id: "icon-standard",
    slugDe: "icon-standard",
    slugEn: "icon-standard",
    name: { de: "ICON Standard", en: "ICON Standard" },
    excerpt: {
      de: "Die flexible, individuelle Lösung für temporäre Nutzung bis 24 Monate — als Bürogebäude, Schule, Kindergarten oder Übergangslösung bei Umbau- und Sanierungsmaßnahmen.",
      en: "The flexible, customisable solution for temporary use up to 24 months — as office building, school, kindergarten or interim solution during renovation.",
    },
    heroLead: {
      de: "ICON Standard ist die richtige Wahl, wenn kurzfristig und temporär Raum benötigt wird — als Baubüro, Schule, Kindergarten oder Übergangslösung während Umbau oder Sanierung. Stahlrahmen mit Profilblechwänden, bis zu dreigeschossig kombinierbar.",
      en: "ICON Standard is the right choice when space is needed quickly and temporarily — as a site office, school, kindergarten or interim solution during renovation. Steel frame with profiled sheet walls, combinable up to three storeys.",
    },
    categories: categoriesFor("icon-standard"),
    detailBlocksDe: [
      {
        type: "paragraphs",
        heading: "Produktbeschreibung und Einsatzbereiche",
        text: [
          "ICON Standard deckt die klassischen temporären Einsatzfälle ab: Bürogebäude, Schulen oder Kindergärten sowie Übergangslösungen bei Umbau- und Sanierungsmaßnahmen, in der Regel bis 24 Monate Standzeit.",
          "Die Baureihe umfasst Raum- und Flurcontainer, Treppencontainer für mehrgeschossige Anlagen sowie Sanitärcontainer in verschiedenen WC- und Duschausführungen — alle mit denselben Grundmaßen kombinierbar.",
        ],
      },
    ],
    technicalDescription: {
      sourceNote: SOURCE_NOTE,
      dimensions: [],
      sections: technicalSections({
        einsatzdauer: "Temporäre Lösung bis 24 Monate",
        einsatzart: "Bürogebäude, Schulen oder Kindergärten, Übergangslösung bei Umbau-/Sanierungsmaßnahmen",
        konstruktion: "Stahlrahmen mit Profilblechwänden",
        nutzlast: "2,0–5,0 kN/m²",
        schneelast: "1,5 kN/m²",
        brandschutz: "analog F30",
        dach: "U = 0,510 W/m²K",
        wand: "U = 0,641 W/m²K",
        boden: "U = 0,598 W/m²K",
        laenge: "6,058–10,000 m",
        breite: "2,438 / 3,000 m",
        aussenhoehe: "2,800 m",
        raumhoehe: "2,500 m",
      }),
      insulationTable: [],
      loadNote: "Nutzlast 2,0–5,0 kN/m², Dach-Schneelast im Standard 1,5 kN/m² (Verstärkung auf Anfrage). Die zulässige Schneelast am Aufstellort ist vor Bestellung zu prüfen.",
    },
  },
  {
    id: "icon-comfort",
    slugDe: "icon-comfort",
    slugEn: "icon-comfort",
    name: { de: "ICON Comfort", en: "ICON Comfort" },
    excerpt: {
      de: "Die langfristige Mietlösung in Modulbauweise — für Büro- und Verwaltungsgebäude, die dauerhaft ab 60 Monaten Komfort und Architektur auf hohem Niveau bieten sollen.",
      en: "The long-term rental solution in modular construction — for office and administration buildings that need lasting comfort and architecture from 60 months onward.",
    },
    heroLead: {
      de: "ICON Comfort vereint die Flexibilität eines Mietsystems mit dem Komfort eines auf Langzeitnutzung ausgelegten Modulgebäudes — für Empfangsgebäude, Büro- und Verwaltungsflächen mit hohem Anspruch an Architektur und Ausstattung.",
      en: "ICON Comfort combines the flexibility of a rental system with the comfort of a module building designed for long-term use — for reception buildings, office and administration space with high architectural and fit-out standards.",
    },
    categories: categoriesFor("icon-comfort"),
    detailBlocksDe: [
      {
        type: "paragraphs",
        heading: "Produktbeschreibung und Einsatzbereiche",
        text: [
          "ICON Comfort ist die langfristige Mietlösung in Modulbauweise, ab etwa 60 Monaten Standzeit — für Büro- und Verwaltungsgebäude, beispielsweise Empfangsgebäude, als Neubau, Anbau oder Aufstockung.",
          "Raummodule, Funktionsmodule (WC-Bereiche) und Treppenmodule lassen sich zu vollständigen, mehrgeschossigen Bürogebäuden mit durchdachter Architektur kombinieren.",
        ],
      },
    ],
    technicalDescription: {
      sourceNote: SOURCE_NOTE,
      dimensions: [],
      sections: technicalSections({
        einsatzdauer: "Langfristige Lösung ab 60 Monate",
        einsatzart: "Büro- und Verwaltungsgebäude, bspw. Empfangsgebäude als Neubau, Anbau, Aufstockung",
        konstruktion: "Stahlrahmen mit Zusatzfassade",
        nutzlast: "3,0–5,0 kN/m²",
        schneelast: "1,5 kN/m²",
        brandschutz: "analog F30–F90",
        dach: "U ≤ 0,200 W/m²K (mit Zusatzdach)",
        wand: "U ≤ 0,240 W/m²K (mit Zusatzfassade)",
        boden: "U ≤ 0,2300 W/m²K (mit Estrich)",
        laenge: "14,000 m",
        breite: "3,000 / 3,250 m",
        aussenhoehe: "3,450 m",
        raumhoehe: "2,979 m",
      }),
      insulationTable: [],
      loadNote: "Nutzlast 3,0–5,0 kN/m², Dach-Schneelast im Standard 1,5 kN/m² (Verstärkung auf Anfrage). Die zulässige Schneelast am Aufstellort ist vor Bestellung zu prüfen.",
    },
  },
];

export function getProductBySlug(lang: "de" | "en", slug: string) {
  return sortiment.find((p) => (lang === "en" ? p.slugEn : p.slugDe) === slug);
}
