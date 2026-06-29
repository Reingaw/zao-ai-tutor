import express from "express";
import { chat } from "../controllers/chat-controller.js";
import { appGuard } from "../middlewares/appGuard.js";
import {
  flashCardGenerator,
  singleFlashCardGenerator,
} from "../controllers/flashcard-controller.js";

const router = express.Router();

router.post("/chat", appGuard, chat);

router.post("/flashcards/generate", appGuard, flashCardGenerator);

router.post("/flashcards/generate-single", appGuard, singleFlashCardGenerator);

export default router;
