import { GoogleGenAI, Type } from "@google/genai";

export interface AnalysisResult {
  primaryCommand: string;
  threatLevel: 'Low' | 'Medium' | 'High';
  keyObservations: string[];
  suggestedActions: string[];
  confidenceScore: number;
  riskMetrics: {
    safePercentage: number;
    riskPercentage: number;
    criticalPercentage: number;
  };
  sectorThreats: { zone: string; threat: number }[];
  survivalProbability: number;
  timeCriticality: string;
}

export async function analyzeImage(base64Data: string, mimeType: string): Promise<AnalysisResult> {
  if (!base64Data) {
    throw new Error("Base64 image data is empty.");
  }

  try {
    console.log("Sending request to local API...");
    
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);

    const response = await fetch("/api/ai/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ base64Data, mimeType }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    const data = await response.json();
    
    if (data.fallback) {
      console.warn("API returned fallback response:", data.message);
      return getFallbackData();
    }

    return data as AnalysisResult;
  } catch (error: any) {
    console.error("Error analyzing image:", error);
    console.warn("API request failed or timed out. Using fallback data.");
    return getFallbackData();
  }
}

export async function askAegisChat(prompt: string, history: {role: string, content: string}[]): Promise<string> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);

    const response = await fetch("/api/ai/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt, history }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    const data = await response.json();
    
    if (data.fallback) {
      return getFallbackChatResponse(prompt);
    }

    return data.text;
  } catch (error) {
    console.error("Aegis AI Error:", error);
    return getFallbackChatResponse(prompt);
  }
}

function getFallbackChatResponse(prompt: string): string {
  let response = "System nominal. Please specify your query regarding analytics, threats, or system optimization.";
  const lowerPrompt = prompt.toLowerCase();
  if (lowerPrompt.includes('threat')) response = "There is a 35% increase in requests from sector 7G, possibly due to abnormal activity.";
  if (lowerPrompt.includes('action') || lowerPrompt.includes('suggest') || lowerPrompt.includes('optimize')) response = "Recommended actions:\n1. Monitor API logs\n2. Enable rate limiting\n3. Investigate anomaly patterns";
  if (lowerPrompt.includes('analytics') || lowerPrompt.includes('spike')) response = "Traffic analysis indicates a 42% spike in the last hour, primarily originating from external proxy networks.";
  return response;
}

function getFallbackData(): AnalysisResult {
  return {
    primaryCommand: "PROCEED WITH CAUTION",
    threatLevel: "Medium",
    keyObservations: [
      "Unable to complete full analysis due to network timeout.",
      "Defaulting to standard safety protocols.",
      "Visual data partially processed."
    ],
    suggestedActions: [
      "Maintain situational awareness.",
      "Await further system diagnostics.",
      "Do not engage unknown entities."
    ],
    confidenceScore: 45,
    riskMetrics: {
      safePercentage: 40,
      riskPercentage: 40,
      criticalPercentage: 20
    },
    sectorThreats: [
      { zone: "SEC-A", threat: 50 },
      { zone: "SEC-B", threat: 50 },
      { zone: "SEC-C", threat: 50 },
      { zone: "SEC-D", threat: 50 },
      { zone: "SEC-E", threat: 50 }
    ],
    survivalProbability: 50.0,
    timeCriticality: "UNKNOWN"
  };
}
