import { useState, useEffect, useCallback, useRef } from 'react';
import { PermissionsAndroid, Platform } from 'react-native';
import io, { Socket } from 'socket.io-client';
import LiveAudioStream from 'react-native-live-audio-stream';
import { Buffer } from 'buffer';
import { audioSet } from '../config/audioSet';

export const useAudioStream = (serverUrl: string): UseAudioStreamReturn => {
  const [isRecording, setIsRecording] = useState(false);
  const [partialText, setPartialText] = useState('');
  const [finalTranscription, setFinalTranscription] =
    useState<TranscriptionResult | null>(null);

  // Guardamos a conexão do socket para não recriar a cada renderização
  const socketRef = useRef<Socket | null>(null);

  // 1. Inicialização do Socket.io e da Biblioteca de Áudio
  useEffect(() => {
    // Conecta ao backend
    socketRef.current = io(serverUrl);

    // Configura o Microfone para o padrão rígido do Google (LINEAR16)
    LiveAudioStream.init(audioSet);

    // 2. Escuta os retornos do servidor (Google Cloud respondendo)
    socketRef.current.on('transcript_partial', (text: string) => {
      setPartialText(text); // O aluno está falando...
    });

    socketRef.current.on('transcript_final', (data: TranscriptionResult) => {
      setPartialText(''); // Limpa o parcial
      setFinalTranscription(data); // Salva o resultado final com a nota!
    });

    socketRef.current.on('stream_error', err => {
      console.error('Erro na transcrição:', err);
      stopStreaming(); // Aborta se o Google rejeitar
    });

    // Desliga tudo quando a tela for fechada
    return () => {
      if (socketRef.current) socketRef.current.disconnect();
      LiveAudioStream.stop();
    };
  }, [serverUrl]);

  // 3. Função para Iniciar
  const startStreaming = useCallback(
    async (language: string = 'ja-JP') => {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Permissão de Microfone',
            message:
              'O aplicativo precisa do microfone para avaliar sua pronúncia.',
            buttonNeutral: 'Mais tarde',
            buttonNegative: 'Cancelar',
            buttonPositive: 'OK',
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Permissão de microfone negada!');
          return; // Aborta a gravação
        }
      }

      setFinalTranscription(null);
      setPartialText('');
      setIsRecording(true);

      if (socketRef.current) {
        socketRef.current.emit('start_stream', { language });
      }

      // Liga o microfone e atrela o evento de dados ao socket
      LiveAudioStream.on('data', chunkBase64 => {
        if (socketRef.current) {
          socketRef.current.emit('audio_chunk', chunkBase64);
        }
      });

      LiveAudioStream.start();
    },
    [isRecording],
  );

  // 4. Função para Parar
  const stopStreaming = useCallback(() => {
    setIsRecording(false);
    LiveAudioStream.stop();
    // Limpa o listener para não enviar lixo se o usuário não estiver gravando
    LiveAudioStream.on('data', () => {});

    if (socketRef.current) {
      socketRef.current.emit('stop_stream');
    }
  }, []);

  // Limpa o estado depois que o chat já processou a mensagem
  const clearTranscription = useCallback(() => {
    setFinalTranscription(null);
  }, []);

  return {
    isRecording,
    partialText,
    finalTranscription,
    startStreaming,
    stopStreaming,
    clearTranscription,
  };
};
