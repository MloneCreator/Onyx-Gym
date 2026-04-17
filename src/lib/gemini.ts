import { GoogleGenAI } from "@google/genai";

export const generateWorkoutPlan = async (data: { weight: string; height: string; goal: string }) => {
  // Lazy initialization — only create the client when the function is called
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY não configurada. Use o endpoint /api/generate-workout.");
  }
  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Você é um instrutor de elite da Onyx Academy em Angola. 
    Gere um plano de treino semanal de alta performance para um aluno com os seguintes dados:
    - Peso: ${data.weight}kg
    - Altura: ${data.height}cm
    - Objetivo: ${data.goal}

    IMPORTANTE:
    1. O plano deve ser estruturado por dias da semana.
    2. NÃO use emojis, ícones ou caracteres especiais complexos.
    3. Use apenas texto puro e formatação Markdown padrão (negrito, listas).
    4. O foco deve ser em resultados rápidos e segurança.
    5. Use uma linguagem motivadora e profissional em Português.
    Retorne o plano formatado em Markdown limpo.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error generating workout plan:", error);
    throw error;
  }
};
