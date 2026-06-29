import speech from "@google-cloud/speech";

// Inicializa o cliente apontando para a sua chave de serviço baixada do Google Cloud
const client = new speech.SpeechClient({
  keyFilename: "./google-credentials.json",
});

export const startSpeechStream = (
  languageCode: string,
  callbacks: StreamCallbacks,
): NodeJS.ReadWriteStream => {
  const request = {
    config: {
      encoding: "LINEAR16" as const,
      sampleRateHertz: 16000,
      languageCode: languageCode,
      enableWordConfidence: true,
      enableAutomaticPunctuation: true,
    },
    interimResults: true,
    singleUtterance: false,
  };

  return client
    .streamingRecognize(request)
    .on("error", (err) => {
      callbacks.onError(err);
    })
    .on("data", (data) => {
      const result = data.results[0];
      if (!result || !result.alternatives[0]) return;

      const transcript = result.alternatives[0].transcript;

      if (result.isFinal) {
        callbacks.onTranscriptFinal({
          transcript,
          words: result.alternatives[0].words || [],
        });
      } else {
        callbacks.onTranscriptPartial(transcript);
      }
    })
    .on("close", () => console.log("🚪 Google Cloud encerrou a conexão!"))
    .on("end", () => console.log("🏁 Google Cloud finalizou o stream de voz."));
};
