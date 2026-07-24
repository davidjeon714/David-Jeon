import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini AI Client Initialization
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || "",
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // AI Insight API
  app.post("/api/ai-insight", async (req, res) => {
    try {
      const { summary } = req.body;
      
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({ error: "Gemini API Key is not configured." });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `당신은 해외 사업 기술지원 전문가입니다. 다음은 해외 기술질의(RFI) 현황 데이터 요약입니다. 이 데이터를 바탕으로 현재 상황에 대한 핵심 분석 인사이트 3가지를 한국어로 작성해 주세요. 전문적이고 직관적인 말투를 사용하세요.

현황 요약:
${summary}`,
      });

      res.json({ insight: response.text });
    } catch (error: any) {
      console.error("AI Insight Error:", error);
      res.status(500).json({ error: "AI 인사이트를 생성하는 중 오류가 발생했습니다." });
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
