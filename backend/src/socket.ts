import { Server } from "socket.io";
import { Server as httpServer } from "http";
import { startSpeechStream } from "./services/speech.service.js";

export const initializeSocket = (server: httpServer) => {
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("Novo cliente conectado:", socket.id);

    let googleStream: any = null;

    socket.on("start_stream", (data) => {
      console.log("🎤 Iniciando gravação contínua...");
      const { language } = data;

      googleStream = startSpeechStream(language, {
        onTranscriptPartial: (text) => {
          socket.emit("transcript_partial", text);
        },
        onTranscriptFinal: (result) => {
          socket.emit("transcript_final", result);
        },
        onError: () => {
          socket.emit("stream_error", "Falha no reconhecimento de voz");
        },
      });
    });

    socket.on("audio_chunk", (chunk) => {
      if (googleStream) {
        const audioBuffer = Buffer.from(chunk, "base64");
        googleStream.write(audioBuffer);
      }
    });

    socket.on("stop_stream", () => {
      console.log("🛑 Botão solto, fechando conexão com o Google...");
      if (googleStream) {
        googleStream.end();
        googleStream = null;
      }
    });

    socket.on("disconnect", () => {
      if (googleStream) {
        googleStream.end();
      }
    });
  });
};
