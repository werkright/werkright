import type { Locale, MessageKey } from "@/i18n";

/** Pay pages by occupation wait for the retrained pay model (owner, 2026-12-28). Until then they only open in development. */
export const OCCUPATION_PAGES: boolean = import.meta.env.DEV;

/** The countries of the pay pages in their addresses. */
export const PAY_COUNTRIES: {
  code: string;
  slug: Record<Locale, string>;
  key: MessageKey;
  /** Its name after a preposition, "in der Schweiz". */
  place: MessageKey;
  /** What stated pay means there. */
  note: MessageKey;
}[] = [
  {
    code: "DE",
    slug: { en: "germany", de: "deutschland" },
    key: "FILTER.DE",
    place: "OCCUPATION.IN.DE",
    note: "OCCUPATION.NOTE_DE",
  },
  {
    code: "AT",
    slug: { en: "austria", de: "oesterreich" },
    key: "FILTER.AT",
    place: "OCCUPATION.IN.AT",
    note: "OCCUPATION.NOTE_AT",
  },
  {
    code: "CH",
    slug: { en: "switzerland", de: "schweiz" },
    key: "FILTER.CH",
    place: "OCCUPATION.IN.CH",
    note: "OCCUPATION.NOTE_CH",
  },
  {
    code: "GB",
    slug: { en: "united-kingdom", de: "grossbritannien" },
    key: "FILTER.GB",
    place: "OCCUPATION.IN.GB",
    note: "OCCUPATION.NOTE_GB",
  },
  {
    code: "NL",
    slug: { en: "netherlands", de: "niederlande" },
    key: "FILTER.NL",
    place: "OCCUPATION.IN.NL",
    note: "OCCUPATION.NOTE_NL",
  },
  {
    code: "FR",
    slug: { en: "france", de: "frankreich" },
    key: "FILTER.FR",
    place: "OCCUPATION.IN.FR",
    note: "OCCUPATION.NOTE_FR",
  },
  {
    code: "ES",
    slug: { en: "spain", de: "spanien" },
    key: "FILTER.ES",
    place: "OCCUPATION.IN.ES",
    note: "OCCUPATION.NOTE_ES",
  },
  {
    code: "IT",
    slug: { en: "italy", de: "italien" },
    key: "FILTER.IT",
    place: "OCCUPATION.IN.IT",
    note: "OCCUPATION.NOTE_IT",
  },
  {
    code: "IE",
    slug: { en: "ireland", de: "irland" },
    key: "FILTER.IE",
    place: "OCCUPATION.IN.IE",
    note: "OCCUPATION.NOTE_IE",
  },
  {
    code: "BE",
    slug: { en: "belgium", de: "belgien" },
    key: "FILTER.BE",
    place: "OCCUPATION.IN.BE",
    note: "OCCUPATION.NOTE_BE",
  },
  {
    code: "PT",
    slug: { en: "portugal", de: "portugal" },
    key: "FILTER.PT",
    place: "OCCUPATION.IN.PT",
    note: "OCCUPATION.NOTE_PT",
  },
];

export type PayCountry = (typeof PAY_COUNTRIES)[number];

export const payCountryByCode = (code: string) =>
  PAY_COUNTRIES.find((country) => country.code === code);

export const payCountryBySlug = (slug: string, locale: Locale) =>
  PAY_COUNTRIES.find((country) => country.slug[locale] === slug);

export type Occupation = {
  /** Also the id in the API's `data/occupations.tsv`, which says what titles belong to it. */
  id: string;
  slug: Record<Locale, string>;
  name: Record<Locale, string>;
};

