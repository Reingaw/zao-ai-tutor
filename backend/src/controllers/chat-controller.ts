import type { Request, Response } from "express";
import { chatWithTutor } from "../services/gemini.service.js";

export const chat = async (req: Request, res: Response) => {
  try {
    const { language, history, transcript } = req.body;

    const reply = await chatWithTutor(
      JSON.parse(history),
      transcript,
      language,
    );

    return res.json({ ...reply });
  } catch (error) {
    res.status(500).json({ error: "Falha ao processar os dados!" });
  }
};
