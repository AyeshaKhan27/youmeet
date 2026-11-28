import { eq, inArray } from "drizzle-orm";
import JSONL from "jsonl-parse-stringify";
import { GoogleGenAI } from "@google/genai";
import { db } from "@/db";
import { agents, meetings, user } from "@/db/schema";
import { inngest } from "@/inngest/client";
import type { StreamTranscriptItem } from "@/modules/meetings/types";

const SUMMARIZER_SYSTEM_PROMPT = `You are an expert summarizer. You write readable, concise, simple content. You are given a transcript of a meeting and you need to summarize it.

Use the following markdown structure for every output:

### Overview
Provide a detailed, engaging summary of the session's content. Focus on major features, user workflows, and any key takeaways. Write in a narrative style, using full sentences. Highlight unique or powerful aspects of the product, platform, or discussion.

### Notes
Break down key content into thematic sections with timestamp ranges. Each section should summarize key points, actions, or demos in bullet format.

Example:
#### Section Name (00:00 - 01:30)
- Main point or demo shown here
- Another key insight or interaction`;

async function generateTranscriptSummary(
  transcriptWithSpeakers: Array<
    StreamTranscriptItem & { user: { name: string } }
  >,
): Promise<string> {
  const prompt = `Summarize the following meeting transcript:\n\n${JSON.stringify(transcriptWithSpeakers)}`;

  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    const ai = new GoogleGenAI({ apiKey: geminiKey });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: SUMMARIZER_SYSTEM_PROMPT,
      },
    });
    if (response.text) {
      return response.text;
    }
  }

  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openAiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: SUMMARIZER_SYSTEM_PROMPT },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (res.ok) {
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const content = json.choices?.[0]?.message?.content;
      if (content) return content;
    }
  }

  return `### Overview\nMeeting transcript recorded with ${transcriptWithSpeakers.length} entries.\n\n### Notes\n- Transcript is available in the Transcript tab.`;
}

export const meetingsProcessing = inngest.createFunction(
  {
    id: "meetings/processing",
    triggers: { event: "meetings/processing" },
  },
  async ({ event, step }) => {
    const { meetingId, transcriptUrl } = event.data as {
      meetingId: string;
      transcriptUrl: string;
    };

    const response = await step.run("fetch-transcript", async () => {
      return fetch(transcriptUrl).then((res) => res.text());
    });

    const transcript = await step.run("parse-transcript", async () => {
      return JSONL.parse<StreamTranscriptItem>(response);
    });

    const transcriptWithSpeakers = await step.run("add-speakers", async () => {
      const speakerIds = [
        ...new Set(transcript.map((item) => item.speaker_id)),
      ];

      if (speakerIds.length === 0) {
        return [];
      }

      const userSpeakers = await db
        .select()
        .from(user)
        .where(inArray(user.id, speakerIds));

      const agentSpeakers = await db
        .select()
        .from(agents)
        .where(inArray(agents.id, speakerIds));

      const speakers = [...userSpeakers, ...agentSpeakers];

      return transcript.map((item) => {
        const speaker = speakers.find((s) => s.id === item.speaker_id);
        return {
          ...item,
          user: {
            name: speaker ? speaker.name : "Unknown",
          },
        };
      });
    });

    const summary = await step.run("summarize-transcript", async () => {
      return generateTranscriptSummary(transcriptWithSpeakers);
    });

    await step.run("save-summary", async () => {
      await db
        .update(meetings)
        .set({
          summary,
          status: "completed",
        })
        .where(eq(meetings.id, meetingId));
    });
  },
);
