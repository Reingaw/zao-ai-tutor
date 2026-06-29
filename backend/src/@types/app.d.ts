interface TranscriptionResult {
  transcript: string;
  words: { word: string; confidence: number }[];
}

interface StreamCallbacks {
  onTranscriptPartial: (text: string) => void;
  onTranscriptFinal: (data: TranscriptionResult) => void;
  onError: (error: any) => void;
}
