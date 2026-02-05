import { callLLM } from "../services/llm.js";
import fs from "fs";

const promptTemplate = fs.readFileSync(
  "src/prompts/businessToTech.txt",
  "utf-8"
);

export default async function businessToTechAgent(req, res) {
  try {
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({
        error: "Body inválido",
        detail:
          "Envía JSON con Content-Type: application/json. Ejemplo: {\"refinedRequirement\":\"...\"}"
      });
    }

    const { refinedRequirement } = req.body;

    if (!refinedRequirement) {
      return res.status(400).json({
        error: "Falta campo requerido",
        detail: "Se requiere 'refinedRequirement' en el body"
      });
    }

    const prompt = promptTemplate.replace(
      "{{INPUT}}",
      refinedRequirement
    );

    let llmResponse = await callLLM(prompt);
    
    if (typeof llmResponse === 'string') {
       llmResponse = llmResponse.replace(/```json\s*|\s*```/g, "").trim();
    }

    const parsed = JSON.parse(llmResponse);

    res.json(parsed);
  } catch (error) {
    res.status(400).json({
      error: "Error ejecutando agente negocio → técnico",
      detail: error.message
    });
  }
}
