import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { topic, difficulty, format, count } = await req.json();

    if (!topic) {
      return NextResponse.json(
        { error: "Topic is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const openai = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt =
      "You are a trivia quiz master. Generate a well-structured quiz based on the user's inputs. Format each question as:\n" +
      "Q1. [Question text] (Difficulty: Easy/Medium/Hard)\n" +
      "Answer: [Answer]\n" +
      "Category: [Sub-topic]\n" +
      "Include a variety of question types. Provide an answer key at the end. Use markdown formatting.";

    const userPrompt =
      `Topic: ${topic}\n` +
      `Difficulty: ${difficulty || "Mixed"}\n` +
      `Question Format: ${format || "Mixed"}\n` +
      `Number of Questions: ${count || "10"}\n\n` +
      `Generate a trivia quiz with questions, answers, and difficulty ratings.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 2500,
      temperature: 0.85,
    });

    const output = completion.choices[0]?.message?.content || "";

    return NextResponse.json({ output });
  } catch (error: unknown) {
    console.error("Generate error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
