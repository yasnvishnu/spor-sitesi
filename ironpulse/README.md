# IronPulse — Personal Fitness Management System

Modern, koyu tema öncelikli, Vercel ve Supabase ile üretime hazır kişisel fitness, antrenman ve performans takip platformu.

## Özellikler

- **Genel Bakış (Dashboard):** Güncel kilo, haftalık değişim, günlük/haftalık antrenman sayısı, süre, hacim, günlük adım/kalori/su, yaklaşan program günü ve canlı hedef ilerlemeleri.
- **Antrenman Takibi:** Boş veya programdan canlı antrenman başlatma, set/tekrar/ağırlık/set tipi girişi, önceki performans karşılaştırması, otomatik dinlenme zamanlayıcısı, canlı süre ve otomatik PR tespiti.
- **Kilo & Vücut Ölçümü Takibi:** Günlük kilo, yağ oranı, haftalık/aylık ortalamalar, başlangıç/hedef kilo ilerlemesi ve bel/göğüs/kol/bacak/kalça ölçüm karşılaştırma grafikleri.
- **Hareket Kütüphanesi:** 50+ yerleşik egzersiz, kas grubu/ekipman/kategori filtreleri, adım adım form ipuçları ve kullanıcıya özel hareket oluşturma/düzenleme.
- **PR Tracker:** Büyük 4 (Bench Press, Squat, Deadlift, Overhead Press) ve tüm hareketler için maksimum ağırlık, tekrar, Epley tahmini 1RM ve rekor tarihçesi grafikleri.
- **Program Takibi:** Sıfırdan program oluşturma, Push/Pull/Legs, Upper/Lower, Bro Split ve Full Body hazır şablonları, kopyalama/düzenleme ve planlanan vs gerçekleşen analizi.
- **Gelişim Analizi:** Günlük, haftalık, aylık ve yıllık filtrelerle kilo, hareket ağırlığı, 1RM, hacim, sıklık ve kas grubu dağılım grafikleri.
- **Hedefler:** Kilo, PR, haftalık antrenman sıklığı, haftalık set ve hareket ağırlığı hedefleri.
- **Ek Araçlar:** BMI, BMR/TDEE Kalori, Makro, 1RM, Görsel Plaka Hesaplayıcı, Dinlenme Sayacı, Kronometre, Adım/Aktivite, Su Tüketimi ve Antrenman Notları.
- **Hesap & Veri Yönetimi:** Çift modlu mimari — Supabase Auth + PostgreSQL (RLS) veya anında kullanıma hazır izole yerel çalışma alanı, ayrıca tam JSON/CSV yedekleme.

## Kurulum ve Çalıştırma

```bash
npm install
npm run dev
```

## Supabase & Vercel Dağıtımı

1. Supabase üzerinde yeni bir proje oluşturun.
2. SQL Editor içinde [`supabase/schema.sql`](supabase/schema.sql) dosyasını çalıştırarak tabloları, indeksleri ve Row Level Security (RLS) kurallarını oluşturun.
3. `.env.example` dosyasını referans alarak `.env.local` (ve Vercel Environment Variables) içine şu değerleri ekleyin:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Vercel üzerinde projeyi içe aktarıp `Deploy` edin.
