import { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Button, StyleSheet } from 'react-native';

type Category = {
  id: number;
  name: string;
};

type CategoryResponse = {
  trivia_categories: Category[];
};

export default function Categories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    // useEffect(async () => ...) yazılamaz; async fonksiyon içeride tanımlanıp çağrılır.
    async function loadCategories() {
      try {
        const response = await fetch('https://opentdb.com/api_category.php');
        if (!response.ok) {
          throw new Error(`Sunucu hatası: ${response.status}`);
        }
        const data: CategoryResponse = await response.json();
        if (!ignore) setCategories(data.trivia_categories);
      } catch {
        if (!ignore) setError('Kategoriler yüklenemedi. İnternet bağlantını kontrol et.');
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadCategories();

    // Ekrandan çıkılırsa ya da yeni istek başlarsa eski cevap state'e yazılmaz.
    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const retry = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Yükleniyor...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Button title="Tekrar Dene" onPress={retry} />
      </View>
    );
  }

  return (
    <FlatList
      data={categories}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item }) => <Text style={styles.row}>{item.name}</Text>}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, padding: 24 },
  error: { color: 'red', textAlign: 'center' },
  row: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#ddd', fontSize: 16 },
});
