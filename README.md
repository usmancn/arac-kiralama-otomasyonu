# DriveFleet - Kurumsal Araç Kiralama Otomasyonu

DriveFleet, modern, güvenli ve kapsamlı bir araç kiralama otomasyonudur. Müşteriler, personeller ve yöneticiler için üç farklı yetki seviyesinde paneller sunar. Proje, Vanilla JS (Frontend) ve Node.js/Express + PostgreSQL (Backend) mimarisiyle geliştirilmiş, Docker üzerinde container haline getirilmiştir.

## 🌟 Temel Özellikler

### Müşteri Paneli
* **Gelişmiş Filtreleme:** Tarih, lokasyon ve kategori (Ekonomi, SUV, Premium vb.) bazlı araç arama.
* **Akıllı Fiyatlandırma:** Gün sayısına göre otomatik kiralama bedeli hesaplaması.
* **VIP Sadakat Sistemi (DriveFleet Privilege Club):** Harcama tutarına göre gümüş, altın ve platin seviyelerinde otomatik indirim tanımlama.
* **Ek Hizmetler:** Tam Kasko, Çocuk Koltuğu, Ek Sürücü, GPS navigasyon gibi hizmetlerin rezervasyona eklenebilmesi.
* **3D Secure Simülasyonu:** Ödeme aşamasında SMS doğrulaması ekranı.
* **E-Fatura & Dijital Sözleşme:** 5070 Sayılı Elektronik İmza Kanunu'na uygun 6 maddelik sözleşme onayı ve PDF fatura dökümü alabilme.
* **Kullanıcı Yorumları:** Araç detay ekranında 5 yıldız üzerinden değerlendirme ve yorum yapabilme.

### Personel Paneli
* **Rezervasyon Yönetimi:** Rezervasyon onaylama, iptal etme.
* **Araç Teslim / İade (Geç İade Ücreti):** Araç iade alırken KM ve yakıt durumu girişi; teslim tarihinin geçmesi durumunda %150 ek gecikme cezası yansıtma.
* **Hasar Raporları:** Yeni hasar kaydı oluşturma, hasar durumu fotoğrafları (Base64) yükleyebilme ve ekstra masraf tahsilatı.

### Yönetici (Admin) Paneli
* **Filo Yönetimi:** Şube, araç (plaka, yıl, marka, model) ekleme/çıkarma işlemleri.
* **Kullanıcı Yönetimi:** Personel yetkilendirme ve müşteri kayıtları.
* **Gelişmiş Raporlar:** İki tarih arası rezervasyon/gelir filtreleme, şube bazlı ve araç kategori bazlı kârlılık grafikleri, aylık gelir özeti.
* **Kampanya Yönetimi:** Ana sayfada gösterilecek indirim kampanyaları oluşturma.
* **Sistem İzleme:** Bildirim logları ve veritabanı yedeği/sıfırlama işlemleri (PostgreSQL istatistikleri).

## 🛠️ Kullanılan Teknolojiler

* **Frontend:** HTML5, CSS3 (Vibrant/Glassmorphism tasarım, Tam Mobil Uyumlu), Vanilla JavaScript.
* **Backend:** Node.js, Express.js
* **Veritabanı:** PostgreSQL (`pg` kütüphanesi)
* **Güvenlik:** `pgcrypto` ile veritabanı seviyesinde şifre hashleme, Brute-Force koruması (5 hatalı girişte 15 dakika hesap kilidi).
* **Altyapı:** Docker & Docker Compose

## 🚀 Kurulum ve Çalıştırma

Proje **Docker** ve **Node.js** gerektirir.

### 1. Veritabanını Başlatma (Docker)

Terminali açın ve proje dizininde şu komutu çalıştırın:
```bash
docker-compose up -d
```
*Bu komut, PostgreSQL veritabanını `5433` portunda başlatacaktır.*

### 2. Veritabanı Şemasını Yükleme (Eğer otomatik yüklenmezse)

Docker konteyneri içine şema ve test verilerini yüklemek için:
```bash
docker cp server/schema.sql drivefleet_db:/tmp/schema.sql
docker exec -it drivefleet_db psql -U drivefleet -d arac_kiralama -f /tmp/schema.sql
```

### 3. Backend Sunucusunu Çalıştırma

Yeni bir terminal sekmesinde sunucu klasörüne gidin ve gerekli paketleri kurun:
```bash
cd server
npm install
```

Sunucuyu başlatın:
```bash
node index.js
```
*Backend API'ı `http://localhost:3001` adresinde çalışmaya başlayacaktır.*

### 4. Uygulamaya Erişim

Herhangi bir statik dosya sunucusu veya direkt olarak `AracKiralama/index.html` dosyasını tarayıcınızda açabilirsiniz. API çağrıları için `localhost:3001`'e istek atacak şekilde konfigüre edilmiştir (Live Server gibi bir eklenti tavsiye edilir).

## 🔑 Test Kullanıcıları

Veritabanı kurulduğunda aşağıdaki test kullanıcıları hazır gelir (Şifrelerin hepsi `12345`'tir):

*   **Admin:** `admin@drivefleet.com` / `12345`
*   **Personel:** `calisan@drivefleet.com` / `12345`
*   **Müşteri:** `ahmet@mail.com` / `12345` (Veya kayıt sayfasından yeni müşteri oluşturabilirsiniz).

## 🛡️ Güvenlik ve Mimari Detaylar (SRS Standardı)

*   **Şifreleme:** Kullanıcı parolaları veritabanında düz metin olarak tutulmaz, `pgcrypto` modülü kullanılarak otomatik hashlenir.
*   **Brute-Force (Kaba Kuvvet) Koruması:** `auth.js` üzerinde failed_login_attempts sayacı mevcuttur. 5 defa hatalı şifre girildiğinde hesap `15 dakika` süreyle kilitlenir.
*   **Clean Code:** API route'ları `/server/routes` klasöründe modüler olarak ayrılmış, Frontend js'leri ise Single Page Application (SPA) yaklaşımı ile bileşenlere (`pages_admin.js`, `pages_customer.js`, `api.js` vb.) bölünmüştür.
*   **Veri Bütünlüğü:** Tüm Foreign Key bağlantılarında (Silinen kullanıcının yorumlarının düşmesi, silinen rezervasyonun loglarının temizlenmesi) `ON DELETE CASCADE` ve `ON DELETE SET NULL` özellikleri ile veritabanı çöplüklerinin önüne geçilmiştir.
