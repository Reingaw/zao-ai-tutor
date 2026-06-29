import axios from 'axios';

import { URL } from '../config/baseURL';

const api = axios.create({
  baseURL: URL.PHONE,
});

export const sendMessageToTutor = async (
  transcript: TranscriptionResult,
  history: ChatMessage[],
  language: 'en-US' | 'ja-JP',
) => {
  const payload = {
    history: JSON.stringify(history),
    language: language,
    transcript: transcript,
  };
  try {
    const response = await api.post('/chat', payload, {
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': 'ZAO_TUTOR_MOBILE_SECRET_2026',
      },
    });

    return response.data;
  } catch (error: any) {
    // 2. O console.log definitivo para debugar:
    console.log('--- ERRO NO AXIOS ---');
    console.log('Mensagem:', error.message);
    if (error.response) {
      console.log('Status do Backend:', error.response.status);
      console.log('Resposta do Backend:', error.response.data);
    }
    console.log('---------------------');
    throw error;
  }
};
