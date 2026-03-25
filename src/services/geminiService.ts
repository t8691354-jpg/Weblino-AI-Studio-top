import { GoogleGenAI, Type, ThinkingLevel, Modality, GenerateContentResponse } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY!;
const ai = new GoogleGenAI({ apiKey });

export async function generateWebsite(params: {
  name: string;
  businessType: string;
  description: string;
  style: string;
  templateContext?: string;
}) {
  const prompt = `
    You are a professional web developer. Generate a complete, responsive, and visually stunning website based on the following details:
    - Website Name: ${params.name}
    - Business Type: ${params.businessType}
    - Description: ${params.description}
    - Style Preferences: ${params.style}
    ${params.templateContext ? `- Base Template Context: ${params.templateContext}` : ""}

    Requirements:
    1. Output MUST be valid HTML, CSS, and JS.
    2. Use modern design principles (Tailwind-like utility classes or clean CSS).
    3. Include a hero section, features, about, and contact.
    4. Ensure it's fully responsive.
    5. Return the code in a structured JSON format.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          html: { type: Type.STRING, description: "The HTML code" },
          css: { type: Type.STRING, description: "The CSS code" },
          js: { type: Type.STRING, description: "The JavaScript code" }
        },
        required: ["html", "css", "js"]
      },
      thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function chatWithAssistant(message: string, history: any[] = []) {
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "You are an AI Website Builder Assistant. Help users refine their website ideas, suggest styles, and explain features.",
    },
  });

  // Note: history should be formatted correctly for the SDK if needed, 
  // but for simplicity we'll just send the message.
  const response = await chat.sendMessage({ message });
  return response.text;
}

export async function searchGroundingQuery(query: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: query,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });
  return response.text;
}

export async function mapsGroundingQuery(query: string, location?: { lat: number; lng: number }) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: query,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: location ? { latitude: location.lat, longitude: location.lng } : undefined
        }
      }
    },
  });
  return {
    text: response.text,
    grounding: response.candidates?.[0]?.groundingMetadata?.groundingChunks
  };
}

export async function startLiveSession(callbacks: any) {
  return ai.live.connect({
    model: "gemini-2.5-flash-native-audio-preview-12-2025",
    callbacks,
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
      },
      systemInstruction: "You are a voice-controlled website builder assistant. Listen to user requests and help them build their site.",
    },
  });
}
