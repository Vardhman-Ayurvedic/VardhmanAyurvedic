import { img } from "@/lib/images";
import type { Concern } from "@/lib/types";

// DEMO companies and categories, used only by scripts/generate-seed.ts. The live site reads them from the database.
const letters = "ABCDEFGHIJKL".split("");
const taglines = [
  "Classical Ayurvedic formulations",
  "Proprietary herbal medicines",
  "Churnas and herbal powders",
  "Raw herbs and botanicals",
  "Women's wellness range",
  "Brahmi and nervine formulations",
  "Herbal hair and scalp care",
  "Ayurvedic skincare",
  "Natural personal care",
  "Traditional soaps and bath",
  "Immunity and daily wellness",
  "Juices and herbal teas",
];

export const companies = letters.map((l, i) => ({
  slug: `sample-company-${l.toLowerCase()}`,
  name: `Sample Company ${l}`,
  monogram: l,
  tagline: taglines[i],
  description:
    "Demonstration manufacturer profile. Replace with the real company name, logo, history and product range supplied by the manufacturer.",
}));

export const categories = [
  {
    slug: "ayurvedic-medicines",
    name: "Ayurvedic Medicines",
    short: "Vati, guggulu and classical tablets",
    description: "Classical and proprietary Ayurvedic medicines from associated manufacturers.",
    image: img.spiceSpoonsDark,
  },
  {
    slug: "churna-powders",
    name: "Churna & Powders",
    short: "Single herb and compound churnas",
    description: "Traditional powdered formulations, from single herbs to classical compounds.",
    image: img.powderSpoons,
  },
  {
    slug: "raw-herbs",
    name: "Raw Herbs & Botanicals",
    short: "Roots, leaves, barks and seeds",
    description: "Dried medicinal herbs and botanical raw materials, in retail and bulk quantities.",
    image: img.driedHerbs,
  },
  {
    slug: "avaleha-asava",
    name: "Avaleha, Asava & Syrups",
    short: "Chyawanprash, arishtas and tonics",
    description: "Herbal jams, fermented preparations and syrups prepared to classical methods.",
    image: img.honeyJar,
  },
  {
    slug: "tailam-oils",
    name: "Tailam & Oils",
    short: "Massage oils and medicated tailams",
    description: "Medicated oils for massage, hair and body care.",
    image: img.oilDropper,
  },
  {
    slug: "herbal-cosmetics",
    name: "Herbal Cosmetics",
    short: "Face, skin and hair care",
    description: "Ayurvedic and herbal cosmetics for everyday skin and hair care.",
    image: img.skincareSet,
  },
  {
    slug: "personal-care",
    name: "Personal Care",
    short: "Soaps, oral care and bath",
    description: "Herbal soaps, toothpastes and daily personal care essentials.",
    image: img.spaProducts,
  },
  {
    slug: "wellness",
    name: "Wellness & Immunity",
    short: "Juices, teas and daily rasayanas",
    description: "Herbal juices, teas, drops and everyday wellness products.",
    image: img.herbalTea,
  },
];

// "Shop by use" groupings. Product uses must come from manufacturer labels, not from us.
export const concerns: Concern[] = [
  { slug: "digestive-wellness", name: "Digestive Wellness" },
  { slug: "immunity", name: "Immunity" },
  { slug: "joint-care", name: "Joint & Muscle Care" },
  { slug: "respiratory", name: "Respiratory Care" },
  { slug: "stress-sleep", name: "Stress & Sleep" },
  { slug: "womens-wellness", name: "Women's Wellness" },
  { slug: "skin-care", name: "Skin Care" },
  { slug: "hair-care", name: "Hair Care" },
  { slug: "daily-wellness", name: "Daily Wellness" },
];

export const classificationLabel = {
  otc: "OTC",
  prescription: "Prescription",
  cosmetic: "Cosmetic",
  raw_herb: "Raw Herb",
} as const;
