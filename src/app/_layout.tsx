import { Stack } from 'expo-router';
import { Colors } from '@/constants/Colors';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.navy },
        headerTintColor: Colors.gold,
      }}
    >
      <Stack.Screen name="index" options={{ title: '11. Hafta — fetch ve async/await' }} />
      <Stack.Screen name="kategoriler" options={{ title: 'Soru Kategorileri' }} />
      <Stack.Screen name="kart-cek" options={{ title: 'Uygulama 1 — Kart Çek' }} />
      <Stack.Screen name="yirmi-bir" options={{ title: 'Kendin Dene — 21 Oyunu' }} />
      <Stack.Screen name="canavar/index" options={{ title: 'Canavar Ansiklopedisi' }} />
      <Stack.Screen name="bilgi-yarismasi" options={{ title: 'Uygulama 3 — Bilgi Yarışması' }} />
      <Stack.Screen name="yuksek-alcak" options={{ title: 'Alıştırma — Yüksek mi, Alçak mı?' }} />
    </Stack>
  );
}
