const API = "https://api.mistral.ai/v1";

async function call(path: string, key: string, body: unknown) {
  const res = await fetch(`${API}${path}`, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) { console.error(`Mistral ${path} [${res.status}]`, (await res.text()).slice(0, 500)); throw new Error(res.status === 401 ? "La clé Mistral AI est refusée." : res.status === 402 ? "Votre compte Mistral AI n’a pas d’abonnement ou de budget actif. Activez-le dans la console Mistral (Billing), puis réessayez." : res.status === 429 ? "Mistral AI est momentanément saturé. Réessayez dans un instant." : "L’analyse Mistral AI a échoué. Réessayez."); }
  return res.json() as Promise<any>;
}

const instructions = `Tu es documentaliste pour ICOM UNESCO Cameroun. Rédige en français une fiche publique sobre et cohérente sur l'œuvre ou le document fourni.
Décris uniquement ce qui est observable ou indiqué dans le document et dans les informations de l'administrateur. N'invente ni date, ni auteur, ni provenance, ni valeur, ni authenticité ; signale clairement les incertitudes.
N'inclus aucune donnée personnelle sensible (téléphone, adresse, numéro d'identité) même si elle figure dans le document.
Réponds uniquement en JSON : {"title": "titre court", "description": "description de 120 à 350 mots, en paragraphes"}.`;

export async function describeWithMistral(input: { bytes: ArrayBuffer; mimeType: string; notes: string }, key: string) {
  const u8 = new Uint8Array(input.bytes); let bin = ""; for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode(...u8.subarray(i, i + 0x8000)); const b64 = btoa(bin);
  const notes = input.notes ? `Informations complémentaires de l'administrateur :\n${input.notes}` : "Aucune information complémentaire.";
  let content: unknown;
  if (input.mimeType === "application/pdf") {
    const ocr = await call("/ocr", key, { model: "mistral-ocr-latest", document: { type: "document_url", document_url: `data:application/pdf;base64,${b64}` } });
    const text = ((ocr.pages ?? []) as { markdown?: string }[]).map((p) => p.markdown ?? "").join("\n\n").slice(0, 40000);
    content = `${notes}\n\nTexte extrait du document :\n${text || "(aucun texte lisible)"}`;
  } else {
    content = [{ type: "text", text: `${notes}\n\nVoici la photographie à décrire.` }, { type: "image_url", image_url: `data:${input.mimeType};base64,${b64}` }];
  }
  const out = await call("/chat/completions", key, { model: "mistral-medium-latest", temperature: 0.2, response_format: { type: "json_object" }, messages: [{ role: "system", content: instructions }, { role: "user", content }] });
  const parsed = JSON.parse(out.choices?.[0]?.message?.content ?? "{}") as { title?: unknown; description?: unknown };
  const title = typeof parsed.title === "string" ? parsed.title.trim().slice(0, 200) : "";
  const description = typeof parsed.description === "string" ? parsed.description.trim().slice(0, 10000) : "";
  if (!description) throw new Error("Mistral AI n’a pas produit de description exploitable. Réessayez.");
  return { title, description };
}
