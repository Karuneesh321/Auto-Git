import axios from "axios";
import { env } from "../config/env.js";

export type AiInsight = {
  summary: string;
  priority: "low" | "medium" | "high";
  suggestedLabel: string;
};

export const generateInsight = async (title: string, body?: string | null): Promise<AiInsight | null> => {
  if (!env.GEMINI_API_KEY) return null;

  const prompt = `Summarize this GitHub issue or pull request as compact JSON with keys summary, priority, suggestedLabel. Title: ${title}. Body: ${body ?? ""}`;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.GEMINI_API_KEY}`;
  const response = await axios.post(url, {
    contents: [{ parts: [{ text: prompt }] }]
  });

  const text = response.data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "{}";
  const json = text.replace(/```json|```/g, "").trim();
  return JSON.parse(json) as AiInsight;
};
