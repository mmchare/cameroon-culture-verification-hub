import { getRequest } from "@tanstack/react-start/server";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { allowChatbotRequest, answerSiteQuestion } from "@/lib/chatbot.server";

const inputSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1_000),
      }),
    )
    .min(1)
    .max(10),
});

export const askSiteChatbot = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => inputSchema.parse(input))
  .handler(async ({ data }) => {
    if (data.messages[data.messages.length - 1]?.role !== "user") {
      return { answer: "", error: "Envoyez une question pour continuer." };
    }

    const request = getRequest();
    const forwardedFor = request?.headers.get("x-forwarded-for");
    const clientKey =
      request?.headers.get("x-real-ip") ?? forwardedFor?.split(",")[0]?.trim() ?? "unknown-client";
    if (!allowChatbotRequest(clientKey)) {
      return {
        answer: "",
        error: "Vous avez posé plusieurs questions récemment. Réessayez dans quelques minutes.",
      };
    }

    const answer = await answerSiteQuestion(data.messages);
    return { answer, error: "" };
  });
