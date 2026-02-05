import { callLLM } from "../services/llm.js";
import fs from "fs";

const promptTemplate = fs.readFileSync(
  "src/prompts/preRefinement.txt",
  "utf-8"
);

export default async function preRefinementAgent(req, res) {
  try {
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({
        error: "Body inválido",
        detail:
          "Envía JSON con Content-Type: application/json. Ejemplo: {\"title\":\"...\",\"description\":\"...\"}"
      });
    }

    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        error: "Faltan campos requeridos",
        detail: "Se requieren 'title' y 'description' en el body"
      });
    }

    const prompt = promptTemplate.replace(
      "{{INPUT}}",
      `Título: ${title}\nDescripción: ${description}`
    );

    let llmResponse = await callLLM(prompt);
    if (typeof llmResponse !== "string") {
      llmResponse = JSON.stringify(llmResponse);
    }
    
    // Limpiar bloques de código Markdown si existen (ej. ```json ... ```)
    llmResponse = llmResponse.replace(/```json\s*|\s*```/g, "").trim();

    // Intento de extracción de JSON si hay texto adicional
    const jsonMatch = llmResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      llmResponse = jsonMatch[0];
    }

    // Eliminar comentarios tipo JS (// comentario o /* comentario */) que invalidan JSON
    llmResponse = llmResponse
      .replace(/\/\*[\s\S]*?\*\//g, "") // Bloque
      .replace(/\/\/.*$/gm, ""); // Línea
 
    let parsed;
    try {
      parsed = JSON.parse(llmResponse);
    } catch (e) {
      return res.status(502).json({
        error: "Respuesta LLM no es JSON válido",
        detail: llmResponse
      });
    }

    res.json(parsed);
  } catch (error) {
    res.status(400).json({
      error: "Error ejecutando agente de pre-refinamiento",
      detail: error.message
    });
  }
}
