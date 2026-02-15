import OpenAI from "openai";
import { NextRequest } from "next/server";
import { fromOpenAICompletion } from "@crayonai/stream";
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
    prompt: ChatCompletionMessageParam;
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
    history.push(latestMessage);
  }

  const client = getClient();
  const stream = await client.chat.completions.create({
    model: "c1-nightly",
    messages: history,
    stream: true,
  });

  // Collect assistant response to store in history
  let assistantContent = "";
  const teedStream = new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content;
        if (delta) {
          assistantContent += delta;
        }
        controller.enqueue(chunk);
      }
      history.push({ role: "assistant", content: assistantContent });
      controller.close();
    },
  });

  const crayonStream = fromOpenAICompletion(teedStream as unknown as AsyncIterable<OpenAI.Chat.Completions.ChatCompletionChunk>);

  return new Response(crayonStream as unknown as ReadableStream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
