import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import Tts from 'react-native-tts';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { sendMessageToTutor } from '../services/api';
import { Bouncingtext } from '../components/BouncingText';
import { introduction, finishChat } from '../utils/texts';
import { useAudioStream } from '../hooks/useAudioStream';
import { Microphone } from '../assets/Icons';

import { URL } from '../config/baseURL';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

export const ChatScreen = ({ route, navigation }: Props) => {
  const {
    isRecording,
    partialText,
    finalTranscription,
    startStreaming,
    stopStreaming,
    clearTranscription,
  } = useAudioStream(URL.PHONE);

  const { language, pitchRate } = route.params;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isTimeUp, setIsTimeUp] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    Tts.setDefaultLanguage(language);
    Tts.setDefaultRate(0.5);
    Tts.setDefaultPitch(pitchRate);

    const initiateConversation = async () => {
      setIsThinking(true);
      try {
        setMessages([
          { role: 'model', parts: [{ text: introduction[language] }] },
        ]);

        Tts.speak(introduction[language]);
      } catch (error) {
        console.error('Erro ao iniciar a aula', error);
      } finally {
        setIsThinking(false);
      }
    };

    initiateConversation();

    const classTimer = setTimeout(() => {
      setIsTimeUp(true);
    }, 420000);

    return () => clearTimeout(classTimer);
  }, []);

  useEffect(() => {
    if (finalTranscription) {
      handleTutorResponse(finalTranscription);
    }
  }, [finalTranscription]);

  useEffect(() => {
    Tts.setDefaultLanguage(language);
    Tts.setDefaultRate(0.5);
    Tts.setDefaultPitch(pitchRate);
  }, [language, pitchRate]);

  useEffect(() => {
    // 1. Intercepta a ação exata de "voltar" ou fechar a tela ANTES dela sumir
    const unsubscribe = navigation.addListener('beforeRemove', () => {
      Tts.stop();
    });

    // 2. A "Garantia de Morte": Força a parada caso o React destrua o componente
    return () => {
      Tts.stop();
      unsubscribe();
    };
  }, [navigation]);

  const handleTutorResponse = async (data: TranscriptionResult) => {
    setIsThinking(true);

    // Mostra o texto do aluno na tela enquanto o tutor pensa
    setMessages(prev => [
      ...prev,
      { role: 'user', parts: [{ text: data.transcript }] },
    ]);

    try {
      const cleanedMessages = [...messages];
      cleanedMessages.shift();

      if (isTimeUp) {
        data.transcript += `\n${finishChat}`;
      }

      const { reply } = await sendMessageToTutor(
        data,
        cleanedMessages,
        language,
      );

      setMessages(prev => [
        ...prev,
        { role: 'model', parts: [{ text: reply }] },
      ]);
      Tts.speak(reply);
    } catch (err) {
      console.error(err);
    } finally {
      setIsThinking(false);
      clearTranscription();
    }
  };

  // Renderização padrão do Chat
  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.chatArea}
        ref={scrollViewRef}
        onContentSizeChange={() =>
          scrollViewRef.current?.scrollToEnd({ animated: true })
        }
      >
        {messages.map((msg, idx) => (
          <TouchableOpacity
            key={idx}
            style={msg.role === 'user' ? styles.userMsg : styles.tutorMsg}
            activeOpacity={msg.role === 'user' ? 1 : 0.7} // Animação de clique só no tutor
            disabled={msg.role === 'user'} // Desativa o clique nas mensagens do usuário
            onPress={() => {
              if (msg.role === 'model') {
                Tts.stop(); // Para o áudio atual se estiver tocando outro
                Tts.speak(msg.parts[0].text); // Fala a mensagem clicada
              }
            }}
          >
            <Text style={styles.msgText}>{msg.parts[0].text}</Text>
          </TouchableOpacity>
        ))}

        {isRecording && (
          <View style={styles.userMsg}>
            <Text style={styles.ghostText}>
              {partialText.trim().length > 0 ? (
                <Bouncingtext text={partialText} />
              ) : (
                <Bouncingtext text="..." />
              )}
            </Text>
          </View>
        )}

        {isThinking && (
          <View style={styles.tutorMsg}>
            <Text style={styles.msgText}>
              <Bouncingtext text="..." />
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.inputArea}>
        <TouchableOpacity
          disabled={isThinking || (isTimeUp && !isRecording)}
          style={[
            styles.circleButton,
            isRecording ? styles.recordingBtn : styles.micBtn,
          ]}
          onPressIn={() => startStreaming(language)}
          onPressOut={stopStreaming}
        >
          <Microphone />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E5DDD5' },
  chatArea: { flex: 1, paddingHorizontal: 15, paddingTop: 15 },
  userMsg: {
    alignSelf: 'flex-end',
    backgroundColor: '#DCF8C6',
    padding: 12,
    borderRadius: 18,
    borderBottomRightRadius: 4,
    marginBottom: 10,
    maxWidth: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  tutorMsg: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    marginBottom: 10,
    maxWidth: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  msgText: { fontSize: 16, color: '#303030', lineHeight: 22 },
  ghostText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#8E8E93',
    opacity: 0.7,
    lineHeight: 22,
  },
  inputArea: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingInline: 30,
    paddingBottom: 20,
    backgroundColor: 'transparent',
  },
  circleButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  micBtn: { backgroundColor: '#007AFF' },
  recordingBtn: { backgroundColor: '#FF3B30' },
});
