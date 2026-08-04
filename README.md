# ⚡ DevTools HAR Dosyası Performans Analizörü (System HAR)

> **%100 İstemci Tarafı (Client-Side), Sunucusuz, Yüksek Güvenlikli ve İnteraktif HTTP Archive (.har) Ağ Trafiği ve Performans Analiz Platformu**

![Client Side Only](https://img.shields.io/badge/Architecture-100%25%20Client--Side-emerald?style=for-the-badge&logo=javascript)
![Zero Backend](https://img.shields.io/badge/Backend-None-blue?style=for-the-badge&logo=node.js)
![Vanilla JS OOP](https://img.shields.io/badge/Code-Vanilla%20JS%20OOP-amber?style=for-the-badge&logo=javascript)
![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-06b6d4?style=for-the-badge&logo=tailwindcss)
![Chart.js](https://img.shields.io/badge/Visualization-Chart.js-ff6384?style=for-the-badge&logo=chartdotjs)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

🌐 **Canlı Demo (Live Web App)**: [https://MesutYilmazJS.github.io/system_har/](https://MesutYilmazJS.github.io/system_har/)

---

## 📌 Proje Hakkında

**System HAR**, Google Chrome, Microsoft Edge veya Mozilla Firefox gibi modern tarayıcıların **DevTools (Network)** sekmesinden dışa aktarılan `.har` (HTTP Archive) dosyalarını hiçbir sunucuya yüklemeden, **tamamen kullanıcının kendi tarayıcısı içinde (Client-Side)** asenkron olarak ayrıştıran, analiz eden ve performans fırsatlarını görselleştiren gelişmiş bir gösterge panelidir (Dashboard).

Hassas kullanıcı verileri, çerezler (cookies) ve oturum anahtarları (tokens) barındırabilen `.har` dosyaları **asla herhangi bir uzak sunucuya veya 3. taraf servise gönderilmez**.

---

## ✨ Öne Çıkan Özellikler

### 📊 1. Akıllı Performans Skoru & Analiz Motoru
- **0 - 100 Ağırlıklı Performans Skoru**: Hatalara (4xx/5xx), sıkıştırma eksikliklerine, yavaş yanıt sürelerine ve eksik başlıklar ile optimizasyon potansiyellerine dayalı puanlama.
- **Genel Özet Metrikleri**: Toplam İstek Sayısı, Toplam Aktarılan Veri Boyutu (MB), Ortalama Yanıt Gecikmesi (ms) ve Toplam Ağ Akış Süresi.
- **En Yavaş 10 İstek (Top 10 Slowest Requests)**: Yükleme süresi en uzun sürerek darboğaz oluşturan kaynakların detaylı listesi.
- **İçerik Türü Dağılımı**: JavaScript, CSS, Görseller, Fontlar, XHR/API, HTML ve Medya dosyalarının boyut ve yüzde dağılımları.
- **Protokol Analizi**: HTTP/1.1, HTTP/2 ve HTTP/3 (QUIC) isteklerinin dağılımı.

### 🌊 2. İnteraktif Ağ Şelalesi (Network Waterfall Timeline)
- Tarayıcı DevTools tarzı zamansal çakışma ve paralel yükleme akış çizelgesi.
- İstek türlerine göre filtreleme (All, JS, CSS, IMG, XHR vb.) ve arama çubuğu.
- Her bir isteğin gecikme süresi (`ms`), boyut verileri ve HTTP durum kodları (`200`, `304`, `404`, `500`).
- Tıklandığında açılan **Detaylı İstek İnceleyici Modal** (Request/Response Headers, Timing breakdown).

### 💡 3. Tasarruf & Optimizasyon Hesaplayıcı (Savings Estimator)
- **Görsel Optimizasyonu**: PNG/JPEG resimlerin WebP veya AVIF formatına dönüştürülmesi durumunda elde edilecek tahmini kazanç (`MB`).
- **Brotli / Gzip Sıkıştırması**: Sıkıştırılmamış text/JSON/CSS/JS dosyalarının sıkıştırılmasıyla kazanılacak boyut (`MB`).
- **Önbellek (Cache-Control) Tasarrufu**: Tekrar eden sayfa ziyaretlerinde önbellekten yüklenebilecek kaynak miktarı.

### 🚀 4. Sayfa Zamanlamaları & Core Web Vitals
- **TTFB (Time to First Byte)**: Sunucu ilk yanıt süresi metrikleri.
- **DOMContentLoaded**: DOM Ağacının tamamlanma ve hazır olma süresi.
- **Window onLoad**: Sayfa üzerindeki tüm kaynakların yüklenmesinin tamamlandığı an.

### 🔒 5. Güvenlik & HTTPS Audit
- HTTP üzerinden güvensiz (unencrypted) yapılan isteklerin tespiti.
- Eksik güvenlik başlıklarının denetimi (`Strict-Transport-Security`, `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`).

### 📱 6. Mobil Hücresel Ağ Simülatörü (Throttling Simulator)
- Sayfanın **Masaüstü Wi-Fi**, **Mobil 4G**, **Fast 3G** ve **Slow 3G** hücresel ağ şartlarındaki tahmini açılış sürelerinin simülasyonu.

### 🌐 7. Domain & 3. Taraf Analizi (1st vs 3rd Party)
- Ana domain (1st-Party) ile dış servislerin (Analytics, CDN, Reklam ağları, Dış API'ler) istek sayısı ve veri boyutu karşılaştırması.

### ⚖️ 8. A/B HAR Karşılaştırma Modu
- Optimizasyon öncesi ve sonrası alınan 2 farklı `.har` dosyasını yükleyip skor değişimi, boyut farkı ve gecikme iyileşmelerini yan yana kıyaslama.

### 🎨 9. Gelişmiş Tema & Görünüm Seçenekleri
- **Karanlık Tema (Dark Mode)**: Göz yormayan koyu gri / lacivert tasarım.
- **Aydınlık Tema (Light Mode)**: Ferah gündüz modu.
- **Mor Düşler (Purple Palette)** & **Gece Yarısı (Midnight Palette)** gibi alternatif özelleştirilebilir renk paletleri.

### 📚 10. Örnek Veri Kütüphanesi (Preset Samples)
- Hazır `.har` dosyası olmayan kullanıcılar için tek tıkla test edilebilen veri setleri:
  - 🚀 *Standart Web Sitesi*
  - 🛒 *Yavaş E-Ticaret Sitesi*
  - 📰 *Haber & Medya Sitesi*

### 📥 11. Raporu Dışa Aktarma
- **JSON İndir**: Yapılandırılmış performans analiz verilerini indirme.
- **PDF Raporu**: Yazdırılabilir, koyu temalı profesyonel PDF rapor çıktısı alma.

---

## 📂 Proje Klasör Yapısı

```
system_har/
├── index.html              # Ana Gösterge Paneli (Dashboard) HTML Şablonu
├── sample.har              # Standart Test HAR Dosyası
├── samples/                # Örnek Veri Kütüphanesi
│   ├── ecommerce.har       # E-Ticaret Örnek HAR Dosyası
│   └── news.har            # Haber Sitesi Örnek HAR Dosyası
├── js/
│   ├── app.js              # Uygulama Başlatıcı ve Orkestratör (App Main)
│   ├── HarParser.js        # FileReader & HAR Format Doğrulayıcı Sınıfı
│   ├── PerformanceAnalyzer.js # Metrik Hesaplama & Kurallar Motoru Sınıfı
│   ├── ChartManager.js     # Chart.js Görselleştirme Yöneticisi Sınıfı
│   ├── UIController.js     # Sol Menü & DOM Görünüm Yönetimi Sınıfı
│   └── ReportExporter.js   # JSON & PDF Dışa Aktarma Yöneticisi Sınıfı
├── agent/                  # Proje Notları ve Todo Takibi
│   └── todo.md
├── LICENSE                 # MIT Lisans Dosyası
└── README.md               # Proje Dokümantasyonu
```

---

## 🚀 Yerel Olarak Çalıştırma

Proje **%100 Sunucusuz ve Statiktir**. Herhangi bir `npm install` veya karmaşık derleme (build) adımı gerektirmez.

### 1. Depoyu Klonlayın
```bash
git clone https://github.com/MesutYilmazJS/system_har.git
cd system_har
```

### 2. Yerel Sunucu Başlatın
İstediğiniz herhangi bir statik dosya sunucusunu kullanabilirsiniz:

**Python ile:**
```bash
python3 -m http.server 8080
```

**Node.js `serve` veya `npx` ile:**
```bash
npx serve .
```

**VS Code Live Server:**
`index.html` dosyasına sağ tıklayıp *"Open with Live Server"* seçeneğini tıklayın.

### 3. Tarayıcıda Açın
Tarayıcınızda `http://localhost:8080` adresine giderek uygulamayı kullanmaya başlayabilirsiniz.

---

## 🔒 Gizlilik ve Güvenlik Taahhüdü

- **Sıfır Sunucu İletişimi**: Analiz edilen hiçbir dosya hiçbir uzak sunucuya yüklenmez.
- **Tarayıcı İçi İşleme**: Tüm hesaplamalar, grafikler ve rapor oluşturma işlemleri doğrudan tarayıcınızın JavaScript motorunda gerçekleşir.
- **Hassas Veri Koruması**: Oturum bilgileri (cookies, auth headers) ağ üzerinde hiçbir yere aktarılmaz.

---

## 🛠️ Teknolojiler & Mimari

- **HTML5 & Vanilla JavaScript**: ES6+ Class mimarisi ve Asenkron `FileReader` API. Spagetti kod barındırmayan modüler OOP tasarımı.
- **Tailwind CSS (CDN)**: Esnek, modern ve responsive kullanıcı arayüzü.
- **Chart.js (CDN)**: Donut ve Bar grafik görselleştirmeleri.
- **Lucide / Heroicons SVG Icons**: Modern ikon kütüphanesi.

---

## 📜 Lisans

Bu proje [MIT Lisansı](LICENSE) kapsamında lisanslanmıştır. Dilediğiniz gibi kullanabilir, özelleştirebilir ve katkıda bulunabilirsiniz.