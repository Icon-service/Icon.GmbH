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
  partsList?: { pos: string; name: string; spec: string }[];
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
  /** renders/photos, the first one is the main picture */
  images?: { file: string; caption: string }[];
  /** technical sheet shown in high resolution with the description */
  drawing?: { file: string; alt: string };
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
      de: "Raumcontainer 20 Fuß für Baustellenbüro, Unterkunft und Sanitär — verschweißter Stahlrahmen mit 80 mm Sandwichpaneelen.",
      en: "20 ft modular container for site offices, accommodation and sanitary use — welded steel frame with 80 mm sandwich panels.",
    },
    heroLead: {
      de: "ICON Raumcontainer 20 FT Basic: ca. 6.058 × 2.435 × 2.830 mm, lichte Raumhöhe 2.500 mm. Stahlrahmen, 80 mm PIR/PUR-Sandwichpaneele (optional 60–150 mm) und Elektroinstallation mit CEE 32 A — für Baustellenbüro, Unterkunft und Sanitär, stapelbar und zu Anlagen kombinierbar.",
      en: "ICON 20 FT Basic container: approx. 6,058 × 2,435 × 2,830 mm, 2,500 mm clear room height, steel frame, 80 mm PIR/PUR sandwich panels (60–150 mm optional) and CEE 32 A electrics — stackable and combinable.",
    },
    categories: categoriesFor("icon-basic"),
    images: [
      { file: "icon-basic-20ft-modell-1.jpg", caption: "ICON Basic 20 FT: zweigeschossige Containeranlage mit Fenstern, Raffstores und Klimageräten (3D-Ansicht)" },
      { file: "icon-basic-20ft-modell-2.jpg", caption: "Eingangsseite mit Außentreppe, Podest und Zugängen (3D-Ansicht)" },
      { file: "icon-basic-20ft-modell-3.jpg", caption: "Fensterfront mit außenliegender Treppe (3D-Ansicht)" },
      { file: "icon-basic-20ft-modell-4.jpg", caption: "Containeranlage in der Vogelperspektive (3D-Ansicht)" },
    ],
    drawing: { file: "icon-basic-20ft-bauteilliste.png", alt: "ICON Raumcontainer 20 FT Basic: Detailschnitt Außenwand und technische Bauteilliste (Serienausführung)" },
    detailBlocksDe: [
      {
        type: "paragraphs",
        heading: "Produktbeschreibung und Einsatzbereiche",
        text: [
          "ICON Basic ist der wirtschaftliche Raumcontainer für Baustellenbüros, Unterkünfte, Sanitärbereiche und Übergangslösungen bei Umbau- und Sanierungsmaßnahmen.",
          "Der Bodenrahmen aus Stahl S355 ist grundiert und lackiert, die Wände bestehen in der Serienausführung aus 80 mm PIR/PUR-Sandwichpaneelen; auf Wunsch sind 60 bis 150 mm mit PIR/PUR-Kern möglich. Dach und Boden sind mit Mineralwolle gedämmt; Hebeplatten ermöglichen das Anheben, Stapeln und Verbinden der Container.",
        ],
      },
    ],
    technicalDescription: {
      sourceNote: "ICON Raumcontainer 20 FT Basic — Maße und Werte laut technischer Bauteilliste. Technische Änderungen vorbehalten.",
      dimensions: [],
      sections: [
        {
          heading: "Abmessungen",
          rows: [
            { label: "Außenmaße (L × B × H)", value: "ca. 6.058 × 2.435 × 2.830 mm" },
            { label: "Lichte Raumhöhe", value: "2.500 mm" },
            { label: "Fenster (Kopfseite)", value: "1.756 × 1.422 mm" },
            { label: "Außentür", value: "875 × 2.000 mm, Stahltür" },
          ],
        },
        {
          heading: "Wärmeschutz (rechnerisch, DIN EN ISO 6946)",
          rows: [
            { label: "Außenwand · 80 mm", value: "U = 0,262 W/(m²K) — PIR/PUR-Sandwichpaneel (Herstellerangabe)" },
            { label: "Dach · 100 mm", value: "U = 0,283 W/(m²K) — 40 mm PIR-Sandwichpaneel + 60 mm Steinwolle WLG 035" },
            { label: "Boden · 122 mm", value: "U = 0,325 W/(m²K) — 100 mm Steinwolle WLG 036 + 20 mm Zementbauplatte + 2 mm PVC" },
            { label: "Fenster / Außentür", value: "ca. 1,0 W/(m²K) / 1,6 W/(m²K)" },
          ],
        },
        {
          heading: "Rahmen, Fenster und Türen",
          rows: [
            { label: "Bodenrahmen", value: "Stahl S355, 120 × 100 × 5 mm, grundiert und lackiert" },
            { label: "Fenster", value: "PVC, Zweifachverglasung, Dreh-Kipp, manueller Rollladen" },
            { label: "Außentür", value: "Stahltür mit Profilzylinderschloss und 3 Schlüsseln" },
          ],
        },
        {
          heading: "Elektro",
          rows: [
            { label: "Einspeisung", value: "CEE 32 A" },
            { label: "Unterverteilung", value: "32 A, FI/RCBO 40 A / 30 mA, 4 × LS 16 A" },
            { label: "Anschlüsse", value: "LAN, Antenne, Telekommunikation" },
          ],
        },
      ],
      partsList: [
        { pos: "01", name: "Obere Hebeplatte", spec: "10 mm Stahlplatte S355 zum Anheben und Verbinden übereinandergestapelter Container" },
        { pos: "02", name: "Umlaufender Dachrandträger", spec: "3 mm verzinkter Stahl; integrierte Regenrinne" },
        { pos: "03", name: "Eckseitiger Dachablauf", spec: "ISO-Überlauf-/Ablauföffnung; Befestigungspunkt für Zubehör" },
        { pos: "04", name: "Gefalztes Dachblech", spec: "0,6 mm verzinktes Stahlblech; Falzverbindungen mit Dichtband" },
        { pos: "05", name: "Akustische Trennlage", spec: "3–4 mm schallakustische Trennlage" },
        { pos: "06", name: "Dachtragprofile", spec: "2 mm kaltgeformte, verzinkte Stahlprofile S235" },
        { pos: "08", name: "Hauptdachdämmung", spec: "60 mm Mineralwolle (Steinwolle), WLG 035, Brandverhalten A1" },
        { pos: "09", name: "Dampfsperre", spec: "Dampfsperrfolie aus Polyethylen (PE)" },
        { pos: "10", name: "Decken-Sandwichelement", spec: "40 mm PU-Sandwichpaneel ZP40, B-s1, d0; glatte Innenseite" },
        { pos: "11", name: "Elektro-Unterverteilung", spec: "32 A; FI/RCBO 40 A / 30 mA; 4 × LS 16 A, Charakteristik A/B" },
        { pos: "12", name: "Strom- und Datenanschlüsse", spec: "CEE-Einspeisung 32 A; separate Anschlüsse für LAN, Antenne und Telekommunikation" },
        { pos: "13", name: "Dachanschluss-Abdeckblech", spec: "Gekantetes Anschlussblech; abgedichteter Übergang zwischen Dach und Rand" },
        { pos: "14", name: "Wandbefestigungsprofil", spec: "2,5 mm gekantetes, verzinktes U-Profil; Befestigung am oberen Träger/Paneelauflager" },
        { pos: "15", name: "Dichtband", spec: "Vorkomprimiertes Dichtband an den Stoßfugen der Sandwichpaneele" },
        { pos: "16", name: "Wand-Sandwichelement", spec: "80 mm PIR/PUR-Sandwichpaneel, B-s1, d0; glatte Innenseite; sichtbare Fuge" },
        { pos: "17", name: "Oberes Fenster-U-Profil", spec: "2 mm verzinktes Stahlprofil S235; oberes Fensterauflager" },
        { pos: "18", name: "Fensterbank", spec: "Gekantetes, lackiertes Stahlblech, verzinkt; 0,8–1,0 mm" },
        { pos: "19", name: "Rollladen", spec: "Kunststoffrollladen, manuell" },
        { pos: "20", name: "Kunststofffenster", spec: "PVC-Fenstersystem; Zweifachverglasung; Dreh-Kipp; ca. 1,0 W/(m²K)" },
        { pos: "21", name: "Bodenanschluss-Abdeckblech", spec: "Sockel-/Abschlussblech; abgedichteter Übergang zwischen Boden und Rand" },
        { pos: "22", name: "Unterer umlaufender Rahmenträger", spec: "Rechteck-Hohlprofil 120 × 100 × 5 mm, Stahl S355; grundiert und lackiert, 75–120 µm" },
        { pos: "23", name: "Bodenaufnahmeprofil für Wandpaneele", spec: "2 mm Stahl-U-Profil mit Entwässerungsöffnungen; Schenkel 22 mm außen / 25 mm innen" },
        { pos: "24", name: "Fundament bzw. Aufstellfläche", spec: "Betonfundamentplatte" },
        { pos: "25", name: "Blindbodenblech", spec: "0,63 mm verzinktes Stahlblech; mit umlaufendem Bodenrahmen verschweißt" },
        { pos: "26", name: "Bodendämmung", spec: "100 mm Mineralwolle (Steinwolle), WLG 036, Brandverhalten A1 (EN 13501-1)" },
        { pos: "27", name: "Bodentragprofile", spec: "2 mm verzinkte Stahlprofile als tragende Bodenunterkonstruktion" },
        { pos: "28", name: "Zementgebundene Bodenplatte", spec: "20 mm zementgebundene Bauplatte" },
        { pos: "29", name: "PVC-Bodenbelag", spec: "2 mm Vinylbodenbelag, Brandverhalten Bfl-s1 (EN 13501-1)" },
        { pos: "30", name: "Positionierungsplatte", spec: "Kunststoffplatten oder 3 mm verzinkte Stahlplatte zur Positionierung und Verbindung der Module" },
        { pos: "31", name: "Erdung", spec: "Potentialausgleich-Erdungsanschluss am Stahlrahmen" },
        { pos: "32", name: "Außentür", spec: "875 × 2.000 mm Stahltür mit Profilzylinderschloss und 3 Schlüsseln; 1,6 W/(m²K)" },
      ],
      insulationTable: [],
      loadNote: "",
    },
  },
  {
    id: "icon-standard",
    slugDe: "icon-standard",
    slugEn: "icon-standard",
    name: { de: "ICON Standard", en: "ICON Standard" },
    excerpt: {
      de: "Die flexible, individuelle Lösung für temporäre Nutzung bis 60 Monate — als Bürogebäude, Schule, Kindergarten oder Übergangslösung bei Umbau- und Sanierungsmaßnahmen.",
      en: "The flexible, customisable solution for temporary use up to 60 months — as office building, school, kindergarten or interim solution during renovation.",
    },
    heroLead: {
      de: "ICON Raumcontainer, Modultyp Standard: ca. 6.058–10.000 mm lang, 2.435–3.500 mm breit und 2.890 mm hoch, lichte Raumhöhe 2.500 mm. Stahlrahmen, 100 mm PIR/PUR-Sandwichpaneele (optional 60–150 mm PIR/PUR oder 100–200 mm Mineralwolle) und Elektroinstallation mit CEE 32 A — für temporäre Nutzung bis 60 Monate als Büro, Schule, Kindergarten oder Übergangslösung, bis zu dreigeschossig kombinierbar.",
      en: "ICON Standard container: approx. 6,058–10,000 mm long, 2,435–3,500 mm wide and 2,890 mm high, 2,500 mm clear room height, steel frame, 100 mm PIR/PUR sandwich panels (optionally 60–150 mm PIR/PUR or 100–200 mm mineral wool) and CEE 32 A electrics — for temporary use up to 60 months as office, school, kindergarten or interim space, combinable up to three storeys.",
    },
    categories: categoriesFor("icon-standard"),
    images: [
      { file: "icon-standard-modell-1.jpg", caption: "ICON Standard: Containerreihe mit zweiflügeligen Fenstern und Rollläden (3D-Ansicht)" },
      { file: "icon-standard-modell-2.jpg", caption: "ICON Standard: zweigeschossige Containeranlage mit zwei Baukörpern (3D-Ansicht)" },
      { file: "icon-standard-modell-3.jpg", caption: "Frontansicht mit Zusatzdach, Raffstores, Außentreppen und Klimageräten (3D-Ansicht)" },
      { file: "icon-standard-modell-4.jpg", caption: "Zweigeschossige Anlage mit Fensterfronten aus der Vogelperspektive (3D-Ansicht)" },
      { file: "icon-standard-modell-5.jpg", caption: "Eingangsseiten mit Außentreppen und Podesten (3D-Ansicht)" },
      { file: "icon-standard-modell-6.jpg", caption: "Ansicht einer zweigeschossigen Containerreihe mit Sanitärfenstern" },
      { file: "icon-standard-modell-7.jpg", caption: "Seitenansicht zweier Baukörper mit Außentreppen" },
    ],
    drawing: { file: "icon-standard-bauteilliste-rev2.png", alt: "ICON Raumcontainer, Modultyp Standard: Detailschnitt Außenwand und technische Bauteilliste (Serienausführung)" },
    detailBlocksDe: [
      {
        type: "paragraphs",
        heading: "Produktbeschreibung und Einsatzbereiche",
        text: [
          "ICON Standard deckt die klassischen temporären Einsatzfälle ab: Bürogebäude, Schulen oder Kindergärten sowie Übergangslösungen bei Umbau- und Sanierungsmaßnahmen, in der Regel bis 60 Monate Standzeit.",
          "Der Bodenrahmen aus Stahl S355 ist grundiert und lackiert, die Wände bestehen in der Serienausführung aus 100 mm PIR/PUR-Sandwichpaneelen; auf Wunsch sind 60 bis 150 mm mit PIR/PUR-Kern oder 100 bis 200 mm mit Mineralwollkern möglich. Dach und Boden sind mit Mineralwolle gedämmt; Hebeplatten ermöglichen das Anheben, Stapeln und Verbinden der Container.",
          "Die Baureihe umfasst Raum- und Flurcontainer, Treppencontainer für mehrgeschossige Anlagen sowie Sanitärcontainer in verschiedenen WC- und Duschausführungen — alle mit denselben Grundmaßen kombinierbar.",
        ],
      },
    ],
    technicalDescription: {
      sourceNote: "ICON Raumcontainer, Modultyp Standard — Maße und Werte laut technischer Bauteilliste. Technische Änderungen vorbehalten.",
      dimensions: [],
      sections: [
        {
          heading: "Abmessungen",
          rows: [
            { label: "Außenmaße (L × B × H)", value: "ca. 6.058–10.000 × 2.435–3.500 × 2.890 mm" },
            { label: "Lichte Raumhöhe", value: "2.500 mm" },
            { label: "Fenster (Kopfseite)", value: "1.756 × 1.422 mm" },
            { label: "Außentür", value: "875 × 2.000 mm, Stahltür" },
          ],
        },
        {
          heading: "Wärmeschutz (rechnerisch, DIN EN ISO 6946)",
          rows: [
            { label: "Außenwand · 100 mm", value: "U = 0,21 W/(m²K) — PIR/PUR-Sandwichpaneel (Herstellerangabe)" },
            { label: "Dach · 180 mm", value: "U = 0,172 W/(m²K) — 40 mm PIR-Sandwichpaneel + 80 mm + 60 mm Steinwolle WLG 035" },
            { label: "Boden · 162 mm", value: "U = 0,239 W/(m²K) — 140 mm Steinwolle WLG 036 + 20 mm Zementbauplatte + 2 mm PVC" },
            { label: "Fenster / Außentür", value: "ca. 1,0 W/(m²K) / 1,6 W/(m²K)" },
          ],
        },
        {
          heading: "Rahmen, Fenster und Türen",
          rows: [
            { label: "Bodenrahmen", value: "Stahl S355, 140 × 100 × 5 mm, grundiert und lackiert" },
            { label: "Fenster", value: "PVC, Zweifachverglasung, Dreh-Kipp, manueller Rollladen" },
            { label: "Außentür", value: "Stahltür mit Profilzylinderschloss und 3 Schlüsseln" },
          ],
        },
        {
          heading: "Elektro",
          rows: [
            { label: "Einspeisung", value: "CEE 32 A" },
            { label: "Unterverteilung", value: "32 A, FI/RCBO 40 A / 30 mA, 6 × LS 16 A" },
            { label: "Anschlüsse", value: "LAN, Antenne, Telekommunikation" },
          ],
        },
      ],
      partsList: [
        { pos: "01", name: "Obere Hebeplatte", spec: "10 mm Stahlplatte S355 zum Anheben und Verbinden übereinandergestapelter Container" },
        { pos: "02", name: "Umlaufender Dachrandträger", spec: "3 mm verzinkter Stahl; integrierte Regenrinne" },
        { pos: "03", name: "Eckseitiger Dachablauf", spec: "ISO-Überlauf-/Ablauföffnung; Befestigungspunkt für Zubehör" },
        { pos: "04", name: "Gefalztes Dachblech", spec: "0,6 mm verzinktes Stahlblech; Falzverbindungen mit Dichtband" },
        { pos: "05", name: "Akustische Trennlage", spec: "3–4 mm schallakustische Trennlage" },
        { pos: "06", name: "Dachtragprofile", spec: "2 mm kaltgeformte, verzinkte Stahlprofile S235" },
        { pos: "07", name: "Obere Dachdämmung", spec: "60 mm Mineralwolle (Steinwolle), WLG 035, Brandverhalten A1" },
        { pos: "08", name: "Hauptdachdämmung", spec: "80 mm Mineralwolle (Steinwolle), WLG 035, Brandverhalten A1" },
        { pos: "09", name: "Dampfsperre", spec: "Dampfsperrfolie aus Polyethylen (PE)" },
        { pos: "10", name: "Decken-Sandwichelement", spec: "40 mm PU-Sandwichpaneel ZP40, B-s1, d0; glatte Innenseite" },
        { pos: "11", name: "Elektro-Unterverteilung", spec: "32 A; FI/RCBO 40 A / 30 mA; 6 × LS 16 A, Charakteristik A/B" },
        { pos: "12", name: "Strom- und Datenanschlüsse", spec: "CEE-Einspeisung 32 A; separate Anschlüsse für LAN, Antenne und Telekommunikation" },
        { pos: "13", name: "Dachanschluss-Abdeckblech", spec: "Gekantetes Anschlussblech; abgedichteter Übergang zwischen Dach und Rand" },
        { pos: "14", name: "Wandbefestigungsprofil", spec: "2,5 mm gekantetes, verzinktes U-Profil; Befestigung am oberen Träger/Paneelauflager" },
        { pos: "15", name: "Dichtband", spec: "Vorkomprimiertes Dichtband an den Stoßfugen der Sandwichpaneele" },
        { pos: "16", name: "Wand-Sandwichelement", spec: "100 mm PIR/PUR-Sandwichpaneel, B-s1, d0; glatte Innenseite; sichtbare Fuge" },
        { pos: "17", name: "Oberes Fenster-U-Profil", spec: "2 mm verzinktes Stahlprofil S235; oberes Fensterauflager" },
        { pos: "18", name: "Fensterbank", spec: "Gekantetes, lackiertes Stahlblech, verzinkt; 0,8–1,0 mm" },
        { pos: "19", name: "Manueller Rollladen", spec: "Kunststoffrollladen, manuell" },
        { pos: "20", name: "Kunststofffenster", spec: "PVC-Fenstersystem; Zweifachverglasung; Dreh-Kipp; ca. 1,0 W/(m²K)" },
        { pos: "21", name: "Bodenanschluss-Abdeckblech", spec: "Sockel-/Abschlussblech; abgedichteter Übergang zwischen Boden und Rand" },
        { pos: "22", name: "Unterer umlaufender Rahmenträger", spec: "Rechteck-Hohlprofil 140 × 100 × 5 mm, Stahl S355; grundiert und lackiert, 75–120 µm" },
        { pos: "23", name: "Bodenaufnahmeprofil für Wandpaneele", spec: "2 mm Stahl-U-Profil mit Entwässerungsöffnungen; Schenkel 22 mm außen / 25 mm innen" },
        { pos: "24", name: "Fundament bzw. Aufstellfläche", spec: "Betonfundamentplatte" },
        { pos: "25", name: "Blindbodenblech", spec: "0,63 mm verzinktes Stahlblech; mit umlaufendem Bodenrahmen verschweißt" },
        { pos: "26", name: "Bodendämmung", spec: "140 mm Mineralwolle (Steinwolle), WLG 036, Brandverhalten A1 (EN 13501-1)" },
        { pos: "27", name: "Bodentragprofile", spec: "2 mm verzinkte Stahlprofile als tragende Bodenunterkonstruktion" },
        { pos: "28", name: "Zementgebundene Bodenplatte", spec: "20 mm zementgebundene Bauplatte" },
        { pos: "29", name: "PVC-Bodenbelag", spec: "2 mm Vinylbodenbelag, Brandverhalten Bfl-s1 (EN 13501-1)" },
        { pos: "30", name: "Positionierungsplatte", spec: "Kunststoffplatten oder 3 mm verzinkte Stahlplatte zur Positionierung und Verbindung der Module" },
        { pos: "31", name: "Erdung", spec: "Potentialausgleich-Erdungsanschluss am Stahlrahmen" },
        { pos: "32", name: "Außentür", spec: "875 × 2.000 mm Stahltür mit Profilzylinderschloss und 3 Schlüsseln; 1,6 W/(m²K)" },
      ],
      insulationTable: [],
      loadNote: "",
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
    images: [{ file: "icon-comfort-zweigeschossig.jpg", caption: "ICON Comfort: zweigeschossige Anlage mit Zusatzdach, Außentreppe und Klimageräten (3D-Ansicht)" }],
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
