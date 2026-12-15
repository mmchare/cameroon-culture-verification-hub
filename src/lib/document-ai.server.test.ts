import { afterEach, describe, expect, it, vi } from "vitest";
import { describeDocument } from "./document-ai.server";

const image = new ArrayBuffer(3);
new Uint8Array(image).set([1, 2, 3]);

const input = { bytes: image, mimeType: "image/png", notes: "Masque en bois" };

function textPdf(): ArrayBuffer {
  const stream = "BT /F1 12 Tf 72 720 Td (Titre a verifier) Tj ET";
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj",
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    `5 0 obj << /Length ${new TextEncoder().encode(stream).length} >> stream\n${stream}\nendstream endobj`,
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const object of objects) {
    offsets.push(new TextEncoder().encode(pdf).length);
    pdf += `${object}\n`;
  }
  const xrefOffset = new TextEncoder().encode(pdf).length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += `${offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
    .join("")}`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  const bytes = new TextEncoder().encode(pdf);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Génération Groq des fiches documentaires", () => {
  it("appelle Groq depuis le serveur et valide les champs renvoyés", async () => {
    vi.stubEnv("GROQ_API_KEY", "test-secret");
    const fetchMock = vi.fn(
      async (_url: string | URL | Request, _init?: RequestInit) =>
        new Response(
          JSON.stringify({
            choices: [
              {
                message: {
                  content: JSON.stringify({
                    title: "Masque",
                    description: "Masque en bois sculpté.",
                    doc_type: "Photographie d’œuvre",
                    reserves: "La provenance reste à vérifier.",
                  }),
                },
              },
            ],
          }),
          { status: 200 },
        ),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(describeDocument(input)).resolves.toEqual({
      title: "Masque",
      description: "Masque en bois sculpté.",
      doc_type: "Photographie d’œuvre",
      reserves: "La provenance reste à vérifier.",
    });
    const requestBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(requestBody.model).toBe("qwen/qwen3.8-27b");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.groq.com/openai/v1/chat/completions",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer test-secret" }),
      }),
    );
  });

  it("signale clairement l’absence de clé sans appeler le fournisseur", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(describeDocument(input)).rejects.toThrow("Configurez GROQ_API_KEY");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("extrait le texte d’un PDF avant de l’envoyer à Groq", async () => {
    vi.stubEnv("GROQ_API_KEY", "test-secret");
    const fetchMock = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      const request = JSON.parse(String(init?.body));
      const userContent = request.messages[1].content as { text?: string }[];
      expect(userContent.map((item) => item.text ?? "").join("\n")).toContain("Titre a verifier");
      return new Response(
        JSON.stringify({
          choices: [
            { message: { content: JSON.stringify({ description: "Description du document." }) } },
          ],
        }),
        { status: 200 },
      );
    });
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      describeDocument({ bytes: textPdf(), mimeType: "application/pdf", notes: "" }),
    ).resolves.toMatchObject({ description: "Description du document." });
  });

  it("traduit le dépassement de quota Groq en message compréhensible", async () => {
    vi.stubEnv("GROQ_API_KEY", "test-secret");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 429 })),
    );
    await expect(describeDocument(input)).rejects.toThrow("quota Groq");
  });

  it("explique quand le modèle demandé n’existe pas", async () => {
    vi.stubEnv("GROQ_API_KEY", "test-secret");
    vi.stubEnv("GROQ_MODEL", "modele-inexistant");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({ error: { code: "model_not_found", message: "model not found" } }),
            {
              status: 404,
              headers: { "x-request-id": "req-test" },
            },
          ),
      ),
    );
    await expect(describeDocument(input)).rejects.toThrow("Vérifiez GROQ_MODEL dans Vercel");
  });

  it("expose le diagnostic Groq pour les requêtes refusées sans révéler une clé", async () => {
    vi.stubEnv("GROQ_API_KEY", "test-secret");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              error: {
                code: "invalid_request",
                message: "Invalid image; bearer gsk_do-not-show-this",
              },
            }),
            { status: 400 },
          ),
      ),
    );
    const result = await describeDocument(input).catch((error: unknown) =>
      error instanceof Error ? error.message : "",
    );
    expect(result).toContain("Détail Groq");
    expect(result).not.toContain("gsk_do-not-show-this");
  });
});
