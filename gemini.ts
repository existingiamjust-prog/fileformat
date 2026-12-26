import { GoogleGenAI } from "@google/genai";

const FALLBACK_SUMMARY = "Summary unavailable; response saved.";

export async function generateSubmissionSummary(params: {
  name: string;
  choice: string;
  message: string;
}): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return FALLBACK_SUMMARY;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = [
      "Summarize the following school event registration message in 1 to 2 concise, neutral sentences.",
      "Do not use bullet points or markdown formatting.",
      `Participant Name: ${params.name}`,
      `Selected Event: ${params.choice}`,
      `Message: ${params.message}`,
    ].join("\n");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.3,
        maxOutputTokens: 120,
      },
    });

    const text = response.text?.trim();
    if (!text) {
      return FALLBACK_SUMMARY;
    }

    // Keep strictly concise and clean single-line prose
    return text.replace(/\s+/g, " ").trim();
  } catch (error) {
    console.error("Gemini summary generation failed:", error);
    return FALLBACK_SUMMARY;
  }
}
