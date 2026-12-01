import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

const instructions = `Tu es documentaliste pour ICOM UNESCO Cameroun. Rédige en français une fiche publique sobre et cohérente sur l'œuvre ou le document fourni.
Décris uniquement ce qui est observable ou indiqué dans le document et dans les informations de l'administrateur. N'invente ni date, ni auteur, ni provenance, ni valeur, ni authenticité ; signale clairement les incertitudes.
N'inclus aucune donnée personnelle sensible (téléphone, adresse, numéro d'identité) même si elle figure dans le document.
Le titre est court ; la description fait 120 à 350 mots, en paragraphes.
« doc_type » nomme la nature du document (ex. Photographie d'œuvre, Carte de collectionneur, Titre de propriété). « reserves » liste en phrases courtes ce qui manque ou reste à vérifier pour établir le dossier (titre de propriété, provenance, dimensions, date, auteur, photos complémentaires…) ; chaîne vide seulement si rien ne manque.`;

function friendly(e: unknown): string {
  if (!(e instanceof GatewayError)) return "L’analyse a échoué. Réessayez.";
  console.error("AI gateway", e.code, e.httpStatus, e.ids);
  if (e.httpStatus === 402) return "Les crédits IA de l’espace de travail sont épuisés. Rechargez-les puis réessayez.";
  if (e.httpStatus === 429) return "Le service IA est momentanément saturé. Réessayez dans un instant.";
  if (e.httpStatus === 401) return "La clé du service IA est absente ou refusée sur cet hébergement.";
  return "L’analyse IA a échoué. Réessayez.";
}

/** Rédige titre + description à partir d'une image ou d'un PDF via l'IA intégrée de Lovable. */
export async function describeDocument(input: { bytes: ArrayBuffer; mimeType: string; fileName: string; notes: string }) {
  const u8 = new Uint8Array(input.bytes); let bin = ""; for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  const dataUrl = `data:${input.mimeType};base64,${btoa(bin)}`;
  const notes = input.notes ? `Informations complémentaires de l'administrateur :\n${input.notes}` : "Aucune information complémentaire.";
  const media = input.mimeType === "application/pdf"
    ? { type: "input_file" as const, filename: input.fileName || "document.pdf", file_data: dataUrl }
    : { type: "input_image" as const, image_url: dataUrl, detail: "auto" as const };
  let text = "";
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions,
      input: [{ role: "user", content: [{ type: "input_text", text: `${notes}\n\nVoici le document à décrire.` }, media] }],
      text: { format: { type: "json_schema", name: "fiche", strict: true, schema: { type: "object", additionalProperties: false, required: ["title", "description", "doc_type", "reserves"], properties: { title: { type: "string" }, description: { type: "string" }, doc_type: { type: "string" }, reserves: { type: "string" } } } } },
    });
    for await (const ev of stream) if (ev.type === "response.output_text.delta") text += ev.delta;
  } catch (e) { throw new Error(friendly(e)); }
  let parsed: { title?: unknown; description?: unknown; doc_type?: unknown; reserves?: unknown } = {};
  try { parsed = JSON.parse(text); } catch { /* handled below */ }
  const title = typeof parsed.title === "string" ? parsed.title.trim().slice(0, 200) : "";
  const description = typeof parsed.description === "string" ? parsed.description.trim().slice(0, 10000) : "";
  if (!description) throw new Error("L’IA n’a pas produit de description exploitable. Réessayez.");
  const str = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
  return { title, description, doc_type: str(parsed.doc_type, 120), reserves: str(parsed.reserves, 4000) };
}
