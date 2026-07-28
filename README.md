# ⚡ DevTools HAR Dosyası Performans Analizörü

> **%100 İstemci Tarafı (Client-Side), Sunucusuz, Güvenli ve İnteraktif HTTP Archive (.har) Ağ Trafiği ve Performans Analiz Aracı**

![Client Side Only](https://img.shields.io/badge/Architecture-100%25%20Client--Side-emerald)
![Zero Backend](https://img.shields.io/badge/Backend-None-blue)
![Vanilla JS OOP](https://img.shields.io/badge/Code-Vanilla%20JS%20OOP-amber)
![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-06b6d4)
![Live Demo](https://img.shields.io/badge/DEMO-Live%20Web%20App-purple)

🌐 **DEMO**: [https://MesutYilmazJS.github.io/system_har/](https://MesutYilmazJS.github.io/system_har/)

Google Chrome, Microsoft Edge veya Mozilla Firefox tarayıcılarının **DevTools (Network)** sekmesinden indirilen `.har` (HTTP Archive) dosyalarını hiçbir sunucuya yüklemeden, tamamen tarayıcı içinde asenkron olarak analiz eden, performans hatalarını ve optimizasyon fırsatlarını görselleştiren gelişmiş bir web uygulamasıdır.

---

## ✨ Öne Çıkan Özellikler

### 📊 1. Analiz Motoru & Performans Skoru
- **0 - 100 Ağırlıklı Performans Skoru**: Hatalara, sıkıştırma eksikliklerine ve gecikmelere dayalı otomatik puanlama.
- **Genel Özet Metrikleri**: Toplam İstek Sayısı, Aktarılan Veri Boyutu (MB), Ortalama Yanıt Gecikmesi (ms) ve Toplam Ağ Akış Süresi.
- **En Yavaş 10 İstek**: Yükleme süresi en uzun süren kaynakların sıralı dökümü.
- **İçerik Dağılımı**: JavaScript, CSS, Resimler, Fontlar, XHR/API, HTML ve Medya dosyalarının boyut/yüzde payları.

### 🌊 2. İnteraktif Ağ Şelalesi (Network Waterfall Timeline)
- Tarayıcı DevTools tarzı zamansal çakışma ve paralel yükleme akış çizelgesi.
- Her bir isteğin gecikme süresi (`ms`) ve durum kodları (`200`, `404`, `500`).
- Herhangi bir satıra tıklandığında açılan **Detaylı İstek İnceleyici Modal** (Request/Response Headers).

### 💡 3. Optimizasyon & Tasarruf Hesaplayıcı (Savings Estimator)
- **Görsel Optimizasyonu**: PNG/JPEG resimler WebP veya AVIF formatına dönüştürüldüğünde kazanılacak alan (`MB`).
- **Brotli/Gzip Sıkıştırması**: Sıkıştırılmamış text dosyalarının sıkıştırılmasıyla kazanılacak alan (`MB`).
- **Önbellek (Cache-Control) Tasarrufu**: Tekrar eden sayfa ziyaretlerinde önbellekten yüklenebilecek kaynak miktarı.

### 🚀 4. Sayfa Zamanlamaları & Core Web Vitals
- `DOMContentLoaded` (DOM Ağacı Hazır Süresi)
- `Window onLoad` (Tüm Kaynaklar Yüklendi)
- **Ortalama TTFB (Time to First Byte)** sunucu ilk yanıt süresi.

### 🔒 5. Güvenlik & HTTPS Audit
- HTTP üzerinden güvensiz yapılan isteklerin tespiti.
- Eksik güvenlik başlıklarının denetimi (`HSTS - Strict Transport Security`, `CSP - Content Security Policy`).

### 📱 6. Mobil 3G / 4G Yavaş Ağ Simülatörü
- Sayfanın **Masaüstü Wi-Fi**, **Mobil 4G**, **Fast 3G** ve **Slow 3G** hücresel ağ şartlarındaki tahmini açılış süreleri.

### 🌐 7. Domain & 3. Taraf Analizi (1st vs 3rd Party)
- Ana domain (1st-Party) ile dış servislerin (Analytics, CDN, Reklam ağları, Dış API'ler) istek sayısı ve boyut dağılımı.

### ⚖️ 8. A/B HAR Karşılaştırma Modu
- Optimizasyon öncesi ve sonrası alınan 2 farklı `.har` dosyasını yükleyip skor değişimi, boyut farkı ve gecikme iyileşmesini kıyaslama.

### 📚 9. Örnek Veri Kütüphanesi (Preset Sample Library)
- Kendi HAR dosyası olmayan kullanıcılar için tek tıkla test edebilecekleri hazır veri setleri:
  - 🚀 *Standart Web Sitesi*
  - 🛒 *Yavaş E-Ticaret Sitesi*
  - 📰 *Haber & Medya Sitesi*

### 📥 10. Raporu Dışa Aktarma
- **JSON İndir**: Yapılandırılmış performans analiz verilerini indirme.
- **PDF Raporu**: Yazdırılabilir koyu temalı profesyonel PDF rapor çıktısı alma.

---

## 📂 Proje Yapısı

```
system_har/
├── index.html              # Ana Gösterge Paneli (Dashboard) HTML Şablonu
├── sample.har              # Standart Test HAR Dosyası
├── samples/                # Örnek Veri Kütüphanesi
│   ├── ecommerce.har       # E-Ticaret Örnek HAR Dosyası
│   └── news.har            # Haber Sitesi Örnek HAR Dosyası
├── js/
│   ├── app.js              # Uygulama Başlatıcı ve Orkestratör
│   ├── HarParser.js        # FileReader & HAR Format Doğrulayıcı Sınıfı
│   ├── PerformanceAnalyzer.js # Metrik Hesaplama & Kurallar Motoru Sınıfı
│   ├── ChartManager.js     # Chart.js & Şelale Çizelgesi Yöneticisi Sınıfı
│   ├── UIController.js     # Sol Menü & DOM Görünüm Yönetimi Sınıfı
│   └── ReportExporter.js   # JSON & PDF Dışa Aktarma Yöneticisi Sınıfı
└── README.md               # Proje Dokümantasyonu
```

---

## 🚀 Yerel Olarak Çalıştırma

Proje **%100 Sunucusuz ve Statiktir**. Herhangi bir derleme (build) veya `npm install` bağımlılığı gerektirmez.

1. Projeyi klonlayın veya indirin:
   ```bash
   git clone https://github.com/MesutYilmazJS/system_har.git
   cd system_har
   ```

2. Yerel bir HTTP sunucusu başlatın (Veya `index.html` dosyasını tarayıcıda doğrudan açın):
   ```bash
   python3 -m http.server 8080
   ```

3. Tarayıcınızda adrese gidin:
   ```
   http://localhost:8080
   ```

---

## 🔒 Gizlilik ve Güvenlik
Bu uygulama **tamamen istemci tarafında (Client-Side)** çalışır. Yüklediğiniz `.har` ağ dosyaları, hassas oturum bilgileri veya çerezler **asla herhangi bir uzak sunucuya VEYA 3. taraf servise gönderilmez**. Tüm ayrıştırma ve grafik oluşturma işlemleri cihazınızın kendi tarayıcısı içinde gerçekleşir.

---

## 🛠️ Kullanılan Teknolojiler
- **HTML5 & Vanilla JavaScript**: ES6 Class mimarisi ve Asenkron `FileReader` API.
- **Tailwind CSS (CDN)**: Modern dark-mode ve responsive grid tasarımı.
- **Chart.js (CDN)**: Doughnut ve Bar grafik görselleştirmeleri.

---

## 📜 Lisans
Bu proje [MIT Lisansı](LICENSE) altında lisanslanmıştır.