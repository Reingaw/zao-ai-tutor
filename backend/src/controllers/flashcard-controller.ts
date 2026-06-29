import type { Request, Response } from "express";
import {
  getFlashcards,
  getSingleFlashcard,
} from "../services/gemini.service.js";

export const flashCardGenerator = async (req: Request, res: Response) => {
  try {
    const { sentences } = req.body;

    if (!sentences || !Array.isArray(sentences)) {
      return res
        .status(400)
        .json({ error: "Forneça um array de frases." + sentences });
    }

    const responseText = await getFlashcards(sentences);

    // Limpeza de possíveis blocos de código markdown que a LLM possa adicionar
    const cleanJson = responseText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const cards = JSON.parse(cleanJson);
    res.json({ cards });
  } catch (error) {
    console.error("Erro ao gerar cards:", error);
    res.status(500).json({ error: "Erro interno ao processar as frases." });
  }
};

export const singleFlashCardGenerator = async (req: Request, res: Response) => {
  try {
    const { sentence } = req.body;

    const responseText = await getSingleFlashcard(sentence);

    // Limpeza de possíveis blocos de código markdown que a LLM possa adicionar
    const cleanJson = responseText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const card = JSON.parse(cleanJson);
    res.json({ card });
  } catch (error) {
    console.error("Erro ao gerar card:", error);
    res
      .status(500)
      .json({ error: "Erro interno ao processar a frase/palavra." });
  }
};
