// Content of the PDF project folder that the planner exports.
// Technical data comes from sortiment.ts; the detail sections are cut from the technical sheets (A0, 1:5)
// and are placed on A3 at exactly half that size, i.e. 1:10.
import { sortiment } from "./sortiment";
import basicTop from "../assets/mappe/detail-basic-top.jpg?url";
import basicBottom from "../assets/mappe/detail-basic-bottom.jpg?url";
import standardTop from "../assets/mappe/detail-standard-top.jpg?url";
import standardBottom from "../assets/mappe/detail-standard-bottom.jpg?url";

/** Example render per series for the cover (delivered through the image service, i.e. with watermark). */
export const COVER_FILES: Record<string, string> = { "icon-basic": "icon-basic-20ft-modell-1.jpg", "icon-standard": "icon-standard-modell-1.jpg", "icon-comfort": "icon-comfort-zweigeschossig.jpg" };
/** Inner face of the wall panel as drawn in the cut-out of each series (picture pixels); the planner redraws the wall there. */
const drawnWallFace: Record<string, number> = { "icon-basic": 623, "icon-standard": 692 };
/** Series with a technical sheet. */
const details: Record<string, string[]> = { "icon-basic": [basicTop, basicBottom], "icon-standard": [standardTop, standardBottom] };

export const PROJECT_FOLDER = {
  detail: { dpi: 225, sheetScale: 5, pageScale: 10 },
  contact: {
    address: ["ICON GmbH", "Promenadenweg 5", "47809 Krefeld, Deutschland"],
    phone: ["Tel. +49 2154 954989", "Fax +49 2154 954988", "Mobil +49 151 235 98 451"],
    web: ["info@icon.gmbh", "www.icon.gmbh"],
    ownership: "Dieses Dokument und alle darin enthaltenen Informationen sind ausschließliches Eigentum der ICON GmbH und dürfen ohne schriftliche Genehmigung der ICON GmbH weder kopiert, reproduziert noch verwendet oder für andere Zwecke als die, für die das Dokument bereitgestellt wird, extrahiert werden.",
  },
  series: sortiment.map((p) => ({
    id: p.id,
    name: p.name.de,
    drawing: details[p.id] ?? null,
    drawnWallFace: drawnWallFace[p.id] ?? 0,
    sections: details[p.id] ? p.technicalDescription.sections : [],
    parts: details[p.id] ? (p.technicalDescription.partsList ?? []) : [],
    note: p.technicalDescription.sourceNote,
  })),
};
