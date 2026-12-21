import { useEffect, useState } from 'react';
import { View, Text, Image, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';
import { DECK_API as API, cardName, type Card, type DeckResponse, type DrawResponse } from '@/types/cards';

type Guess = 'high' | 'low';

// Değerler: As = 1, Vale = 11, Kız = 12, Papaz = 13, diğerleri sayı değeri.
const faceValues: Record<string, number> = { ACE: 1, JACK: 11, QUEEN: 12, KING: 13 };
function cardValue(card: Card) {
  return faceValues[card.value] ?? Number(card.value);
}

// Desteden tek kart çeker. Hem ekran açılışında hem butonlarda kullanılır.
async function drawOne(deckId: string): Promise<Card> {
  const response = await fetch(`${API}/${deckId}/draw/?count=1`);
  if (!response.ok) throw new Error(`Sunucu hatası: ${response.status}`);
  const data: DrawResponse = await response.json();
  if (!data.success || data.cards.length === 0) throw new Error('Destede kart kalmadı.');
  return data.cards[0];
}

export default function HighLow() {
  const [deckId, setDeckId] = useState<string | null>(null);
  const [card, setCard] = useState<Card | null>(null);
  const [streak, setStreak] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 1) Ekran açılınca yeni deste oluştur ve ilk kartı çek.
  useEffect(() => {
    let ignore = false;

    async function startGame() {
      try {
        const response = await fetch(`${API}/new/shuffle/?deck_count=1`);
        if (!response.ok) throw new Error(`Sunucu hatası: ${response.status}`);
        const data: DeckResponse = await response.json();
        const first = await drawOne(data.deck_id);
        if (!ignore) {
          setDeckId(data.deck_id);
          setCard(first);
        }
      } catch {
        if (!ignore) setError('Oyun başlatılamadı. İnternet bağlantını kontrol et.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    startGame();

    return () => {
      ignore = true;
    };
  }, []);

  // 2-3) Tahmin: yeni kart çekilir, önceki kartla karşılaştırılır.
  const guess = async (choice: Guess) => {
    if (!deckId || !card) return;
    setLoading(true);
    setError(null);
    try {
      const next = await drawOne(deckId);
      const before = cardValue(card);
      const after = cardValue(next);
      setCard(next);

      if (after === before) {
        setMessage('Berabere! Seri korunuyor.');
      } else if ((choice === 'high' && after > before) || (choice === 'low' && after < before)) {
        setStreak(streak + 1);
        setMessage('Doğru tahmin!');
      } else {
        setGameOver(true);
        setMessage('Yanlış tahmin.');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Kart çekilemedi. Tekrar dene.');
    } finally {
      setLoading(false);
    }
  };

  // Yeni oyun: aynı deste karıştırılır ve ilk kart çekilir.
  const newGame = async () => {
    if (!deckId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API}/${deckId}/shuffle/`);
      if (!response.ok) throw new Error(`Sunucu hatası: ${response.status}`);
      setCard(await drawOne(deckId));
      setStreak(0);
      setGameOver(false);
      setMessage('');
    } catch {
      setError('Yeni oyun başlatılamadı. Tekrar dene.');
    } finally {
      setLoading(false);
    }
  };

  // 4) İstek sürerken butonlar kapalı.
  const buttonsDisabled = loading || !deckId || !card || gameOver;

  return (
    <View style={styles.container}>
      <Text style={styles.streak}>Seri: {streak}</Text>

      <View style={styles.table}>
        {card ? (
          <Image source={{ uri: card.image }} style={styles.cardImage} />
        ) : (
          <View style={styles.cardBack} />
        )}
        <Text style={styles.cardName}>{card ? `${cardName(card)} (${cardValue(card)})` : '—'}</Text>
      </View>

      {loading && <ActivityIndicator color={Colors.gold} />}
      {error && <Text style={styles.error}>{error}</Text>}
      {message !== '' && <Text style={[styles.message, gameOver && styles.over]}>{message}</Text>}

      {gameOver ? (
        <>
          <Text style={styles.title}>Oyun bitti! Serin: {streak}</Text>
          <Pressable style={[styles.button, loading && styles.disabled]} onPress={newGame} disabled={loading}>
            <Text style={styles.buttonText}>Yeni Oyun</Text>
          </Pressable>
        </>
      ) : (
        <View style={styles.row}>
          <Pressable
            style={[styles.button, styles.half, buttonsDisabled && styles.disabled]}
            onPress={() => guess('high')}
            disabled={buttonsDisabled}
          >
            <Text style={styles.buttonText}>Yüksek ▲</Text>
          </Pressable>
          <Pressable
            style={[styles.button, styles.half, styles.secondary, buttonsDisabled && styles.disabled]}
            onPress={() => guess('low')}
            disabled={buttonsDisabled}
          >
            <Text style={styles.buttonText}>Alçak ▼</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.navy, justifyContent: 'center', padding: 24 },
  streak: { color: Colors.gold, fontSize: 32, fontWeight: 'bold', textAlign: 'center' },
  table: { alignItems: 'center', marginVertical: 20 },
  cardImage: { width: 160, height: 222 },
  cardBack: { width: 160, height: 222, borderRadius: 10, backgroundColor: Colors.navyLight, borderWidth: 2, borderColor: Colors.gold },
  cardName: { color: Colors.white, fontSize: 20, fontWeight: 'bold', marginTop: 12 },
  error: { color: Colors.danger, textAlign: 'center', marginVertical: 8 },
  message: { color: Colors.success, textAlign: 'center', fontSize: 18, marginVertical: 8 },
  over: { color: Colors.danger },
  title: { color: Colors.gold, fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginTop: 8 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  button: { backgroundColor: Colors.gold, padding: 16, borderRadius: 12, marginTop: 12 },
  secondary: { backgroundColor: Colors.blue },
  disabled: { opacity: 0.4 },
  buttonText: { color: Colors.white, fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
});
