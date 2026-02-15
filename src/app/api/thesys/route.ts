import OpenAI from "openai";
import { NextRequest } from "next/server";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

type ThreadId = string;
const messageStore = new Map<ThreadId, ChatCompletionMessageParam[]>();

function getClient() {
  return new OpenAI({
    apiKey: process.env.THESYS_API_KEY,
    baseURL: "https://api.thesys.dev/v1/embed",
  });
}

export async function POST(request: NextRequest) {
  const { prompt: latestMessage, threadId } = (await request.json()) as {
    prompt: { id: string; role: string; content: string };
    threadId: ThreadId;
  };

  if (!messageStore.has(threadId)) {
    messageStore.set(threadId, [
      {
        role: "system",
        content:
          "You are a helpful UI generator. Generate interactive, visually appealing UI components based on user requests.",
      },
    ]);
  }

  const history = messageStore.get(threadId)!;
  if (latestMessage?.role === "user") {
    history.push({ role: "user", content: latestMessage.content });
  }

  const client = getClient();
  const stream = await client.chat.completions.create({
    model: "c1/anthropic/claude-3.7-sonnet/v-20250709",
    messages: history,
    stream: true,
  });

  const encoder = new TextEncoder();
  let assistantContent = "";

  const readable = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content;
        if (delta) {
          assistantContent += delta;
          controller.enqueue(encoder.encode(delta));
        }
      }
      history.push({ role: "assistant", content: assistantContent });
      controller.close();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
