interface TutorResponse {
  reply: string;
  isReport: boolean;
  reportData: {
    errors: Array<{
      type: string;
      mistake: string;
      correction: string;
    }>;
    generalTips: string[];
  } | null;
}

interface ChatMessage {
  role: 'user' | 'model';
  parts: [{ text: string }];
}

type RootStackParamList = {
  Home: undefined; // A tela inicial não precisa de parâmetros
  Chat: { language: 'en-US' | 'ja-JP'; pitchRate: number }; // A tela de chat precisa saber o idioma eo ajuste de velocidade do TTS
  Report: { reportData: TutorResponse['reportData'] }; // A tela de relatório receberá os dados
};

interface TranscriptionResult {
  transcript: string;
  words: { word: string; confidence: number }[];
}

interface UseAudioStreamReturn {
  isRecording: boolean;
  partialText: string;
  finalTranscription: TranscriptionResult | null;
  startStreaming: (language?: string) => void;
  stopStreaming: () => void;
  clearTranscription: () => void;
}