export const OCCUPATIONS: Occupation[] = [
  {
    id: "software-developer",
    slug: { en: "software-developer", de: "softwareentwickler" },
    name: { en: "Software Developer", de: "Softwareentwickler" },
  },
  {
    id: "java-developer",
    slug: { en: "java-developer", de: "java-entwickler" },
    name: { en: "Java Developer", de: "Java-Entwickler" },
  },
  {
    id: "frontend-developer",
    slug: { en: "frontend-developer", de: "frontend-entwickler" },
    name: { en: "Frontend Developer", de: "Frontend-Entwickler" },
  },
  {
    id: "backend-developer",
    slug: { en: "backend-developer", de: "backend-entwickler" },
    name: { en: "Backend Developer", de: "Backend-Entwickler" },
  },
  {
    id: "fullstack-developer",
    slug: { en: "full-stack-developer", de: "fullstack-entwickler" },
    name: { en: "Full Stack Developer", de: "Fullstack-Entwickler" },
  },
  {
    id: "python-developer",
    slug: { en: "python-developer", de: "python-entwickler" },
    name: { en: "Python Developer", de: "Python-Entwickler" },
  },
  {
    id: "dotnet-developer",
    slug: { en: "net-developer", de: "net-entwickler" },
    name: { en: ".NET Developer", de: ".NET-Entwickler" },
  },
  {
    id: "mobile-developer",
    slug: { en: "mobile-app-developer", de: "app-entwickler" },
    name: { en: "Mobile App Developer", de: "App-Entwickler" },
  },
  {
    id: "embedded-developer",
    slug: {
      en: "embedded-software-engineer",
      de: "embedded-softwareentwickler",
    },
    name: {
      en: "Embedded Software Engineer",
      de: "Embedded-Softwareentwickler",
    },
  },
  {
    id: "devops-engineer",
    slug: { en: "devops-engineer", de: "devops-engineer" },
    name: { en: "DevOps Engineer", de: "DevOps Engineer" },
  },
  {
    id: "cloud-engineer",
    slug: { en: "cloud-engineer", de: "cloud-engineer" },
    name: { en: "Cloud Engineer", de: "Cloud Engineer" },
  },
  {
    id: "data-engineer",
    slug: { en: "data-engineer", de: "data-engineer" },
    name: { en: "Data Engineer", de: "Data Engineer" },
  },
  {
    id: "data-scientist",
    slug: { en: "data-scientist", de: "data-scientist" },
    name: { en: "Data Scientist", de: "Data Scientist" },
  },
  {
    id: "data-analyst",
    slug: { en: "data-analyst", de: "datenanalyst" },
    name: { en: "Data Analyst", de: "Datenanalyst" },
  },
  {
    id: "system-administrator",
    slug: { en: "system-administrator", de: "systemadministrator" },
    name: { en: "System Administrator", de: "Systemadministrator" },
  },
  {
    id: "network-engineer",
    slug: { en: "network-engineer", de: "netzwerkadministrator" },
    name: { en: "Network Engineer", de: "Netzwerkadministrator" },
  },
  {
    id: "it-support",
    slug: { en: "it-support-specialist", de: "it-support-mitarbeiter" },
    name: { en: "IT Support Specialist", de: "IT-Support-Mitarbeiter" },
  },
  {
    id: "it-security",
    slug: { en: "it-security-specialist", de: "it-security-spezialist" },
    name: { en: "IT Security Specialist", de: "IT-Security-Spezialist" },
  },
  {
    id: "it-project-manager",
    slug: { en: "it-project-manager", de: "it-projektleiter" },
    name: { en: "IT Project Manager", de: "IT-Projektleiter" },
  },
  {
    id: "product-owner",
    slug: { en: "product-owner", de: "product-owner" },
    name: { en: "Product Owner", de: "Product Owner" },
  },
  {
    id: "it-consultant",
    slug: { en: "it-consultant", de: "it-berater" },
    name: { en: "IT Consultant", de: "IT-Berater" },
  },
  {
    id: "sap-consultant",
    slug: { en: "sap-consultant", de: "sap-berater" },
    name: { en: "SAP Consultant", de: "SAP-Berater" },
  },
  {
    id: "sap-developer",
    slug: { en: "sap-developer", de: "sap-entwickler" },
    name: { en: "SAP Developer", de: "SAP-Entwickler" },
  },
  {
    id: "software-architect",
    slug: { en: "software-architect", de: "softwarearchitekt" },
    name: { en: "Software Architect", de: "Softwarearchitekt" },
  },
  {
    id: "software-tester",
    slug: { en: "software-tester", de: "softwaretester" },
    name: { en: "Software Tester", de: "Softwaretester" },
  },
  {
    id: "ux-designer",
    slug: { en: "ux-ui-designer", de: "ux-ui-designer" },
    name: { en: "UX/UI Designer", de: "UX/UI-Designer" },
  },
  {
    id: "business-analyst",
    slug: { en: "business-analyst", de: "business-analyst" },
    name: { en: "Business Analyst", de: "Business Analyst" },
  },
  {
    id: "plc-programmer",
    slug: { en: "plc-programmer", de: "sps-programmierer" },
    name: { en: "PLC Programmer", de: "SPS-Programmierer" },
  },
  {
    id: "mechanical-engineer",
    slug: { en: "mechanical-engineer", de: "maschinenbauingenieur" },
    name: { en: "Mechanical Engineer", de: "Maschinenbauingenieur" },
  },
  {
    id: "electrical-engineer",
    slug: { en: "electrical-engineer", de: "elektroingenieur" },
    name: { en: "Electrical Engineer", de: "Elektroingenieur" },
  },
  {
    id: "civil-engineer",
    slug: { en: "civil-engineer", de: "bauingenieur" },
    name: { en: "Civil Engineer", de: "Bauingenieur" },
  },
  {
    id: "design-engineer",
    slug: { en: "design-engineer", de: "konstrukteur" },
    name: { en: "Design Engineer", de: "Konstrukteur" },
  },
  {
    id: "project-engineer",
    slug: { en: "project-engineer", de: "projektingenieur" },
    name: { en: "Project Engineer", de: "Projektingenieur" },
  },
  {
    id: "development-engineer",
    slug: { en: "development-engineer", de: "entwicklungsingenieur" },
    name: { en: "Development Engineer", de: "Entwicklungsingenieur" },
  },
  {
    id: "quality-manager",
    slug: { en: "quality-manager", de: "qualitaetsmanager" },
    name: { en: "Quality Manager", de: "Qualitätsmanager" },
  },
  {
    id: "architect",
    slug: { en: "architect", de: "architekt" },
    name: { en: "Architect", de: "Architekt" },
  },
  {
    id: "site-manager",
    slug: { en: "site-manager", de: "bauleiter" },
    name: { en: "Site Manager", de: "Bauleiter" },
  },
  {
    id: "surveyor",
    slug: { en: "quantity-surveyor", de: "kalkulator-bau" },
    name: { en: "Quantity Surveyor", de: "Kalkulator im Bauwesen" },
  },
  {
    id: "electrician",
    slug: { en: "electrician", de: "elektriker" },
    name: { en: "Electrician", de: "Elektriker" },
  },
  {
    id: "plumber",
    slug: { en: "plumber", de: "anlagenmechaniker-shk" },
    name: { en: "Plumber and Heating Engineer", de: "Anlagenmechaniker SHK" },
  },
  {
    id: "mechatronics-technician",
    slug: { en: "mechatronics-technician", de: "mechatroniker" },
    name: { en: "Mechatronics Technician", de: "Mechatroniker" },
  },
  {
    id: "car-mechanic",
    slug: { en: "vehicle-technician", de: "kfz-mechatroniker" },
    name: { en: "Vehicle Technician", de: "Kfz-Mechatroniker" },
  },
  {
    id: "industrial-mechanic",
    slug: { en: "maintenance-technician", de: "industriemechaniker" },
    name: { en: "Maintenance Technician", de: "Industriemechaniker" },
  },
  {
    id: "service-technician",
    slug: { en: "field-service-engineer", de: "servicetechniker" },
    name: { en: "Field Service Engineer", de: "Servicetechniker" },
  },
  {
    id: "machinist",
    slug: { en: "cnc-machinist", de: "zerspanungsmechaniker" },
    name: { en: "CNC Machinist", de: "Zerspanungsmechaniker" },
  },
  {
    id: "welder",
    slug: { en: "welder", de: "schweisser" },
    name: { en: "Welder", de: "Schweißer" },
  },
  {
    id: "carpenter",
    slug: { en: "carpenter", de: "tischler-schreiner" },
    name: { en: "Carpenter and Joiner", de: "Tischler und Schreiner" },
  },
  {
    id: "painter",
    slug: { en: "painter-decorator", de: "maler-lackierer" },
    name: { en: "Painter and Decorator", de: "Maler und Lackierer" },
  },
  {
    id: "production-worker",
    slug: { en: "production-operative", de: "produktionsmitarbeiter" },
    name: { en: "Production Operative", de: "Produktionsmitarbeiter" },
  },
  {
    id: "warehouse-worker",
    slug: { en: "warehouse-operative", de: "lagermitarbeiter" },
    name: { en: "Warehouse Operative", de: "Lagermitarbeiter" },
  },
  {
    id: "forklift-driver",
    slug: { en: "forklift-driver", de: "staplerfahrer" },
    name: { en: "Forklift Driver", de: "Staplerfahrer" },
  },
  {
    id: "truck-driver",
    slug: { en: "hgv-driver", de: "lkw-fahrer" },
    name: { en: "HGV Driver", de: "Lkw-Fahrer" },
  },
  {
    id: "delivery-driver",
    slug: { en: "delivery-driver", de: "auslieferungsfahrer" },
    name: { en: "Delivery Driver", de: "Auslieferungsfahrer" },
  },
  {
    id: "dispatcher",
    slug: { en: "transport-planner", de: "disponent" },
    name: { en: "Transport Planner", de: "Disponent" },
  },
  {
    id: "buyer",
    slug: { en: "buyer", de: "einkaeufer" },
    name: { en: "Buyer", de: "Einkäufer" },
  },
  {
    id: "account-manager",
    slug: { en: "account-manager", de: "account-manager" },
    name: { en: "Account Manager", de: "Account Manager" },
  },
  {
    id: "sales-representative",
    slug: { en: "field-sales-representative", de: "aussendienstmitarbeiter" },
    name: { en: "Field Sales Representative", de: "Außendienstmitarbeiter" },
  },
  {
    id: "sales-manager",
    slug: { en: "sales-manager", de: "vertriebsleiter" },
    name: { en: "Sales Manager", de: "Vertriebsleiter" },
  },
  {
    id: "inside-sales",
    slug: { en: "sales-administrator", de: "vertriebsinnendienst" },
    name: {
      en: "Sales Administrator",
      de: "Mitarbeiter im Vertriebsinnendienst",
    },
  },
  {
    id: "shop-assistant",
    slug: { en: "sales-assistant", de: "verkaeufer" },
    name: { en: "Sales Assistant", de: "Verkäufer" },
  },
  {
    id: "store-manager",
    slug: { en: "store-manager", de: "filialleiter" },
    name: { en: "Store Manager", de: "Filialleiter" },
  },
  {
    id: "marketing-manager",
    slug: { en: "marketing-manager", de: "marketing-manager" },
    name: { en: "Marketing Manager", de: "Marketing-Manager" },
  },
  {
    id: "accountant",
    slug: { en: "accountant", de: "bilanzbuchhalter" },
    name: { en: "Accountant", de: "Bilanzbuchhalter" },
  },
  {
    id: "bookkeeper",
    slug: { en: "accounts-assistant", de: "buchhalter" },
    name: { en: "Accounts Assistant", de: "Buchhalter" },
  },
  {
    id: "payroll-specialist",
    slug: { en: "payroll-specialist", de: "lohnbuchhalter" },
    name: { en: "Payroll Specialist", de: "Lohn- und Gehaltsbuchhalter" },
  },
  {
    id: "controller",
    slug: { en: "financial-controller", de: "controller" },
    name: { en: "Financial Controller", de: "Controller" },
  },
  {
    id: "tax-advisor",
    slug: { en: "tax-advisor", de: "steuerberater" },
    name: { en: "Tax Advisor", de: "Steuerberater" },
  },
  {
    id: "tax-assistant",
    slug: { en: "tax-assistant", de: "steuerfachangestellter" },
    name: { en: "Tax Assistant", de: "Steuerfachangestellter" },
  },
  {
    id: "auditor",
    slug: { en: "auditor", de: "wirtschaftspruefer" },
    name: { en: "Auditor", de: "Wirtschaftsprüfer" },
  },
  {
    id: "bank-clerk",
    slug: { en: "bank-advisor", de: "bankkaufmann" },
    name: { en: "Bank Advisor", de: "Bankkaufmann" },
  },
  {
    id: "insurance-clerk",
    slug: { en: "insurance-specialist", de: "versicherungskaufmann" },
    name: { en: "Insurance Specialist", de: "Versicherungskaufmann" },
  },
  {
    id: "lawyer",
    slug: { en: "solicitor", de: "rechtsanwalt" },
    name: { en: "Solicitor", de: "Rechtsanwalt" },
  },
  {
    id: "paralegal",
    slug: { en: "paralegal", de: "rechtsanwaltsfachangestellter" },
    name: { en: "Paralegal", de: "Rechtsanwaltsfachangestellter" },
  },
  {
    id: "hr-manager",
    slug: { en: "hr-manager", de: "personalreferent" },
    name: { en: "HR Manager", de: "Personalreferent" },
  },
  {
    id: "recruiter",
    slug: { en: "recruiter", de: "recruiter" },
    name: { en: "Recruiter", de: "Recruiter" },
  },
  {
    id: "office-clerk",
    slug: { en: "administrator", de: "sachbearbeiter" },
    name: { en: "Administrator", de: "Sachbearbeiter" },
  },
  {
    id: "secretary",
    slug: { en: "personal-assistant", de: "assistenz-geschaeftsfuehrung" },
    name: { en: "Personal Assistant", de: "Assistenz der Geschäftsführung" },
  },
  {
    id: "receptionist",
    slug: { en: "receptionist", de: "empfangsmitarbeiter" },
    name: { en: "Receptionist", de: "Empfangsmitarbeiter" },
  },
  {
    id: "customer-service",
    slug: { en: "customer-service-advisor", de: "kundenberater" },
    name: { en: "Customer Service Advisor", de: "Kundenberater" },
  },
  {
    id: "project-manager",
    slug: { en: "project-manager", de: "projektmanager" },
    name: { en: "Project Manager", de: "Projektmanager" },
  },
  {
    id: "facility-manager",
    slug: { en: "facilities-manager", de: "hausmeister" },
    name: {
      en: "Facilities Manager and Caretaker",
      de: "Hausmeister und Haustechniker",
    },
  },
  {
    id: "property-manager",
    slug: { en: "property-manager", de: "immobilienverwalter" },
    name: { en: "Property Manager", de: "Immobilienverwalter" },
  },
  {
    id: "nurse",
    slug: { en: "nurse", de: "pflegefachkraft" },
    name: { en: "Nurse", de: "Pflegefachkraft" },
  },
  {
    id: "nursing-assistant",
    slug: { en: "care-assistant", de: "pflegehelfer" },
    name: { en: "Care Assistant", de: "Pflegehelfer" },
  },
  {
    id: "nursing-manager",
    slug: { en: "care-home-manager", de: "pflegedienstleitung" },
    name: { en: "Care Home Manager", de: "Pflegedienstleitung" },
  },
  {
    id: "doctor",
    slug: { en: "doctor", de: "arzt" },
    name: { en: "Doctor", de: "Arzt" },
  },
  {
    id: "specialist-doctor",
    slug: { en: "specialist-doctor", de: "facharzt" },
    name: { en: "Specialist Doctor", de: "Facharzt" },
  },
  {
    id: "dentist",
    slug: { en: "dentist", de: "zahnarzt" },
    name: { en: "Dentist", de: "Zahnarzt" },
  },
  {
    id: "medical-assistant",
    slug: { en: "medical-assistant", de: "medizinische-fachangestellte" },
    name: {
      en: "Medical Practice Assistant",
      de: "Medizinische Fachangestellte",
    },
  },
  {
    id: "dental-assistant",
    slug: { en: "dental-nurse", de: "zahnmedizinische-fachangestellte" },
    name: { en: "Dental Nurse", de: "Zahnmedizinische Fachangestellte" },
  },
  {
    id: "physiotherapist",
    slug: { en: "physiotherapist", de: "physiotherapeut" },
    name: { en: "Physiotherapist", de: "Physiotherapeut" },
  },
  {
    id: "occupational-therapist",
    slug: { en: "occupational-therapist", de: "ergotherapeut" },
    name: { en: "Occupational Therapist", de: "Ergotherapeut" },
  },
  {
    id: "speech-therapist",
    slug: { en: "speech-therapist", de: "logopaede" },
    name: { en: "Speech and Language Therapist", de: "Logopäde" },
  },
  {
    id: "psychologist",
    slug: { en: "psychologist", de: "psychologe" },
    name: { en: "Psychologist", de: "Psychologe" },
  },
  {
    id: "pharmacist",
    slug: { en: "pharmacist", de: "apotheker" },
    name: { en: "Pharmacist", de: "Apotheker" },
  },
  {
    id: "paramedic",
    slug: { en: "paramedic", de: "notfallsanitaeter" },
    name: { en: "Paramedic", de: "Notfallsanitäter" },
  },
  {
    id: "vet",
    slug: { en: "veterinary-surgeon", de: "tierarzt" },
    name: { en: "Veterinary Surgeon", de: "Tierarzt" },
  },
  {
    id: "childcare-worker",
    slug: { en: "nursery-practitioner", de: "erzieher" },
    name: { en: "Nursery Practitioner", de: "Erzieher" },
  },
  {
    id: "social-worker",
    slug: { en: "social-worker", de: "sozialarbeiter" },
    name: { en: "Social Worker", de: "Sozialarbeiter" },
  },
  {
    id: "special-care-worker",
    slug: {
      en: "learning-disability-support-worker",
      de: "heilerziehungspfleger",
    },
    name: {
      en: "Learning Disability Support Worker",
      de: "Heilerziehungspfleger",
    },
  },
  {
    id: "teacher",
    slug: { en: "teacher", de: "lehrer" },
    name: { en: "Teacher", de: "Lehrer" },
  },
  {
    id: "teaching-assistant",
    slug: { en: "teaching-assistant", de: "schulbegleiter" },
    name: { en: "Teaching Assistant", de: "Schulbegleiter" },
  },
  {
    id: "cook",
    slug: { en: "chef", de: "koch" },
    name: { en: "Chef", de: "Koch" },
  },
  {
    id: "kitchen-assistant",
    slug: { en: "kitchen-assistant", de: "kuechenhilfe" },
    name: { en: "Kitchen Assistant", de: "Küchenhilfe" },
  },
  {
    id: "waiter",
    slug: { en: "waiter", de: "servicekraft-gastronomie" },
    name: { en: "Waiter", de: "Servicekraft in der Gastronomie" },
  },
  {
    id: "hotel-clerk",
    slug: { en: "hotel-receptionist", de: "hotelfachmann" },
    name: { en: "Hotel Receptionist", de: "Hotelfachmann" },
  },
  {
    id: "cleaner",
    slug: { en: "cleaner", de: "reinigungskraft" },
    name: { en: "Cleaner", de: "Reinigungskraft" },
  },
  {
    id: "security-guard",
    slug: { en: "security-officer", de: "sicherheitsmitarbeiter" },
    name: { en: "Security Officer", de: "Sicherheitsmitarbeiter" },
  },
  {
    id: "gardener",
    slug: { en: "gardener", de: "gaertner" },
    name: { en: "Gardener", de: "Gärtner" },
  },
  {
    id: "hairdresser",
    slug: { en: "hairdresser", de: "friseur" },
    name: { en: "Hairdresser", de: "Friseur" },
  },
  {
    id: "scientist",
    slug: { en: "research-scientist", de: "wissenschaftlicher-mitarbeiter" },
    name: { en: "Research Scientist", de: "Wissenschaftlicher Mitarbeiter" },
  },
  {
    id: "lab-technician",
    slug: { en: "laboratory-technician", de: "laborant" },
    name: { en: "Laboratory Technician", de: "Laborant" },
  },
];

export const occupationById = (id: string) =>
  OCCUPATIONS.find((occupation) => occupation.id === id);

/** The occupation an address names in its language. */
export const occupationBySlug = (slug: string, locale: Locale) =>
  OCCUPATIONS.find((occupation) => occupation.slug[locale] === slug);
