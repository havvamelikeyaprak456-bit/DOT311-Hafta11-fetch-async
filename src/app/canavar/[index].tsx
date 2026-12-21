import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Colors } from '@/constants/Colors';
import type { MonsterDetail } from '@/types/monster';

const API = 'https://www.dnd5eapi.co/api/2014/monsters';

// "Kendin dene": zorluğa göre renk — 5'ten küçük yeşil, 5–10 altın, 10'dan büyük kırmızı.
function challengeColor(rating: number) {
  if (rating < 5) return Colors.success;
  if (rating <= 10) return Colors.gold;
  return Colors.danger;
}

export default function MonsterDetailScreen() {
  const { index } = useLocalSearchParams<{ index: string }>();
  const [monster, setMonster] = useState<MonsterDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadMonster() {
      try {
        const response = await fetch(`${API}/${index}`);
        if (response.status === 404) throw new Error('Böyle bir canavar bulunamadı.');
        if (!response.ok) throw new Error(`Sunucu hatası: ${response.status}`);
        const data: MonsterDetail = await response.json();
        if (!ignore) setMonster(data);
      } catch (e) {
        if (!ignore) setError(e instanceof Error ? e.message : 'Bilinmeyen hata');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadMonster();

    return () => {
      ignore = true;
    };
  }, [index]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <Stack.Screen options={{ title: monster ? monster.name : 'Yükleniyor...' }} />

      {loading && <ActivityIndicator size="large" color={Colors.navy} />}
      {error && <Text style={styles.error}>{error}</Text>}

      {monster && (
        <View style={styles.card}>
          <Text style={styles.name}>{monster.name}</Text>
          <Text style={styles.meta}>
            {monster.size} {monster.type} · {monster.alignment}
          </Text>

          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{monster.hit_points}</Text>
              <Text style={styles.statLabel}>Can</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{monster.armor_class[0]?.value ?? '-'}</Text>
              <Text style={styles.statLabel}>Zırh</Text>
            </View>
            <View style={[styles.stat, { backgroundColor: challengeColor(monster.challenge_rating) }]}>
              <Text style={[styles.statValue, styles.statValueDark]}>{monster.challenge_rating}</Text>
              <Text style={[styles.statLabel, styles.statLabelDark]}>Zorluk</Text>
            </View>
          </View>

          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{monster.strength}</Text>
              <Text style={styles.statLabel}>Güç</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{monster.dexterity}</Text>
              <Text style={styles.statLabel}>Çeviklik</Text>
            </View>
          </View>

          <Text style={styles.info}>Deneyim puanı: {monster.xp} XP</Text>
          <Text style={styles.info}>Yürüme hızı: {monster.speed.walk ?? 'yok'}</Text>
          {monster.speed.fly && <Text style={styles.info}>Uçma hızı: {monster.speed.fly}</Text>}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  container: { flexGrow: 1, padding: 16, justifyContent: 'center' },
  error: { color: Colors.danger, textAlign: 'center', fontSize: 16 },
  card: { backgroundColor: Colors.white, borderRadius: 12, padding: 24 },
  name: { fontSize: 28, fontWeight: 'bold' },
  meta: { color: Colors.muted, marginTop: 4, marginBottom: 20 },
  stats: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  stat: { flex: 1, alignItems: 'center', backgroundColor: Colors.navy, borderRadius: 10, padding: 12, marginHorizontal: 4 },
  statValue: { color: Colors.gold, fontSize: 24, fontWeight: 'bold' },
  statLabel: { color: Colors.white, marginTop: 4 },
  statValueDark: { color: Colors.navy },
  statLabelDark: { color: Colors.navy },
  info: { fontSize: 16, marginBottom: 6, marginTop: 4 },
});
