# STRIVE - Static HTML Website

Basketbol topu e-ticaret sitesi - Next.js'den statik HTML'e dönüştürülmüş versiyon.

## Özellikler

- ✅ 8 HTML sayfası (Anasayfa, Hakkımızda, Mağaza, Katalog, Sepet, Ürün Detay, Gizlilik, Şartlar)
- ✅ Çoklu dil desteği (Türkçe / İngilizce)
- ✅ LocalStorage ile sepet yönetimi
- ✅ WhatsApp ile sipariş
- ✅ Mobil responsive tasarım
- ✅ PHP API (MSSQL desteği)

## Klasör Yapısı

```
HTML/
├── index.html          # Anasayfa
├── about.html          # Hakkımızda
├── shop.html           # Mağaza landing
├── catalog.html        # Ürün kataloğu
├── cart.html           # Sepet
├── product.html        # Ürün detay
├── privacy-policy.html # Gizlilik politikası
├── terms-of-service.html # Hizmet şartları
├── css/
│   └── styles.css      # Ana stil dosyası
├── js/
│   ├── main.js         # Ana JavaScript
│   ├── cart.js         # Sepet modülü
│   ├── language.js     # Dil modülü
│   └── translations.js # Çeviriler
├── assets/
│   ├── Logos/          # Logo dosyaları
│   ├── uploads/        # Ürün görselleri
│   ├── videos/         # Tanıtım videoları
│   └── Certification/  # Sertifikalar
└── api/
    ├── index.php       # API router
    ├── .htaccess       # Apache config
    ├── config/
    │   └── database.php # MSSQL bağlantısı
    ├── app/Controllers/
    │   ├── ProductController.php
    │   └── AnalyticsController.php
    └── database/
        └── schema.sql  # Veritabanı şeması
```

## Kurulum

### 1. Frontend (HTML)
HTML dosyalarını web sunucunuza yükleyin.

### 2. Backend (PHP API)

1. `api/config/database.php` dosyasını düzenleyin:
```php
private $config = [
    'host' => 'YOUR_MSSQL_SERVER',
    'port' => '1433',
    'database' => 'strive_db',
    'username' => 'YOUR_USERNAME',
    'password' => 'YOUR_PASSWORD',
];
```

2. MSSQL veritabanını oluşturun ve `api/database/schema.sql` dosyasını çalıştırın.

3. PHP'nin `sqlsrv` veya `pdo_sqlsrv` extension'ı aktif olmalıdır.

### 3. JavaScript API Ayarı

`js/main.js` dosyasında API URL'ini güncelleyin:
```javascript
const API_BASE_URL = '/api';  // veya 'https://api.yourdomain.com'
```

## API Endpoints

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| GET | /api/products | Tüm ürünleri listele |
| GET | /api/products/{id} | Tek ürün detayı |
| POST | /api/products | Yeni ürün ekle |
| PUT | /api/products/{id} | Ürün güncelle |
| DELETE | /api/products/{id} | Ürün sil |
| GET | /api/analytics | Analytics özeti |
| POST | /api/analytics | Event kaydet |

## Geliştirme

Yerel sunucuda test etmek için:
```bash
# PHP built-in server
cd HTML
php -S localhost:8000
```

## Lisans

© 2024 Strive. Tüm hakları saklıdır.
