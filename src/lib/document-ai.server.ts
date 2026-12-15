import { extractImages, extractText, getDocumentProxy } from "unpdf";

const instructions = `Tu es documentaliste pour ICOM UNESCO Cameroun. Rédige en français une fiche publique sobre et cohérente sur l'œuvre ou le document fourni.
Décris uniquement ce qui est observable ou indiqué dans le document et dans les informations de l'administrateur. N'invente ni date, ni auteur, ni provenance, ni valeur, ni authenticité ; signale clairement les incertitudes.
N'inclus aucune donnée personnelle sensible (téléphone, adresse, numéro d'identité) même si elle figure dans le document.
Le titre est court ; la description fait 120 à 350 mots, en paragraphes.
« doc_type » nomme la nature du document (ex. Photographie d'œuvre, Carte de collectionneur, Titre de propriété). « reserves » liste en phrases courtes ce qui manque ou reste à vérifier pour établir le dossier (titre de propriété, provenance, dimensions, date, auteur, photos complémentaires…) ; chaîne vide seulement si rien ne manque.
Réponds uniquement en JSON valide avec les clés title, description, doc_type et reserves.`;

type GroqContent =
  { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

async function pdfContent(bytes: ArrayBuffer): Promise<GroqContent[]> {
  const pdf = await getDocumentProxy(new Uint8Array(bytes), { maxImageSize: 8_000_000 });
  try {
    const pages = Array.from({ length: Math.min(pdf.numPages, 8) }, (_, index) => index + 1);
    const { text } = await extractText(pdf, { mergePages: true, pages });
    const content: GroqContent[] = [
      {
        type: "text",
        text: `Texte extrait des premières pages du PDF :\n${text.slice(0, 30_000)}`,
      },
    ];
    const images = await extractImages(pdf, 1, { format: "png" });
    const firstPageImage = images.sort((a, b) => b.width * b.height - a.width * a.height)[0];
    if (firstPageImage && firstPageImage.data.byteLength <= 5 * 1024 * 1024) {
      content.push({
        type: "image_url",
        image_url: { url: `data:image/png;base64,${toBase64(firstPageImage.data)}` },
      });
    }
    if (!text.trim() && !firstPageImage) {
      throw new Error(
        "Ce PDF ne contient pas de texte exploitable ni d’image lisible. Envoyez une photo ou un scan de sa première page.",
      );
    }
    if (!text.trim() && firstPageImage && firstPageImage.data.byteLength > 5 * 1024 * 1024) {
      throw new Error(
        "L’image extraite du PDF est trop volumineuse. Envoyez plutôt une photo de la page.",
      );
    }
    return content;
  } finally {
    await pdf.loadingTask.destroy();
  }
}

function providerError(status: number, body: string, requestId: string | null): string {
  let code = "";
  let message = "";
  try {
    const payload: unknown = JSON.parse(body);
    if (typeof payload === "object" && payload !== null && "error" in payload) {
      const error = (payload as { error?: { code?: unknown; message?: unknown; type?: unknown } })
        .error;
      if (error && typeof error === "object") {
        code =
          typeof error.code === "string"
            ? error.code
            : typeof error.type === "string"
              ? error.type
              : "";
        message = typeof error.message === "string" ? error.message : "";
      }
    }
  } catch {
    // The status code still provides a useful diagnostic when Groq returns a non-JSON error.
  }
  message = Array.from(message, (character) =>
    character.charCodeAt(0) < 32 || character.charCodeAt(0) === 127 ? " " : character,
  )
    .join("")
    .replace(/Bearer\s+\S+/gi, "Bearer [masqué]")
    .replace(/gsk_[A-Za-z0-9_-]+/g, "[clé masquée]")
    .trim()
    .slice(0, 300);
  console.error("Groq API request failed", { status, code, message, requestId });

  if (status === 401 || status === 403)
    return "La clé Groq est absente ou refusée. Vérifiez GROQ_API_KEY dans les variables d’environnement.";
  if (status === 429) return "Le quota Groq est momentanément épuisé. Réessayez plus tard.";
  if (status === 413)
    return "Le fichier est trop volumineux pour l’analyse. Réduisez sa taille puis réessayez.";
  if (status >= 500)
    return "Le service Groq est momentanément indisponible. Réessayez dans un instant.";
  if (status === 404)
    return "Le modèle configuré est introuvable chez Groq. Vérifiez GROQ_MODEL dans Vercel.";
  if (status === 400 || status === 415 || status === 422) {
    const detail = message ? ` Détail Groq : ${message}` : "";
    return `Groq a rejeté la requête (${status}). Vérifiez le modèle et le format du document.${detail}`;
  }
  return "L’analyse IA a échoué. Vérifiez la configuration Groq puis réessayez.";
}

/** Rédige titre et description avec Groq ; la clé API reste exclusivement côté serveur. */
export async function describeDocument(input: {
  bytes: ArrayBuffer;
  mimeType: string;
  notes: string;
}) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey)
    throw new Error("Configurez GROQ_API_KEY dans les variables d’environnement de Vercel.");

  const notes = input.notes
    ? `Informations complémentaires de l'administrateur :\n${input.notes}`
    : "Aucune information complémentaire.";
  let content: GroqContent[];
  if (input.mimeType === "application/pdf") {
    content = await pdfContent(input.bytes);
  } else if (["image/jpeg", "image/png", "image/webp"].includes(input.mimeType)) {
    content = [
      { type: "text", text: `${notes}\n\nVoici le document à décrire.` },
      {
        type: "image_url",
        image_url: {
          url: `data:${input.mimeType};base64,${toBase64(new Uint8Array(input.bytes))}`,
        },
      },
    ];
  } else {
    throw new Error("Ce format de document n’est pas pris en charge.");
  }
  if (input.mimeType === "application/pdf") {
    content.unshift({ type: "text", text: `${notes}\n\nVoici le document à décrire.` });
  }

  let response: Response;
  try {
    response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(60_000),
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "meta-llama/llama-4-scout-17b-16e-instruct",
        messages: [
          { role: "system", content: instructions },
          { role: "user", content },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
      }),
    });
  } catch {
    throw new Error("Impossible de joindre Groq. Vérifiez la connexion du serveur puis réessayez.");
  }
  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(providerError(response.status, body, response.headers.get("x-request-id")));
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    console.error("Groq API returned invalid JSON", {
      requestId: response.headers.get("x-request-id"),
    });
    throw new Error("Groq a renvoyé une réponse illisible. Réessayez dans un instant.");
  }
  const raw =
    typeof payload === "object" && payload !== null && "choices" in payload
      ? (payload as { choices?: { message?: { content?: unknown } }[] }).choices?.[0]?.message
          ?.content
      : undefined;
  if (typeof raw !== "string")
    throw new Error("Groq n’a pas renvoyé de réponse exploitable. Réessayez.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Groq n’a pas produit une fiche valide. Réessayez.");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Groq n’a pas produit une fiche valide. Réessayez.");
  }
  const fields = parsed as {
    title?: unknown;
    description?: unknown;
    doc_type?: unknown;
    reserves?: unknown;
  };
  const title = typeof fields.title === "string" ? fields.title.trim().slice(0, 200) : "";
  const description =
    typeof fields.description === "string" ? fields.description.trim().slice(0, 10_000) : "";
  if (!description) throw new Error("L’IA n’a pas produit de description exploitable. Réessayez.");
  const str = (value: unknown, limit: number) =>
    typeof value === "string" ? value.trim().slice(0, limit) : "";
  return {
    title,
    description,
    doc_type: str(fields.doc_type, 120),
    reserves: str(fields.reserves, 4000),
  };
}
