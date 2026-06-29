import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  PermissionsAndroid,
  TouchableOpacity,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Slider from '@react-native-community/slider';
import { USA, Japan } from '../assets/Flags';

type HomeScreenNavigationProp = NativeStackNavigationProp<
  RootStackParamList,
  'Home'
>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

export const HomeScreen = ({ navigation }: Props) => {
  const [pitchRate, setTtsPitchRate] = useState<number>(0.5);

  useEffect(() => {
    const requestAudioPermission = async () => {
      if (Platform.OS !== 'android') return true;

      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      );

      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        console.warn('Permissão de microfone negada pelo usuário');
        return;
      }
    };

    requestAudioPermission();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>O que vamos aprender hoje?</Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.flagButton}
          onPress={() =>
            navigation.navigate('Chat', { language: 'en-US', pitchRate })
          }
        >
          <USA />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.flagButton}
          onPress={() =>
            navigation.navigate('Chat', { language: 'ja-JP', pitchRate })
          }
        >
          <Japan />
        </TouchableOpacity>
      </View>

      <View style={styles.sliderContainer}>
        <Text style={styles.label}>Velocidade da Voz: {pitchRate}</Text>
        <Slider
          style={{ width: 200, height: 40 }}
          minimumValue={0.5}
          maximumValue={1}
          step={0.25}
          value={pitchRate}
          onValueChange={val => setTtsPitchRate(val)}
          minimumTrackTintColor="#1EB1FC"
          maximumTrackTintColor="#d3d3d3"
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 30 },
  buttonContainer: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginVertical: 10,
    width: '80%',
  },
  sliderContainer: {
    marginTop: 40,
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    elevation: 2,
  },
  label: { fontSize: 16, fontWeight: 'bold', marginBottom: 10, color: '#555' },
  flagButton: { padding: 1, backgroundColor: '#CCC' },
});
