import type { Locale } from "@/i18n";

export type City = {
  /** `id` in the API's `data/cities.tsv`. */
  id: string;
  country: string;
  slug: Record<Locale, string>;
  name: Record<Locale, string>;
  /** The name after a preposition where "in" and the name are not enough, a Swiss code is a whole canton. */
  place?: Record<Locale, string>;
  /** The region code holds places around the city too. */
  wide?: true;
};

/** Cities with pages of jobs by occupation. */
export const CITIES: City[] = [
  {
    id: "berlin",
    country: "DE",
    slug: { en: "berlin", de: "berlin" },
    name: { en: "Berlin", de: "Berlin" },
  },
  {
    id: "hamburg",
    country: "DE",
    slug: { en: "hamburg", de: "hamburg" },
    name: { en: "Hamburg", de: "Hamburg" },
  },
  {
    id: "munich",
    country: "DE",
    slug: { en: "munich", de: "muenchen" },
    name: { en: "Munich", de: "München" },
  },
  {
    id: "cologne",
    country: "DE",
    slug: { en: "cologne", de: "koeln" },
    name: { en: "Cologne", de: "Köln" },
  },
  {
    id: "frankfurt",
    country: "DE",
    slug: { en: "frankfurt", de: "frankfurt" },
    name: { en: "Frankfurt", de: "Frankfurt am Main" },
  },
  {
    id: "stuttgart",
    country: "DE",
    slug: { en: "stuttgart", de: "stuttgart" },
    name: { en: "Stuttgart", de: "Stuttgart" },
  },
  {
    id: "duesseldorf",
    country: "DE",
    slug: { en: "duesseldorf", de: "duesseldorf" },
    name: { en: "Düsseldorf", de: "Düsseldorf" },
  },
  {
    id: "leipzig",
    country: "DE",
    slug: { en: "leipzig", de: "leipzig" },
    name: { en: "Leipzig", de: "Leipzig" },
  },
  {
    id: "dortmund",
    country: "DE",
    slug: { en: "dortmund", de: "dortmund" },
    name: { en: "Dortmund", de: "Dortmund" },
  },
  {
    id: "essen",
    country: "DE",
    slug: { en: "essen", de: "essen" },
    name: { en: "Essen", de: "Essen" },
  },
  {
    id: "bremen",
    country: "DE",
    slug: { en: "bremen", de: "bremen" },
    name: { en: "Bremen", de: "Bremen" },
  },
  {
    id: "dresden",
    country: "DE",
    slug: { en: "dresden", de: "dresden" },
    name: { en: "Dresden", de: "Dresden" },
  },
  {
    id: "hanover",
    country: "DE",
    slug: { en: "hanover", de: "hannover" },
    name: { en: "Hanover", de: "Hannover" },
    wide: true,
  },
  {
    id: "nuremberg",
    country: "DE",
    slug: { en: "nuremberg", de: "nuernberg" },
    name: { en: "Nuremberg", de: "Nürnberg" },
  },
  {
    id: "bonn",
    country: "DE",
    slug: { en: "bonn", de: "bonn" },
    name: { en: "Bonn", de: "Bonn" },
  },
  {
    id: "muenster",
    country: "DE",
    slug: { en: "muenster", de: "muenster" },
    name: { en: "Münster", de: "Münster" },
  },
  {
    id: "mannheim",
    country: "DE",
    slug: { en: "mannheim", de: "mannheim" },
    name: { en: "Mannheim", de: "Mannheim" },
  },
  {
    id: "karlsruhe",
    country: "DE",
    slug: { en: "karlsruhe", de: "karlsruhe" },
    name: { en: "Karlsruhe", de: "Karlsruhe" },
  },
  {
    id: "augsburg",
    country: "DE",
    slug: { en: "augsburg", de: "augsburg" },
    name: { en: "Augsburg", de: "Augsburg" },
  },
  {
    id: "wiesbaden",
    country: "DE",
    slug: { en: "wiesbaden", de: "wiesbaden" },
    name: { en: "Wiesbaden", de: "Wiesbaden" },
  },
  {
    id: "kiel",
    country: "DE",
    slug: { en: "kiel", de: "kiel" },
    name: { en: "Kiel", de: "Kiel" },
  },
  {
    id: "freiburg",
    country: "DE",
    slug: { en: "freiburg", de: "freiburg" },
    name: { en: "Freiburg", de: "Freiburg im Breisgau" },
  },
  {
    id: "heidelberg",
    country: "DE",
    slug: { en: "heidelberg", de: "heidelberg" },
    name: { en: "Heidelberg", de: "Heidelberg" },
  },
  {
    id: "mainz",
    country: "DE",
    slug: { en: "mainz", de: "mainz" },
    name: { en: "Mainz", de: "Mainz" },
  },
  {
    id: "regensburg",
    country: "DE",
    slug: { en: "regensburg", de: "regensburg" },
    name: { en: "Regensburg", de: "Regensburg" },
  },
  {
    id: "ulm",
    country: "DE",
    slug: { en: "ulm", de: "ulm" },
    name: { en: "Ulm", de: "Ulm" },
  },
  {
    id: "kassel",
    country: "DE",
    slug: { en: "kassel", de: "kassel" },
    name: { en: "Kassel", de: "Kassel" },
  },
  {
    id: "erfurt",
    country: "DE",
    slug: { en: "erfurt", de: "erfurt" },
    name: { en: "Erfurt", de: "Erfurt" },
  },
  {
    id: "rostock",
    country: "DE",
    slug: { en: "rostock", de: "rostock" },
    name: { en: "Rostock", de: "Rostock" },
  },
  {
    id: "magdeburg",
    country: "DE",
    slug: { en: "magdeburg", de: "magdeburg" },
    name: { en: "Magdeburg", de: "Magdeburg" },
  },
  {
    id: "vienna",
    country: "AT",
    slug: { en: "vienna", de: "wien" },
    name: { en: "Vienna", de: "Wien" },
  },
  {
    id: "graz",
    country: "AT",
    slug: { en: "graz", de: "graz" },
    name: { en: "Graz", de: "Graz" },
    wide: true,
  },
  {
    id: "linz",
    country: "AT",
    slug: { en: "linz", de: "linz" },
    name: { en: "Linz", de: "Linz" },
    wide: true,
  },
  {
    id: "salzburg",
    country: "AT",
    slug: { en: "salzburg", de: "salzburg" },
    name: { en: "Salzburg", de: "Salzburg" },
    wide: true,
  },
  {
    id: "innsbruck",
    country: "AT",
    slug: { en: "innsbruck", de: "innsbruck" },
    name: { en: "Innsbruck", de: "Innsbruck" },
    wide: true,
  },
  {
    id: "zurich",
    country: "CH",
    slug: { en: "zurich", de: "zuerich" },
    name: { en: "Zurich", de: "Zürich" },
    place: { en: "in the canton of Zurich", de: "im Kanton Zürich" },
  },
  {
    id: "bern",
    country: "CH",
    slug: { en: "bern", de: "bern" },
    name: { en: "Bern", de: "Bern" },
    place: { en: "in the canton of Bern", de: "im Kanton Bern" },
  },
  {
    id: "basel",
    country: "CH",
    slug: { en: "basel", de: "basel" },
    name: { en: "Basel", de: "Basel" },
  },
  {
    id: "geneva",
    country: "CH",
    slug: { en: "geneva", de: "genf" },
    name: { en: "Geneva", de: "Genf" },
    place: { en: "in the canton of Geneva", de: "im Kanton Genf" },
  },
  {
    id: "lausanne",
    country: "CH",
    slug: { en: "lausanne", de: "lausanne" },
    name: { en: "Lausanne", de: "Lausanne" },
    place: { en: "in the canton of Vaud", de: "im Kanton Waadt" },
  },
  {
    id: "lucerne",
    country: "CH",
    slug: { en: "lucerne", de: "luzern" },
    name: { en: "Lucerne", de: "Luzern" },
    place: { en: "in the canton of Lucerne", de: "im Kanton Luzern" },
  },
  {
    id: "london",
    country: "GB",
    slug: { en: "london", de: "london" },
    name: { en: "London", de: "London" },
  },
  {
    id: "manchester",
    country: "GB",
    slug: { en: "manchester", de: "manchester" },
    name: { en: "Manchester", de: "Manchester" },
  },
  {
    id: "birmingham",
    country: "GB",
    slug: { en: "birmingham", de: "birmingham" },
    name: { en: "Birmingham", de: "Birmingham" },
  },
  {
    id: "leeds",
    country: "GB",
    slug: { en: "leeds", de: "leeds" },
    name: { en: "Leeds", de: "Leeds" },
  },
  {
    id: "glasgow",
    country: "GB",
    slug: { en: "glasgow", de: "glasgow" },
    name: { en: "Glasgow", de: "Glasgow" },
  },
  {
    id: "bristol",
    country: "GB",
    slug: { en: "bristol", de: "bristol" },
    name: { en: "Bristol", de: "Bristol" },
  },
  {
    id: "edinburgh",
    country: "GB",
    slug: { en: "edinburgh", de: "edinburgh" },
    name: { en: "Edinburgh", de: "Edinburgh" },
  },
  {
    id: "liverpool",
    country: "GB",
    slug: { en: "liverpool", de: "liverpool" },
    name: { en: "Liverpool", de: "Liverpool" },
  },
  {
    id: "cardiff",
    country: "GB",
    slug: { en: "cardiff", de: "cardiff" },
    name: { en: "Cardiff", de: "Cardiff" },
  },
  {
    id: "belfast",
    country: "GB",
    slug: { en: "belfast", de: "belfast" },
    name: { en: "Belfast", de: "Belfast" },
  },
  {
    id: "sheffield",
    country: "GB",
    slug: { en: "sheffield", de: "sheffield" },
    name: { en: "Sheffield", de: "Sheffield" },
  },
  {
    id: "nottingham",
    country: "GB",
    slug: { en: "nottingham", de: "nottingham" },
    name: { en: "Nottingham", de: "Nottingham" },
  },
  {
    id: "cambridge",
    country: "GB",
    slug: { en: "cambridge", de: "cambridge" },
    name: { en: "Cambridge", de: "Cambridge" },
  },
  {
    id: "oxford",
    country: "GB",
    slug: { en: "oxford", de: "oxford" },
    name: { en: "Oxford", de: "Oxford" },
  },
  {
    id: "reading",
    country: "GB",
    slug: { en: "reading", de: "reading" },
    name: { en: "Reading", de: "Reading" },
  },
  {
    id: "amsterdam",
    country: "NL",
    slug: { en: "amsterdam", de: "amsterdam" },
    name: { en: "Amsterdam", de: "Amsterdam" },
    wide: true,
  },
  {
    id: "rotterdam",
    country: "NL",
    slug: { en: "rotterdam", de: "rotterdam" },
    name: { en: "Rotterdam", de: "Rotterdam" },
    wide: true,
  },
  {
    id: "utrecht",
    country: "NL",
    slug: { en: "utrecht", de: "utrecht" },
    name: { en: "Utrecht", de: "Utrecht" },
    wide: true,
  },
  {
    id: "eindhoven",
    country: "NL",
    slug: { en: "eindhoven", de: "eindhoven" },
    name: { en: "Eindhoven", de: "Eindhoven" },
    wide: true,
  },
  {
    id: "the-hague",
    country: "NL",
    slug: { en: "the-hague", de: "den-haag" },
    name: { en: "The Hague", de: "Den Haag" },
    wide: true,
  },
  {
    id: "dublin",
    country: "IE",
    slug: { en: "dublin", de: "dublin" },
    name: { en: "Dublin", de: "Dublin" },
  },
  {
    id: "paris",
    country: "FR",
    slug: { en: "paris", de: "paris" },
    name: { en: "Paris", de: "Paris" },
  },
  {
    id: "lyon",
    country: "FR",
    slug: { en: "lyon", de: "lyon" },
    name: { en: "Lyon", de: "Lyon" },
    wide: true,
  },
  {
    id: "madrid",
    country: "ES",
    slug: { en: "madrid", de: "madrid" },
    name: { en: "Madrid", de: "Madrid" },
    wide: true,
  },
  {
    id: "barcelona",
    country: "ES",
    slug: { en: "barcelona", de: "barcelona" },
    name: { en: "Barcelona", de: "Barcelona" },
    wide: true,
  },
  {
    id: "milan",
    country: "IT",
    slug: { en: "milan", de: "mailand" },
    name: { en: "Milan", de: "Mailand" },
    wide: true,
  },
  {
    id: "rome",
    country: "IT",
    slug: { en: "rome", de: "rom" },
    name: { en: "Rome", de: "Rom" },
    wide: true,
  },
  {
    id: "brussels",
    country: "BE",
    slug: { en: "brussels", de: "bruessel" },
    name: { en: "Brussels", de: "Brüssel" },
  },
  {
    id: "lisbon",
    country: "PT",
    slug: { en: "lisbon", de: "lissabon" },
    name: { en: "Lisbon", de: "Lissabon" },
    wide: true,
  },
];

export const cityById = (id: string) => CITIES.find((city) => city.id === id);

/** The city an address names in its language. */
export const cityBySlug = (slug: string, locale: Locale) =>
  CITIES.find((city) => city.slug[locale] === slug);

export const cityPlace = (city: City, locale: Locale) =>
  city.place?.[locale] ?? `in ${city.name[locale]}`;
