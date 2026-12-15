import { afterEach, describe, expect, it, vi } from "vitest";
import { allowChatbotRequest, answerSiteQuestion } from "./chatbot.server";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Assistant public du site", () => {
  it("limite les appels par client et réinitialise le quota après la fenêtre", () => {
    const client = `rate-limit-${crypto.randomUUID()}`;
    for (let count = 0; count < 12; count += 1) {
      expect(allowChatbotRequest(client, 1_000)).toBe(true);
    }
    expect(allowChatbotRequest(client, 1_000)).toBe(false);
    expect(allowChatbotRequest(client, 601_001)).toBe(true);
  });

  it("envoie les questions à Groq depuis le serveur avec le modèle partagé", async () => {
    vi.stubEnv("GROQ_API_KEY", "server-secret");
    const fetchMock = vi.fn(async (_url: string | URL | Request, init?: RequestInit) => {
      const request = JSON.parse(String(init?.body));
      expect(request.messages[0].role).toBe("system");
      expect(request.messages[1]).toEqual({
        role: "user",
        content: "Comment vérifier un document ?",
      });
      expect(request.model).toBe("qwen/qwen3.8-27b");
      return new Response(
        JSON.stringify({
          choices: [{ message: { content: "Consultez la page de vérification." } }],
        }),
        { status: 200 },
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      answerSiteQuestion([{ role: "user", content: "Comment vérifier un document ?" }]),
    ).resolves.toBe("Consultez la page de vérification.");
    expect(fetchMock.mock.calls[0]?.[1]?.headers).toMatchObject({
      Authorization: "Bearer server-secret",
    });
  });

  it("renvoie une réponse de secours si la clé Groq n’est pas configurée", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(answerSiteQuestion([{ role: "user", content: "Bonjour" }])).resolves.toContain(
      "momentanément indisponible",
    );
  });

  it("présente une erreur de quota sans exposer de détails du fournisseur", async () => {
    vi.stubEnv("GROQ_API_KEY", "server-secret");
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("", { status: 429 })),
    );
    await expect(answerSiteQuestion([{ role: "user", content: "Bonjour" }])).resolves.toContain(
      "Réessayez dans quelques minutes",
    );
  });
});
