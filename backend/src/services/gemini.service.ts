import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  englishInstructions,
  japaneseInstructions,
  flashcardInstructions,
  singleFlashcardInstructions,
} from "../config/instructions.js";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// A função agora recebe as systemInstructions como parâmetro
export const chatWithTutor = async (
  history: any[],
  newMessage: TranscriptionResult,
  language: string,
) => {
  let systemInstructions;
  switch (language) {
    case "en-US":
      systemInstructions = englishInstructions;
      break;
    case "ja-JP":
      systemInstructions = japaneseInstructions;
      break;
    default:
      throw new Error(`Unsupported language: ${language}`);
  }

  const confidenceLimit = 0.75;

  const weakWords = newMessage.words
    .filter((w) => w.confidence < confidenceLimit)
    .map((w) => w.word);

  const studentText = newMessage.transcript;

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: `${systemInstructions} \n [PALAVRAS_COM_PRONUNCIA_FRACA]: ${weakWords.join(", ")}`,
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const chat = model.startChat({ history: history });
  const result = await chat.sendMessage(studentText);

  return JSON.parse(await result.response.text());
};

export const getFlashcards = async (sentences: string[]) => {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const result = await model.generateContent(
    `${flashcardInstructions} \n ${sentences.join("\n")}`,
  );

  return result.response.text();
};

export const getSingleFlashcard = async (sentence: string) => {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: {
      responseMimeType: "application/json",
    },
  });

  const result = await model.generateContent(
    `${singleFlashcardInstructions} \n ${sentence}`,
  );

  return result.response.text();
};
