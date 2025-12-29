/* =============================================================
   1. KURULUM VE MODÜLLER
============================================================= */
require('dotenv').config(); // Gizli verileri (.env) yükle
const express = require('express');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const path = require('path');
const mongoose = require('mongoose');
const appRoutes = require('./routes/index');
const { GeneralStats, Visitor } = require('./models/AllModels');

const app = express();
const PORT = process.env.PORT || 3000;

/* =============================================================
   2. VERİTABANI BAĞLANTISI (MONGODB)
============================================================= */
// .env dosyasından al, yoksa yerel adresi kullan (Yedekli yapı)
const dbURI = process.env.DB_URI || 'mongodb://127.0.0.1:27017/klinikDB';

mongoose.connect(dbURI)
    .then(async () => {
        console.log('✅ MongoDB Bağlandı');

        // İstatistik tablosunu başlat (Eğer yoksa oluştur)
        await GeneralStats.findOneAndUpdate(
            { name: 'site_stats' },
            { $setOnInsert: { totalVisitors: 0 } },
            { upsert: true }
        );
    })
    .catch(err => console.error('❌ MongoDB Hatası:', err));

/* =============================================================
   3. TEMEL SUNUCU AYARLARI (MIDDLEWARE)
============================================================= */
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static(path.join(__dirname, 'public'))); // CSS ve Resimler için
app.use(express.urlencoded({ extended: true })); // Form verilerini okumak için
app.use(express.json()); // JSON verilerini okumak için
app.use(cookieParser()); // Çerezleri okumak için

/* =============================================================
   4. GELİŞMİŞ SAYAÇ SİSTEMİ (ONLINE & TOPLAM ZİYARETÇİ)
   (Hoca sorarsa: IP kontrolü ve 2 Saat kuralı burada)
============================================================= */
const onlineUsers = new Set(); // RAM üzerinde anlık kullanıcı takibi

app.use(async (req, res, next) => {
    // 1. Gereksiz dosya isteklerini (resim, css) sayma
    const ext = path.extname(req.path).toLowerCase();
    if (['.css', '.js', '.png', '.jpg', '.jpeg', '.ico', '.svg', '.woff', '.ttf'].includes(ext)) {
        return next();
    }

    try {
        // 2. IP Adresi ve Ziyaretçi Kimliği Belirleme
        let ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket.remoteAddress || req.ip;
        if (ip === '::1') ip = '127.0.0.1';
        if (ip?.startsWith('::ffff:')) ip = ip.replace('::ffff:', '');

        let visitorId = req.cookies.visitorId;
        if (!visitorId) {
            visitorId = Math.random().toString(36).slice(2);
            res.cookie('visitorId', visitorId, { maxAge: 1000 * 60 * 60 * 24 * 365, httpOnly: true });
        }

        // 3. Online Kullanıcı Listesine Ekle (5 dk hareketsiz kalırsa düşer)
        if (!onlineUsers.has(visitorId)) {
            onlineUsers.add(visitorId);
            setTimeout(() => onlineUsers.delete(visitorId), 5 * 60 * 1000);
        }

        // 4. Veritabanı Sayaç Mantığı (2 Saat Kuralı)
        const TWO_HOURS = 2 * 60 * 60 * 1000;
        const now = new Date();
        const visitor = await Visitor.findOne({ ip });

        if (!visitor) {
            // Yeni ziyaretçi: Kaydet ve sayacı artır
            try {
                await Visitor.create({ ip, lastVisit: now });
                await GeneralStats.updateOne({ name: 'site_stats' }, { $inc: { totalVisitors: 1 } });
            } catch (err) { /* Çakışma hatasını yut (Concurrency) */ }
        } else if (now - visitor.lastVisit > TWO_HOURS) {
            // Eski ziyaretçi ama 2 saati geçmiş: Güncelle ve sayacı artır
            visitor.lastVisit = now;
            await visitor.save();
            await GeneralStats.updateOne({ name: 'site_stats' }, { $inc: { totalVisitors: 1 } });
        }

        // 5. Güncel İstatistikleri Global Olarak Kaydet (Admin paneli için)
        const stats = await GeneralStats.findOne({ name: 'site_stats' }).lean();
        global.onlineUsers = onlineUsers; // Controller'dan erişmek için
        global.currentTotalVisitors = stats ? stats.totalVisitors : 0;
        
        // EJS'ye gönder (Anasayfa footer vs için gerekirse)
        res.locals.onlineUsers = onlineUsers.size;
        res.locals.totalVisitors = stats ? stats.totalVisitors : 0;

        next();
    } catch (err) {
        console.error('🔥 Sayaç Hatası:', err);
        next();
    }
});

/* =============================================================
   5. OTURUM (SESSION) VE GLOBAL DEĞİŞKENLER
============================================================= */
app.use(session({
    secret: process.env.SESSION_SECRET || 'klinik-secret-key', // Güvenli anahtar
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 86400000, httpOnly: true } // 1 Gün
}));

// Her sayfada kullanılacak global veriler (Giriş yaptı mı? Adı ne?)
app.use((req, res, next) => {
    res.locals.isPatient = !!req.session.patientId;
    res.locals.isAdmin = !!req.session.staffId;
    res.locals.userRole = req.session.role || null;
    res.locals.fullName = req.session.fullName || 'Personel';
    res.locals.csrfToken = ""; // Router'da doldurulacak
    
    // Navbar resmi için kullanıcı objesi
    res.locals.user = req.session.patientId ? { 
        name: req.session.patientName,
        image: req.session.patientImage || 'https://cdn-icons-png.flaticon.com/512/3135/3135715.png' 
    } : null;
    next();
});

/* =============================================================
   6. ROTALAR VE SUNUCUYU BAŞLATMA
============================================================= */
// API Endpoint (Frontend'in sayacı canlı güncellemesi için)
app.get('/api/stats', async (req, res) => {
    res.json({
        online: onlineUsers.size,
        visitors: global.currentTotalVisitors || 0
    });
});

// Ana Rota Yönlendiricisi
app.use('/', appRoutes);

// Sunucuyu Ayağa Kaldır
app.listen(PORT, () => {
    console.log(`🚀 Sunucu Çalışıyor: http://localhost:${PORT}`);
});