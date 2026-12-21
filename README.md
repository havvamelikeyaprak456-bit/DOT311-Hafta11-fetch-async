# DOT311 — 11. Hafta Ödevi: fetch ile Harici Veri, async/await, Yüklenme ve Hata Durumları

**Havva Melike Yaprak** · 241000110511 · Mobil Uygulama Geliştirme I

Ders notundaki örnek, üç uygulama, "Kendin dene" görevleri ve hafta sonu alıştırması
tek bir Expo Router projesinde, ana menüden açılan ayrı ekranlar olarak yapıldı.
Uygulamalar internetten veri çeker; telefonun internete bağlı olması gerekir.

## Ekranlar

| Ekran | Dosya | API |
| --- | --- | --- |
| Soru Kategorileri (Bölüm 3) | `src/app/kategoriler.tsx` | Open Trivia DB |
| Uygulama 1 — Kart Çek | `src/app/kart-cek.tsx` | Deck of Cards |
| Kendin dene — 21 Oyunu | `src/app/yirmi-bir.tsx` | Deck of Cards |
| Uygulama 2 — Canavar Ansiklopedisi | `src/app/canavar/index.tsx`, `src/app/canavar/[index].tsx` | D&D 5e SRD |
| Uygulama 3 — Bilgi Yarışması | `src/app/bilgi-yarismasi.tsx` | Open Trivia DB |
| Alıştırma — Yüksek mi, Alçak mı? | `src/app/yuksek-alcak.tsx` | Deck of Cards |

Ortak türler: `src/types/cards.ts` (Deck of Cards) ve `src/types/monster.ts` (D&D 5e).

## Kullanılan kalıp

Veri çeken her ekranda:

- Üç durum, üç state: `loading`, `error`, veri.
- `useEffect` içinde tanımlanıp hemen çağrılan `async function` (`useEffect(async ...)` yazılmaz).
- `try / catch / finally`; `fetch` 404/429'da hata fırlatmadığı için `if (!response.ok) throw ...`.
- `let ignore = false` + temizlemede `ignore = true`: eski isteğin cevabı state'e yazılmaz.
- Yeniden deneme için bağımlılık sayacı (`reloadKey`, `round`).
- Ekran açılınca yapılan istek `useEffect`'te, butona bağlı istek olay fonksiyonunda (`drawCard`).
- İstek sürerken butonlar `disabled={loading}`.

## "Kendin dene" görevleri

- **21 Oyunu:** çekilen kartların puanı toplanır (As = 1, Vale/Kız/Papaz = 10). 21'i geçerse
  "Kaybettin!", tam 21'de "kazandın" yazar ve Kart Çek kapanır; "Yeni El" desteyi karıştırır.
- **Canavar detayı:** zorluk kutusu 5'ten küçükse yeşil, 5–10 altın, 10'dan büyükse kırmızı;
  güç (`strength`) ve çeviklik (`dexterity`) değerleri eklendi.
- **Bilgi Yarışması:** Kolay / Orta / Zor butonları; seçim `&difficulty=` olarak adrese eklenir
  ve bağımlılık değiştiği için yeni sorular gelir.

## Alıştırma — Yüksek mi, Alçak mı?

1. Ekran açılınca yeni deste oluşturulur ve ilk kart çekilir (`useEffect`).
2. **Yüksek** / **Alçak** butonlarıyla bir sonraki kart tahmin edilir.
3. Doğru tahminde seri 1 artar; yanlışta "Oyun bitti" ve seri sayısı görünür.
   Değerler: As = 1, Vale = 11, Kız = 12, Papaz = 13. Eşit kartta seri korunur.
4. Yükleniyor ve hata durumları gösterilir; istek sürerken butonlar kapalıdır.

## Çalıştırma

```sh
npm install
npm start        # Expo Go ile QR kodu okut
npm run web      # tarayıcı önizlemesi
npm run lint
npm run typecheck
```

Not: Deck of Cards API'ye bazı ağlardan erişilemeyebiliyor; bu durumda ekranda hata mesajı
görünür (uygulamanın beklenen hata davranışı). Farklı bir ağda (ör. mobil veri) denenebilir.

## Yapay zekâ kullanımı

Kodlar ders notundaki örneklerden yazıldı; "Kendin dene" görevleri, alıştırma ve
proje kurulumu Claude Code (yapay zekâ) desteğiyle hazırlandı.
