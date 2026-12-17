import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
export default function Home() {
  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <View style={styles.content}>
        <Text style={styles.eyebrow}>MUSIC COLLECTION</Text>
        <Text style={styles.title}>Bộ sưu tập âm nhạc của bạn</Text>
        <Text style={styles.description}>
          Khám phá album, merchandise và những câu chuyện âm nhạc yêu thích.
        </Text>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f6fa' },
  content: { padding: 28, marginTop: 80 },
  eyebrow: { color: '#5266b7', fontWeight: '700', letterSpacing: 2 },
  title: { fontSize: 34, fontWeight: '700', color: '#17213a', marginTop: 18 },
  description: { color: '#5f6b80', fontSize: 16, lineHeight: 25, marginTop: 16 },
});
