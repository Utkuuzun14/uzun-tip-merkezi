# 🏥 Uzun Tıp Merkezi - Hastane Yönetim ve Randevu Sistemi

> **Full Stack Web Uygulaması:** Modern MVC mimarisi, gelişmiş güvenlik önlemleri ve dinamik içerik yönetimi ile geliştirilmiş kapsamlı bir hastane otomasyonu.

![Project Status](https://img.shields.io/badge/status-tamamlandı-success)
![Security](https://img.shields.io/badge/security-CSRF%20%26%20Bcrypt-shield)
![License](https://img.shields.io/badge/license-MIT-blue)

## 🎯 Proje Hakkında

Bu proje, bir sağlık kuruluşunun dijital ihtiyaçlarını karşılamak üzere tasarlanmıştır. Hastalar için randevu ve profil yönetimi sunarken; yönetim tarafında doktorlar, bölümler, haberler ve randevular için kapsamlı bir **Admin Paneli** sağlar.

Proje geliştirilirken **Veri Güvenliği**, **Performans Optimizasyonu** ve **Kullanıcı Deneyimi (UX)** ön planda tutulmuştur.

## 🚀 Öne Çıkan Özellikler & Teknik Detaylar

### 🔒 Güvenlik & Mimari
* **MVC Mimarisi:** Model-View-Controller yapısı ile modüler ve sürdürülebilir kod tabanı.
* **Güvenlik Protokolleri:** * Tüm formlarda **CSRF (Cross-Site Request Forgery)** koruması.
    * Hassas veriler ve parolalar için **Bcrypt Hashing** algoritması.
    * **Role-Based Access Control (RBAC):** Admin, Sekreter ve Doktor rolleri için özel middleware yetkilendirmesi (`checkRole`).
    * Form verileri için **Server-Side Validation (Express-Validator)**.

### ⚡ Performans & Algoritmalar
* **Akıllı Ziyaretçi Sayacı:** Veritabanını yormamak ve manipülasyonu önlemek için IP tabanlı **"2 Saat Kuralı"** (Aynı IP 2 saat içinde tekrar sayılmaz).
* **Anlık (Online) Kullanıcı Takibi:** Aktif kullanıcılar veritabanı yerine sunucu RAM'inde (`Set` veri yapısı) tutularak performans optimize edilmiştir.
* **Çakışma Kontrolü (Conflict Check):** Aynı doktora, aynı gün ve saatte mükerrer randevu alınması algoritma ile engellenmiştir.

### 🌐 SEO & İçerik Yönetimi
* **Dinamik Sitemap:** Google botları için veritabanından beslenen otomatik `sitemap.xml` oluşturucu.
* **SEO Dostu URL:** Haber ve duyurular için `Slugify` fonksiyonu ile temiz URL yapısı.
* **Medya Yönetimi:** `Multer` kütüphanesi ile güvenli dosya ve resim yükleme sistemi.

## 🛠️ Teknoloji Yığını (Tech Stack)

* **Backend:** Node.js, Express.js
* **Veritabanı:** MongoDB, Mongoose ODM
* **Frontend:** EJS Template Engine, HTML5, CSS3, JavaScript
* **Araçlar:** Visual Studio Code, Postman, Git

## ⚙️ Kurulum ve Çalıştırma

Projeyi yerel ortamınızda güvenli bir şekilde çalıştırmak için adımları takip edin:

1.  **Projeyi Klonlayın:**
    ```bash
    git clone [https://github.com/kullaniciadiniz/proje-adi.git](https://github.com/kullaniciadiniz/proje-adi.git)
    cd proje-adi
    ```

2.  **Bağımlılıkları Yükleyin:**
    ```bash
    npm install
    ```

3.  **Veritabanı Bağlantısı:**
    * Yerel MongoDB sunucunuzun (`mongodb://127.0.0.1:27017`) çalıştığından emin olun.
    * *Not: Bağlantı ayarları `app.js` içerisinden yapılandırılabilir.*

4.  **İlk Kurulum (Setup):**
    * Veritabanını başlatmak ve **Geliştirme Ortamı (Development)** için varsayılan yetkili kullanıcıları oluşturmak adına aşağıdaki scripti çalıştırın:
    ```bash
    node setup.js
    ```
    * *⚠️ Güvenlik Uyarısı: `setup.js` dosyası yalnızca ilk kurulum içindir. Canlı ortama (Production) geçişte bu dosyanın sunucudan silinmesi önerilir. Varsayılan kimlik bilgileri kurulum sırasında konsol ekranında görüntülenecektir.*

5.  **Uygulamayı Başlatın:**
    ```bash
    node app.js
    ```
    Tarayıcınızda `http://localhost:3000` adresine gidin.

---

### ⚠️ Güvenlik Notu
Bu proje açık kaynaklı bir portfolyo çalışmasıdır. Veritabanı bağlantı cümleleri (Connection Strings) ve oturum anahtarları (Session Secrets) kod içerisinde örnek olarak verilmiştir. **Canlı ortama (Production) almadan önce `.env` dosyası kullanmanız ve `setup.js` ile oluşturulan varsayılan şifreleri değiştirmeniz önemle tavsiye edilir.**

---
*Developed by Utku*