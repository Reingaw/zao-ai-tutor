import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type Props = NativeStackScreenProps<RootStackParamList, 'Report'>;

export const ReportScreen = ({ route }: Props) => {
  // Recebemos os dados perfeitamente estruturados do Gemini
  const { reportData } = route.params;

  if (!reportData) {
    return <Text style={styles.title}>Nenhum dado encontrado.</Text>;
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Relatório de Desempenho 📝</Text>

      {reportData.errors.map((err, index) => (
        <View key={index} style={styles.errorCard}>
          <Text style={styles.errorType}>{err.type.toUpperCase()}</Text>
          <Text style={styles.mistake}>❌ Você disse: {err.mistake}</Text>
          <Text style={styles.correction}>✅ Correto: {err.correction}</Text>
        </View>
      ))}

      <Text style={styles.title}>Dicas Gerais</Text>
      {reportData.generalTips.map((tip, index) => (
        <Text key={index} style={styles.tip}>
          • {tip}
        </Text>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', padding: 20 },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 15,
    color: '#333',
  },
  errorCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ffcdd2',
  },
  errorType: { fontWeight: 'bold', color: '#d32f2f', marginBottom: 5 },
  mistake: { color: '#555', textDecorationLine: 'line-through' },
  correction: { color: '#2e7d32', fontWeight: 'bold', marginTop: 5 },
  tip: { fontSize: 16, color: '#555', marginVertical: 2 },
});
