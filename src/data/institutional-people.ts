export type InstitutionalGroup = "cameroun" | "international" | "conseil";
export interface InstitutionalPerson {
  name: string;
  role: string;
  institution: string;
  email?: string;
  group: InstitutionalGroup;
  context: string;
  source: string;
  sourceLabel: string;
}

export const institutionalGroups = { cameroun: "Cameroun & Afrique centrale", international: "Directions internationales", conseil: "Conseil de l’ICOM · 2025–2028" } as const;
const boardSource = "https://icom.museum/en/news/2025-2028-elections-antonio-rodriguez-appointed-icom-president/";

export const institutionalPeople: InstitutionalPerson[] = [
  { name: "Christian Nana Tchuisseu", role: "Président du comité national ICOM Cameroun", institution: "ICOM Cameroun", email: "christiannanatchuisseu@unescoicomcameroun.org", group: "cameroun", context: "Président indiqué dans l’annuaire officiel des comités nationaux de l’ICOM.", source: "https://icom.museum/en/committee/icom-cameroon/", sourceLabel: "Annuaire officiel ICOM" },
  { name: "Hilaire Mputu", role: "Directeur et représentant par intérim du Bureau régional de l’UNESCO pour l’Afrique centrale", institution: "UNESCO · Yaoundé", email: "hilairemputu@unescoicomcameroun.org", group: "cameroun", context: "Fonction citée pour la réunion du 9 juillet 2026, dans une publication de l’UNESCO du 5 août 2026. L’intérim ne vaut pas confirmation d’un mandat permanent.", source: "https://www.unesco.org/fr/articles/reunion-preparatoire-au-forum-de-bujumbura-les-commissions-nationales-mobilisees-pour-une-culture-de", sourceLabel: "UNESCO · 5 août 2026" },
  { name: "Laurent Serge Etoundi Ngoa", role: "Président de la Commission nationale camerounaise pour l’UNESCO", institution: "Commission nationale · Cameroun", group: "cameroun", context: "Également ministre de l’Éducation de base, selon la publication de l’UNESCO consacrée à la réunion du 5 mars 2026.", source: "https://www.unesco.org/fr/articles/afrique-centrale-les-commissions-nationales-sengagent-pour-le-succes-de-levenement-de-guinee", sourceLabel: "UNESCO · 28 avril 2026" },
  { name: "Abdoul Aziz Yaouba", role: "Secrétaire général de la Commission nationale camerounaise pour l’UNESCO", institution: "Commission nationale · Cameroun", email: "abdoulazizyaouba@unescoicomcameroun.org", group: "cameroun", context: "Fonction mentionnée lors de la célébration des langues autochtones du 19 février 2026, dans un article de l’UNESCO publié le 3 juillet 2026.", source: "https://www.unesco.org/fr/articles/lunesco-soutient-la-valorisation-des-langues-autochtones-lere-du-numerique-yaounde", sourceLabel: "UNESCO · 3 juillet 2026" },
  { name: "Khaled El-Enany", role: "Directeur général de l’UNESCO", institution: "UNESCO", group: "international", context: "En fonction depuis le 15 novembre 2025. Égyptologue et ancien directeur de musées en Égypte.", source: "https://www.unesco.org/en/director-general", sourceLabel: "Biographie officielle UNESCO" },
  { name: "Lazare Eloundou Assomo", role: "Directeur du patrimoine mondial", institution: "Centre du patrimoine mondial · UNESCO", email: "lazareeloudouassomo@unescoicomcameroun.org", group: "international", context: "Architecte et urbaniste camerounais. Sa biographie officielle présente son parcours dans la conservation du patrimoine et ses fonctions depuis 2021.", source: "https://whc.unesco.org/fr/director/", sourceLabel: "Centre du patrimoine mondial" },
  { name: "Medea Ekner", role: "Directrice générale de l’ICOM", institution: "ICOM · Secrétariat international", group: "international", context: "Figure dans le secrétariat officiel de l’ICOM ; sa nomination comme directrice générale a été annoncée en juin 2024.", source: "https://icom.museum/en/about-us/general-secretariat/", sourceLabel: "Secrétariat officiel ICOM" },
  { name: "Sophie Delepierre", role: "Responsable de la protection du patrimoine", institution: "ICOM · Secrétariat international", email: "sophiedeleperre@unescoicomcameroun.org", group: "international", context: "Responsable du département de protection du patrimoine, selon l’annuaire du secrétariat de l’ICOM.", source: "https://icom.museum/en/about-us/general-secretariat/", sourceLabel: "Secrétariat officiel ICOM" },
  ...([
    ["Antonio Rodríguez", "Président de l’ICOM", "États-Unis"],
    ["Nasir Al Darmaki", "Vice-président de l’ICOM", "Émirats arabes unis"],
    ["Tayeebeh Golnaz Golsabahi", "Vice-présidente de l’ICOM", "Iran"],
    ["Goranka Horjan", "Trésorière de l’ICOM", "Croatie"],
    ["Muthoni Thang’wa", "Membre du conseil exécutif", "Kenya"],
    ["Joana Sousa Monteiro", "Membre du conseil exécutif", "Portugal"],
    ["Yuji Kurihara", "Membre du conseil exécutif", "Japon"],
    ["Marília Bonas", "Membre du conseil exécutif", "Brésil"],
    ["Kaja Sirok", "Membre du conseil exécutif", "Slovénie"],
    ["Steph Scholten", "Membre du conseil exécutif", "Royaume-Uni"],
    ["Feng Zhao", "Membre du conseil exécutif", "Chine"],
    ["Jody Steiger", "Membre du conseil exécutif", "Costa Rica"],
    ["Deborah Tout Smith", "Membre du conseil exécutif", "Australie"],
    ["Catherine C. Cole", "Membre du conseil exécutif", "Canada"],
    ["Ech-Cherki Dahmali", "Membre du conseil exécutif", "Maroc"],
    ["Yvonne Ploum", "Présidente du conseil consultatif", "Pays-Bas"],
    ["Eunice Báez Sánchez", "Vice-présidente du conseil consultatif", "Costa Rica"],
  ] as const).map(([name, role, country]): InstitutionalPerson => ({ name, role, institution: `ICOM · ${country}`, group: "conseil", context: "Composition annoncée par l’ICOM à l’issue des élections de novembre 2025 pour la période 2025–2028.", source: boardSource, sourceLabel: "Élections officielles ICOM · 2025–2028" })),
];