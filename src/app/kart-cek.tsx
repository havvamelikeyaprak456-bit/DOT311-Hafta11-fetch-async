import { useEffect, useState } from 'react';
import { View, Text, Image, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';
import { DECK_API as API, cardName as nameOf, type Card, type DeckResponse, type DrawResponse } from '@/types/cards';

export default function DrawCard() {
  const [deckId, setDeckId] = useState<string | null>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Ekran açılınca deste oluşturmak bir yan etkidir → useEffect.
  useEffect(() => {
    let ignore = false;

    async function createDeck() {
      try {
        const response = await fetch(`${API}/new/shuffle/?deck_count=1`);
        if (!response.ok) throw new Error(`Sunucu hatası: ${response.status}`);
        const data: DeckResponse = await response.json();
        if (!ignore) {
          setDeckId(data.deck_id);
          setRemaining(data.remaining);
        }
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

  // Kart çekmek kullanıcının eylemine cevap → olay fonksiyonunun içinde.
  const drawCard = async () => {
    if (!deckId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API}/${deckId}/draw/?count=1`);
      if (!response.ok) throw new Error(`Sunucu hatası: ${response.status}`);
      const data: DrawResponse = await response.json();
      setCard(data.cards[0]);
      setRemaining(data.remaining);
    } catch {
      setError('Kart çekilemedi. Tekrar dene.');
    } finally {
      setLoading(false);
    }
  };

  const shuffleDeck = async () => {
    if (!deckId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API}/${deckId}/shuffle/`);
      if (!response.ok) throw new Error(`Sunucu hatası: ${response.status}`);
      const data: DeckResponse = await response.json();
      setCard(null);
      setRemaining(data.remaining);
    } catch {
      setError('Deste karıştırılamadı. Tekrar dene.');
    } finally {
      setLoading(false);
    }
  };

  const label = card ? nameOf(card) : 'Henüz kart çekmedin';

  return (
    <View style={styles.container}>
      <Text style={styles.remaining}>Destede kalan: {remaining}</Text>

      <View style={styles.table}>
        {card ? (
          <Image source={{ uri: card.image }} style={styles.cardImage} />
        ) : (
          <View style={styles.cardBack} />
        )}
        <Text style={styles.cardName}>{label}</Text>
      </View>

      {loading && <ActivityIndicator color={Colors.gold} />}
      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable
        style={[styles.button, (loading || !deckId || remaining === 0) && styles.disabled]}
        onPress={drawCard}
        disabled={loading || !deckId || remaining === 0}
      >
        <Text style={styles.buttonText}>{remaining === 0 && deckId ? 'Deste bitti' : 'Kart Çek'}</Text>
      </Pressable>

      <Pressable
        style={[styles.button, styles.secondary, (loading || !deckId) && styles.disabled]}
        onPress={shuffleDeck}
        disabled={loading || !deckId}
      >
        <Text style={styles.buttonText}>Desteyi Karıştır</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.navy, justifyContent: 'center', padding: 32 },
  remaining: { color: Colors.white, fontSize: 18, textAlign: 'center' },
  table: { alignItems: 'center', marginVertical: 24 },
  cardImage: { width: 160, height: 222 }, // uzak görsel mutlaka boyut ister
  cardBack: { width: 160, height: 222, borderRadius: 10, backgroundColor: Colors.navyLight, borderWidth: 2, borderColor: Colors.gold },
  cardName: { color: Colors.gold, fontSize: 22, fontWeight: 'bold', marginTop: 12 },
  error: { color: Colors.danger, textAlign: 'center', marginVertical: 8 },
  button: { backgroundColor: Colors.gold, padding: 16, borderRadius: 12, marginTop: 12 },
  secondary: { backgroundColor: Colors.navyLight },
  disabled: { opacity: 0.4 },
  buttonText: { color: Colors.white, fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
});
