// Container catalog shared by the Grundrissplaner and the Sortiment pages
// (series -> size group -> named floor plan), so tool and pages never drift apart.
// Type codes: series, length in cm, width in cm, running number.

export type PlannerType = {
  code: string;
  name: string;
  /** metres */
  width: number;
  /** metres */
  length: number;
};

export type PlannerCategory = {
  key: string;
  label: string;
  types: PlannerType[];
};

export type PlannerBaureihe = {
  id: string;
  label: string;
  /** short label used inside the drawn block */
  shortLabel: string;
  abmessung: { laenge: string; breite: string; aussenhoehe: string; raumhoehe: string };
  categories: PlannerCategory[];
};

export const PLANNER_BAUREIHEN: PlannerBaureihe[] = [
  {
    id: "icon-basic",
    label: "ICON Basic",
    shortLabel: "Basic",
    abmessung: { laenge: "6,058 m", breite: "2,438 m", aussenhoehe: "2,800 m", raumhoehe: "2,500 m" },
    categories: [
      {
        key: "2438x6058",
        label: "2,438 × 6,058 m · 20-Fuß-Maß · 14,8 m²",
        types: [
          { code: "IB-606244-01", name: "Bürocontainer Doppelbüro mit zwei Räumen", width: 2.438, length: 6.058 },
          { code: "IB-606244-02", name: "Bürocontainer mit Teeküche und WC", width: 2.438, length: 6.058 },
          { code: "IB-606244-03", name: "Raumcontainer als Büro oder Lager", width: 2.438, length: 6.058 },
          { code: "IB-606244-04", name: "Bürocontainer mit Vorraum", width: 2.438, length: 6.058 },
          { code: "IB-606244-05", name: "Bürocontainer mit Vorraum und WC", width: 2.438, length: 6.058 },
          { code: "IB-606244-06", name: "Mannschaftscontainer / Pausencontainer mit Teeküche", width: 2.438, length: 6.058 },
          { code: "IB-606244-07", name: "Wohncontainer mit Dusche, WC und Küche", width: 2.438, length: 6.058 },
          { code: "IB-606244-08", name: "Schwarz-Weiß-Container mit Dusche und WC", width: 2.438, length: 6.058 },
          { code: "IB-606244-09", name: "Versorgungscontainer mit WC und Teeküche", width: 2.438, length: 6.058 },
          { code: "IB-606244-10", name: "Sanitärcontainer mit Duschen und WC", width: 2.438, length: 6.058 },
          { code: "IB-606244-11", name: "Duschcontainer mit 5 Duschen und Waschplätzen", width: 2.438, length: 6.058 },
          { code: "IB-606244-12", name: "WC-Container Herren mit Urinalen", width: 2.438, length: 6.058 },
          { code: "IB-606244-13", name: "WC-Container Damen und Herren, getrennte Eingänge", width: 2.438, length: 6.058 },
          { code: "IB-606244-14", name: "Duschcontainer mit 2 Duschen und WC", width: 2.438, length: 6.058 },
        ],
      },
      {
        key: "2438x4891",
        label: "2,438 × 4,891 m · 11,9 m²",
        types: [
          { code: "IB-489244-01", name: "Flurcontainer für Containeranlagen", width: 2.438, length: 4.891 },
        ],
      },
    ],
  },
  {
    id: "icon-standard",
    label: "ICON Standard",
    shortLabel: "Standard",
    abmessung: { laenge: "6,058–10,000 m", breite: "2,438 / 3,000 m", aussenhoehe: "2,800 m", raumhoehe: "2,500 m" },
    categories: [
      {
        key: "2438x6058",
        label: "2,438 × 6,058 m · 20-Fuß-Maß · 14,8 m²",
        types: [
          { code: "IS-606244-01", name: "Raumcontainer als Büro oder Klassenraum", width: 2.438, length: 6.058 },
          { code: "IS-606244-02", name: "Bürocontainer mit Vorraum", width: 2.438, length: 6.058 },
          { code: "IS-606244-03", name: "Bürocontainer mit Vorraum und WC", width: 2.438, length: 6.058 },
          { code: "IS-606244-04", name: "WC-Container Damen mit Vorraum", width: 2.438, length: 6.058 },
          { code: "IS-606244-05", name: "WC-Container Herren mit Urinalen und Vorraum", width: 2.438, length: 6.058 },
          { code: "IS-606244-06", name: "WC-Container Damen und Herren", width: 2.438, length: 6.058 },
          { code: "IS-606244-07", name: "Versorgungscontainer mit WC und Teeküche", width: 2.438, length: 6.058 },
          { code: "IS-606244-08", name: "Sanitärcontainer mit Duschen und WC", width: 2.438, length: 6.058 },
          { code: "IS-606244-09", name: "Duschcontainer mit 5 Duschen und Waschplätzen", width: 2.438, length: 6.058 },
        ],
      },
      {
        key: "3000x6058",
        label: "3,000 × 6,058 m · 20-Fuß-Maß · 18,2 m²",
        types: [
          { code: "IS-606300-01", name: "Raumcontainer als Büro oder Klassenraum", width: 3, length: 6.058 },
          { code: "IS-606300-02", name: "Bürocontainer mit Vorraum", width: 3, length: 6.058 },
          { code: "IS-606300-03", name: "Bürocontainer mit Teeküche und WC", width: 3, length: 6.058 },
          { code: "IS-606300-04", name: "Besprechungscontainer / Konferenzcontainer", width: 3, length: 6.058 },
          { code: "IS-606300-05", name: "Wohncontainer Apartment mit Bad und Küche", width: 3, length: 6.058 },
          { code: "IS-606300-06", name: "Sanitärcontainer mit Duschen, WC und Vorraum", width: 3, length: 6.058 },
          { code: "IS-606300-07", name: "WC-Container barrierefrei mit Dusche", width: 3, length: 6.058 },
          { code: "IS-606300-08", name: "Umkleidecontainer mit Duschen", width: 3, length: 6.058 },
          { code: "IS-606300-09", name: "Treppencontainer Erdgeschoss", width: 3, length: 6.058 },
          { code: "IS-606300-10", name: "Treppencontainer Zwischengeschoss", width: 3, length: 6.058 },
          { code: "IS-606300-11", name: "Treppencontainer Obergeschoss", width: 3, length: 6.058 },
        ],
      },
      {
        key: "2438x7530",
        label: "2,438 × 7,530 m · 18,4 m²",
        types: [
          { code: "IS-753244-01", name: "Flurcontainer für Containeranlagen", width: 2.438, length: 7.53 },
        ],
      },
      {
        key: "3000x10000",
        label: "3,000 × 10,000 m · 30,0 m²",
        types: [
          { code: "IS-1000300-01", name: "Bürocontainer mit zwei Räumen und Mittelflur", width: 3, length: 10 },
          { code: "IS-1000300-02", name: "Bürocontainer mit Mittelflur, WC und Teeküche", width: 3, length: 10 },
        ],
      },
      {
        key: "2438x1360",
        label: "2,438 × 1,360 m · 3,3 m²",
        types: [
          { code: "IS-136244-01", name: "Treppenpodest Obergeschoss", width: 2.438, length: 1.36 },
        ],
      },
      {
        key: "2438x4500",
        label: "2,438 × 4,500 m · 11,0 m²",
        types: [
          { code: "IS-450244-01", name: "Treppenturm Erd- und Zwischengeschoss", width: 2.438, length: 4.5 },
        ],
      },
      {
        key: "2438x5015",
        label: "2,438 × 5,015 m · 12,2 m²",
        types: [
          { code: "IS-501244-01", name: "Flurcontainer für Containeranlagen", width: 2.438, length: 5.015 },
        ],
      },
    ],
  },
  {
    id: "icon-comfort",
    label: "ICON Comfort",
    shortLabel: "Comfort",
    abmessung: { laenge: "14,000 m", breite: "3,000 / 3,250 m", aussenhoehe: "3,450 m", raumhoehe: "2,979 m" },
    categories: [
      {
        key: "3000x14000",
        label: "3,000 × 14,000 m · 42,0 m²",
        types: [
          { code: "IC-1400300-01", name: "Büromodul mit flexibler Raumaufteilung", width: 3, length: 14 },
          { code: "IC-1400300-02", name: "Büromodul mit Außenwand und Eingang", width: 3, length: 14 },
        ],
      },
      {
        key: "3250x14000",
        label: "3,250 × 14,000 m · 45,5 m²",
        types: [
          { code: "IC-1400325-01", name: "Sanitärmodul WC Damen", width: 3.25, length: 14 },
          { code: "IC-1400325-02", name: "Sanitärmodul WC Herren", width: 3.25, length: 14 },
          { code: "IC-1400325-03", name: "Sanitärmodul barrierefreies WC", width: 3.25, length: 14 },
          { code: "IC-1400325-04", name: "Sanitärmodul WC Damen und Herren", width: 3.25, length: 14 },
          { code: "IC-1400325-05", name: "Treppenmodul für Bürogebäude", width: 3.25, length: 14 },
        ],
      },
    ],
  },
];
