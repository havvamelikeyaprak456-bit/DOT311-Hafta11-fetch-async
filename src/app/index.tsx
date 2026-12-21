import { Link, type Href } from 'expo-router';
import { ScrollView, Text, Pressable, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

type MenuItem = { href: Href; title: string; note: string };

const items: MenuItem[] = [
  { href: '/kategoriler', title: 'Soru Kategorileri', note: 'Bölüm 3 — yükleniyor / hata / veri kalıbı' },
  { href: '/kart-cek', title: 'Kart Çek', note: 'Uygulama 1 — useEffect ve olay içinde istek' },
  { href: '/yirmi-bir', title: '21 Oyunu', note: 'Uygulama 1 "Kendin dene" — kart puanlarını topla' },
  { href: '/canavar', title: 'Canavar Ansiklopedisi', note: 'Uygulama 2 — liste + arama + detay isteği' },
  { href: '/bilgi-yarismasi', title: 'Bilgi Yarışması', note: 'Uygulama 3 — veriyi dönüştürme, response_code' },
  { href: '/yuksek-alcak', title: 'Yüksek mi, Alçak mı?', note: 'Alıştırma — Deck of Cards tahmin oyunu' },
];

export default function Home() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.intro}>
        Uygulamalar internetten veri çeker; telefonun internete bağlı olmalı.
      </Text>
      {items.map((item) => (
        <Link key={item.title} href={item.href} asChild>
          <Pressable style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.note}>{item.note}</Text>
          </Pressable>
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 16, gap: 10 },
  intro: { color: Colors.mutedDark, fontSize: 15, marginBottom: 6 },
  card: { backgroundColor: Colors.white, padding: 16, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: Colors.blue },
  title: { fontSize: 18, fontWeight: 'bold', color: Colors.navy },
  note: { color: Colors.muted, marginTop: 4 },
});
