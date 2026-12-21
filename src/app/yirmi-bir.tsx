import { useEffect, useState } from 'react';
import { View, Text, Image, Pressable, ActivityIndicator, ScrollView, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';
import { DECK_API as API, type Card, type DeckResponse, type DrawResponse } from '@/types/cards';

const LIMIT = 21;

// As = 1, Vale/Kız/Papaz = 10, diğerleri sayı değeri.
function cardPoints(card: Card) {
  if (card.value === 'ACE') return 1;
  if (['JACK', 'QUEEN', 'KING'].includes(card.value)) return 10;
  return Number(card.value);
}

export default function TwentyOne() {
  const [deckId, setDeckId] = useState<string | null>(null);
  const [hand, setHand] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function createDeck() {
      try {
        const response = await fetch(`${API}/new/shuffle/?deck_count=1`);
        if (!response.ok) throw new Error(`Sunucu hatası: ${response.status}`);
        const data: DeckResponse = await response.json();
        if (!ignore) setDeckId(data.deck_id);
      } catch {
        if (!ignore) setError('Deste oluşturulamadı. İnternet bağlantını kontrol et.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    createDeck();

    return () => {
      ignore = true;
    };
  }, []);

  // Toplam state değil; eldeki kartlardan her çizimde hesaplanır.
  const total = hand.reduce((sum, card) => sum + cardPoints(card), 0);
  const lost = total > LIMIT;
  const won = total === LIMIT;

  const drawCard = async () => {
    if (!deckId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API}/${deckId}/draw/?count=1`);
      if (!response.ok) throw new Error(`Sunucu hatası: ${response.status}`);
      const data: DrawResponse = await response.json();
      setHand([...hand, data.cards[0]]);
    } catch {
      setError('Kart çekilemedi. Tekrar dene.');
    } finally {
      setLoading(false);
    }
  };

  // Yeni el: çekilen kartlar desteye geri döner ve karıştırılır.
  const newHand = async () => {
    if (!deckId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API}/${deckId}/shuffle/`);
      if (!response.ok) throw new Error(`Sunucu hatası: ${response.status}`);
      setHand([]);
    } catch {
      setError('Deste karıştırılamadı. Tekrar dene.');
    } finally {
      setLoading(false);
    }
  };

  const drawDisabled = loading || !deckId || lost || won;

  return (
    <View style={styles.container}>
      <Text style={styles.total}>Toplam: {total}</Text>
      <Text style={[styles.status, lost && styles.lost, won && styles.won]}>
        {lost ? 'Kaybettin!' : won ? 'Tam 21, kazandın!' : 'Kart çekmeye devam et ya da dur.'}
      </Text>

      <ScrollView horizontal contentContainerStyle={styles.hand}>
        {hand.length === 0 && <View style={styles.cardBack} />}
        {hand.map((card) => (
          <Image key={card.code} source={{ uri: card.image }} style={styles.cardImage} />
        ))}
      </ScrollView>

      {loading && <ActivityIndicator color={Colors.gold} />}
      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable style={[styles.button, drawDisabled && styles.disabled]} onPress={drawCard} disabled={drawDisabled}>
        <Text style={styles.buttonText}>Kart Çek</Text>
      </Pressable>
      <Pressable
        style={[styles.button, styles.secondary, (loading || !deckId) && styles.disabled]}
        onPress={newHand}
        disabled={loading || !deckId}
      >
        <Text style={styles.buttonText}>Yeni El</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.navy, justifyContent: 'center', padding: 24 },
  total: { color: Colors.gold, fontSize: 48, fontWeight: 'bold', textAlign: 'center' },
  status: { color: Colors.white, fontSize: 18, textAlign: 'center', marginBottom: 16 },
  lost: { color: Colors.danger, fontWeight: 'bold' },
  won: { color: Colors.success, fontWeight: 'bold' },
  hand: { gap: 8, paddingVertical: 16, minWidth: '100%', justifyContent: 'center' },
  cardImage: { width: 100, height: 139 },
  cardBack: { width: 100, height: 139, borderRadius: 8, backgroundColor: Colors.navyLight, borderWidth: 2, borderColor: Colors.gold },
  error: { color: Colors.danger, textAlign: 'center', marginVertical: 8 },
  button: { backgroundColor: Colors.gold, padding: 16, borderRadius: 12, marginTop: 12 },
  secondary: { backgroundColor: Colors.navyLight },
  disabled: { opacity: 0.4 },
  buttonText: { color: Colors.white, fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
});
