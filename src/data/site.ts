import mask from "@/assets/mask.jpg";
import throne from "@/assets/throne.jpg";
import sao from "@/assets/sao.jpg";
import hall from "@/assets/hall.jpg";

export const images = { mask, throne, sao, hall };

export type Museum = { name: string; city: string; region: string; type: string; desc: string };
export const museums: Museum[] = [
  { name: "Musée National du Cameroun", city: "Yaoundé", region: "Centre", type: "National", desc: "Installé dans l'ancien palais présidentiel, il retrace l'histoire et les cultures du pays." },
  { name: "Musée du Palais Royal de Foumban", city: "Foumban", region: "Ouest", type: "Royal", desc: "Trésors de la dynastie Bamoun : trônes perlés, armes et manuscrits du roi Njoya." },
  { name: "Musée des Rois Bangoua", city: "Bangoua", region: "Ouest", type: "Royal", desc: "Collections de la chefferie Bangoua, sculptures et objets de prestige." },
  { name: "Musée de la Chefferie Bandjoun", city: "Bandjoun", region: "Ouest", type: "Communautaire", desc: "Patrimoine bamiléké conservé au cœur d'une chefferie emblématique." },
  { name: "Musée Maritime de Douala", city: "Douala", region: "Littoral", type: "Thématique", desc: "Histoire de la navigation, du commerce et des peuples côtiers." },
  { name: "Doual'art", city: "Douala", region: "Littoral", type: "Art contemporain", desc: "Centre d'art contemporain et lieu de création urbaine." },
  { name: "Musée de Bali-Nyonga", city: "Bali", region: "Nord-Ouest", type: "Communautaire", desc: "Masques, instruments et regalia du royaume Bali-Nyonga." },
  { name: "Musée de Babungo", city: "Babungo", region: "Nord-Ouest", type: "Communautaire", desc: "Sculptures et objets rituels du peuple Babungo." },
  { name: "Musée de Mankon", city: "Bamenda", region: "Nord-Ouest", type: "Royal", desc: "Collection royale de Mankon, l'une des plus riches des Grassfields." },
  { name: "Musée des Civilisations de Dschang", city: "Dschang", region: "Ouest", type: "Thématique", desc: "Parcours des quatre grandes aires culturelles du Cameroun." },
  { name: "Musée de Maroua", city: "Maroua", region: "Extrême-Nord", type: "Régional", desc: "Arts et traditions des peuples du Nord, héritage Sao." },
  { name: "Musée de Garoua", city: "Garoua", region: "Nord", type: "Régional", desc: "Archéologie et ethnographie de la vallée de la Bénoué." },
  { name: "Musée Afhemi", city: "Yaoundé", region: "Centre", type: "Privé", desc: "Collection privée d'art africain ancien ouverte au public." },
  { name: "Musée Ethnographique des Peuples de la Forêt", city: "Yaoundé", region: "Centre", type: "Thématique", desc: "Cultures des peuples Beti et des forêts du Sud." },
  { name: "Musée de Kribi", city: "Kribi", region: "Sud", type: "Régional", desc: "Patrimoine côtier Batanga et Mabéa." },
  { name: "Musée de Bertoua", city: "Bertoua", region: "Est", type: "Régional", desc: "Traditions Gbaya, Baka et peuples de l'Est." },
];

export type Artwork = { id: string; title: string; culture: string; period: string; material: string; museum: string; img: string; story: string };
export const artworks: Artwork[] = [
  { id: "a1", title: "Masque royal à cimier d'oiseau", culture: "Bamiléké", period: "XIXᵉ siècle", material: "Bois sculpté, patine", museum: "Musée de la Chefferie Bandjoun", img: mask, story: "Porté lors des grandes cérémonies, ce masque incarne l'autorité du chef et la vigilance de l'oiseau protecteur." },
  { id: "a2", title: "Trône perlé royal", culture: "Bamoun", period: "Fin XIXᵉ siècle", material: "Bois, perles de verre, cauris", museum: "Musée du Palais Royal de Foumban", img: throne, story: "Symbole suprême du pouvoir, le trône perlé était réservé au roi et exposé lors des audiences solennelles." },
  { id: "a3", title: "Figurine agenouillée", culture: "Sao", period: "Xᵉ – XVIᵉ siècle", material: "Terre cuite", museum: "Musée de Maroua", img: sao, story: "Témoin de la civilisation Sao des rives du lac Tchad, cette figurine évoque les rites ancestraux." },
];

export type News = { slug: string; title: string; date: string; tag: string; excerpt: string; img: string };
export const news: News[] = [
  { slug: "journee-musees", title: "Journée internationale des musées 2026 : programme national", date: "18 mai 2026", tag: "Événement", excerpt: "Portes ouvertes, visites guidées et ateliers dans plus de quinze musées du pays.", img: hall },
  { slug: "restitution", title: "Restitution d'objets patrimoniaux : un dialogue qui avance", date: "3 avril 2026", tag: "Patrimoine", excerpt: "ICOM Cameroun accompagne les communautés dans le suivi des demandes de retour.", img: throne },
  { slug: "formation", title: "Formation des conservateurs à la documentation numérique", date: "12 février 2026", tag: "Formation", excerpt: "Trente professionnels formés aux normes d'inventaire et de numérisation.", img: mask },
  { slug: "trafic", title: "Lutte contre le trafic illicite : nouvelle liste rouge", date: "20 janvier 2026", tag: "Protection", excerpt: "Mise à jour des catégories d'objets culturels les plus exposés au trafic.", img: sao },
];

export type Certificate = { ref: string; holder: string; object: string; issued: string; status: "valide" | "révoqué" };
export const certificates: Certificate[] = [
  { ref: "ICOM-CM-2026-00128", holder: "Musée National du Cameroun", object: "Masque royal à cimier d'oiseau", issued: "14 mars 2026", status: "valide" },
  { ref: "ICOM-CM-2025-00764", holder: "Collection privée — Douala", object: "Statuette Sao en terre cuite", issued: "2 octobre 2025", status: "valide" },
  { ref: "ICOM-CM-2024-00311", holder: "Galerie internationale", object: "Trône perlé (copie déclarée)", issued: "9 juin 2024", status: "révoqué" },
];

export function findCertificate(ref: string, list: Certificate[] = certificates) {
  const q = ref.trim().toUpperCase();
  return list.find((c) => c.ref === q);
}
