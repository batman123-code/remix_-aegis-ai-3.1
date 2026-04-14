import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload limit for base64 images
  app.use(express.json({ limit: '50mb' }));

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/ai/analyze", async (req, res) => {
    try {
      const { base64Data, mimeType } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey === 'undefined' || apiKey === 'MY_GEMINI_API_KEY') {
        console.warn("API Key is missing or invalid! Using fallback data to prevent UI freeze.");
        return res.status(200).json({ fallback: true, message: "API Key missing" });
      }

      if (!base64Data) {
        return res.status(400).json({ error: "Base64 image data is empty." });
      }

      const ai = new GoogleGenAI({ apiKey });

      const generatePromise = ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            parts: [
              {
                inlineData: {
                  mimeType: mimeType,
                  data: base64Data
                }
              },
              {
                text: `
Analyze this image for emergency or hostile situations.

Return a JSON object with EXACTLY this structure, no markdown formatting, just the raw JSON:
{
  "primaryCommand": "A short, direct command (e.g., EVACUATE IMMEDIATELY, SEEK COVER, PROCEED WITH CAUTION)",
  "threatLevel": "Low" | "Medium" | "High",
  "keyObservations": ["Observation 1", "Observation 2", "Observation 3"],
  "suggestedActions": ["Action 1", "Action 2", "Action 3"],
  "confidenceScore": 95,
  "riskMetrics": {
    "safePercentage": 60,
    "riskPercentage": 25,
    "criticalPercentage": 15
  },
  "sectorThreats": [
    { "zone": "SEC-A", "threat": 85 },
    { "zone": "SEC-B", "threat": 40 },
    { "zone": "SEC-C", "threat": 20 },
    { "zone": "SEC-D", "threat": 95 },
    { "zone": "SEC-E", "threat": 60 }
  ],
  "survivalProbability": 78.4,
  "timeCriticality": "T-MINUS 04:00"
}

Ensure the riskMetrics percentages sum to 100.
Provide realistic, context-aware values based on the image content.
Be concise and structured.
`
              }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              primaryCommand: { type: Type.STRING },
              threatLevel: { type: Type.STRING },
              keyObservations: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
              confidenceScore: { type: Type.NUMBER },
              riskMetrics: {
                type: Type.OBJECT,
                properties: {
                  safePercentage: { type: Type.NUMBER },
                  riskPercentage: { type: Type.NUMBER },
                  criticalPercentage: { type: Type.NUMBER }
                }
              },
              sectorThreats: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    zone: { type: Type.STRING },
                    threat: { type: Type.NUMBER }
                  }
                }
              },
              survivalProbability: { type: Type.NUMBER },
              timeCriticality: { type: Type.STRING }
            }
          }
        }
      });

      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Timeout")), 2000)
      );

      const response = await Promise.race([generatePromise, timeoutPromise]) as any;

      const text = response.text || '{}';
      const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsedResult = JSON.parse(cleanedText);
      
      res.json(parsedResult);
    } catch (error: any) {
      if (error?.message?.includes("API key not valid")) {
        console.warn("Invalid API Key. Using fallback data.");
      } else {
        console.error("Error analyzing image:", error);
      }
      res.status(200).json({ fallback: true, message: "AI response timeout or error. Using fallback." });
    }
  });

  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { prompt, history } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey === 'undefined' || apiKey === 'MY_GEMINI_API_KEY') {
        console.warn("API Key is missing or invalid! Using fallback data to prevent UI freeze.");
        return res.status(200).json({ fallback: true, message: "API Key missing" });
      }

      const ai = new GoogleGenAI({ apiKey });
      const contents = (history || []).map((m: any) => ({
        role: m.role === 'ai' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));
      contents.push({ role: 'user', parts: [{ text: prompt }] });

      const generatePromise = ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: contents,
        config: {
          systemInstruction: "You are Aegis AI, a tactical defense and analytics assistant. Provide concise, professional, military-grade responses. Focus on system security, threat analysis, and optimization. Use short sentences.",
        }
      });

      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Timeout")), 2000)
      );

      const response = await Promise.race([generatePromise, timeoutPromise]) as any;

      res.json({ text: response.text });
    } catch (error: any) {
      if (error?.message?.includes("API key not valid")) {
        console.warn("Invalid API Key. Using fallback data.");
      } else {
        console.error("Aegis AI Error:", error);
      }
      res.status(200).json({ fallback: true, message: "AI response timeout or error. Using fallback." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
