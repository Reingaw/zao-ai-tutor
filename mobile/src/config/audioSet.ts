export const audioSet = {
  sampleRate: 16000,
  channels: 1,
  bitsPerSample: 16,
  audioSource: 6, // VOICE_RECOGNITION no Android
  bufferSize: 4096, // Pedaços pequenos para baixa latência
  wavFile: 'temp.wav',
};
