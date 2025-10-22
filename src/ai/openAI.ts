import { introPrompt } from "@/prompts/intro";
import { RealtimeAgent, RealtimeSession } from "@openai/agents/realtime";
import { ref } from "vue";

import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
});

async function getAudio(text: string) {
  const mp3 = await openai.audio.speech.create({
    model: "gpt-4o-mini-tts",
    voice: "coral",
    input: text,
    instructions: "Speak in a cheerful and positive tone.",
  });
  console.log(mp3);
  return mp3.arrayBuffer();
}

export async function getEuphemeralKey() {
  try {
    const response = await fetch(
      "https://api.openai.com/v1/realtime/client_secrets",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session: {
            type: "realtime",
            model: "gpt-realtime",
            instructions: introPrompt,
          },
        }),
      }
    );
    const data = await response.json();
    return data.value;
  } catch (error) {
    console.error("Error fetching ephemeral key:", error);
  }
}

export function useOpenAI() {
  const agent = new RealtimeAgent({
    name: "Assistant",
    instructions: introPrompt,
    voice: "coral", //TODO: Make feminine or masculine based on AI change.
  });

  const session = new RealtimeSession(agent, {
    model: "gpt-realtime",
  });

  const aiAudioResponse = ref<any>([]);
  async function startSession() {
    try {
      await session.connect({
        apiKey: await getEuphemeralKey(),
      });
      console.log("Open AI session connected!");

      session.on("transport_event", async (stream) => {
        try {
          if (stream.type === "response.output_audio_transcript.delta") {
            aiAudioResponse.value.push(await getAudio(stream.delta));
          }
          //   console.log(aiAudioResponse.value);
        } catch (e) {
          console.error(e);
        }
      });
    } catch (error) {
      console.error("Error connecting to Open AI Realtime session:", error);
    }
  }

  return {
    aiAudioResponse,
    startSession,
    closeSession: () => {
      console.log("Open AI Session is closed!");
      session.close();
    },
  };
}
