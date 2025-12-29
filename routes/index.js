const express = require('express');
const router = express.Router();
const mainController = require('../controllers/mainController');
const multer = require('multer');
const path = require('path');
const csrf = require('csurf'); // Güvenlik için
const { body } = require('express-validator'); // Validasyon için

// =================================================
// 1. MULTER AYARLARI (RESİM YÜKLEME)
// =================================================
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, './public/uploads/'); 
    },
    filename: function (req, file, cb) {
        cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// =================================================
// 2. CSRF GÜVENLİK AYARLARI
// =================================================
const csrfProtection = csrf({ cookie: true });

// Bu middleware, GET isteklerinde sayfaya token gönderir (Formlarda kullanmak için)
const parseCsrf = (req, res, next) => {
    res.locals.csrfToken = req.csrfToken();
    next();
};




// =================================================
// 4. GÜVENLİK KONTROLLERİ (AUTH)
// =================================================

// Sadece Hastalar İçin
const requirePatient = (req, res, next) => {
    if (req.session.patientId) {
        next(); 
    } else {
        if (req.originalUrl.startsWith('/api/')) {
            res.json({ success: false, message: "Oturum süreniz dolmuş." });
        } else {
            res.redirect('/patient/auth');
        }
    }
};

// [KİLİT NOKTA] Admin/Personel Rol Kontrolü
const checkRole = (allowedRoles) => {
    return (req, res, next) => {
        // 1. KONTROL: Giriş yapılmış mı?
        if (!req.session.staffId) {
            return res.redirect('/auth');
        }
        
        // 2. KONTROL: Rolü uygun mu?
        const userRole = req.session.role;
        
        if (Array.isArray(allowedRoles)) {
            if (allowedRoles.includes(userRole)) return next();
        } else {
            if (userRole === allowedRoles) return next();
        }

        // Giriş yapmış ama yetkisi yoksa
        res.status(403).send("<h1>403 - Yetkisiz Erişim!</h1><p>Bu işlemi yapmaya yetkiniz yok.</p><a href='/admin'>Panele Dön</a>");
    }
};

// =================================================
// 5. SAYFA ROTALARI (GET)
// =================================================

router.get('/', mainController.getIndex);
router.get('/home', csrfProtection, parseCsrf, mainController.getHome); 
router.get('/hakkimizda', mainController.getAbout);
router.get('/sitemap.xml', mainController.getSitemap);
router.get('/duyurular', csrfProtection, parseCsrf, mainController.getNewsPage);
router.get('/galeri', csrfProtection, parseCsrf, mainController.getGallery);

// [YENİ] Haber Detay Sayfası (Slug ile)
router.get('/haber/:slug', mainController.getNewsDetail);

// İletişim Formu (CSRF Lazım)
router.get('/iletisim', csrfProtection, parseCsrf, mainController.getContact);

// Giriş/Kayıt Sayfaları
router.get('/patient/auth', csrfProtection, parseCsrf, mainController.getPatientAuth);
router.get('/auth', csrfProtection, parseCsrf, mainController.getAdminLogin);

// Profil ve Randevu (Hasta Girişi Şart)
router.get('/profile', requirePatient, csrfProtection, parseCsrf, mainController.getProfile);
router.get('/randevu', requirePatient, csrfProtection, parseCsrf, mainController.getRandevuPage);
router.get('/doktorlar', mainController.getDoktorlar); 

// [YÖNETİM PANELİ]
router.get('/admin', checkRole(['admin', 'sekreter', 'doktor']), csrfProtection, parseCsrf, mainController.getAdminDashboard);

router.get('/logout', mainController.logout);

// =================================================
// 6. İŞLEM ROTALARI (POST)
// =================================================

// --- Auth İşlemleri ---
router.post('/login', csrfProtection, mainController.loginPatient); 
router.post('/api/patient/login', csrfProtection, mainController.loginPatient);

// [GÜNCELLENDİ] Admin Login Validasyonu
router.post('/admin/login', csrfProtection, [
    body('username').trim().notEmpty().withMessage('Kullanıcı adı boş olamaz!'),
    body('password').trim().notEmpty().withMessage('Şifre boş olamaz!')
], mainController.loginAdmin);

// Hasta Kayıt Validasyonu
router.post('/api/patient/register', csrfProtection, [
    body('email').isEmail().withMessage('Lütfen geçerli bir E-posta adresi giriniz.'),
    body('tcNo').isLength({ min: 11, max: 11 }).isNumeric().withMessage('TC Kimlik No 11 haneli rakam olmalıdır.'),
    body('password').isLength({ min: 6 }).withMessage('Şifre en az 6 karakter olmalıdır.')
], mainController.registerPatient);


// --- Hasta İşlemleri ---

// [GÜNCELLENDİ] Randevu Validasyonu
router.post('/randevu', requirePatient, csrfProtection, [
    body('doctor').notEmpty().withMessage('Lütfen bir doktor seçin.'),
    body('date').notEmpty().withMessage('Tarih seçimi zorunludur.'),
    body('time').notEmpty().withMessage('Saat seçimi zorunludur.')
], mainController.createAppointment);

router.post('/api/appointment/cancel', requirePatient, csrfProtection, mainController.cancelAppointmentByPatient);
router.post('/api/check-slots', requirePatient, csrfProtection, mainController.checkAvailability);
router.post('/api/add-comment', requirePatient, csrfProtection, mainController.postComment);

// Profil güncelleme
router.post('/api/patient/update', requirePatient, upload.single('image'), csrfProtection, mainController.updatePatientProfile);

// --- İletişim ---
// [GÜNCELLENDİ] İletişim Formu Validasyonu
router.post('/api/contact', csrfProtection, [
    body('name').notEmpty().withMessage('Ad Soyad gereklidir.'),
    body('email').isEmail().withMessage('Geçerli bir E-posta giriniz.'),
    body('message').trim().isLength({ min: 5 }).withMessage('Mesajınız çok kısa.')
], mainController.sendMessage);

// --- Admin İşlemleri ---

// Randevu Durumunu Güncelleme
router.post('/admin/update-appointment', checkRole(['admin', 'sekreter']), csrfProtection, mainController.updateAppointment);

// Doktor Güncelleme
router.post('/admin/update-doctor', checkRole('admin'), upload.single('image'), csrfProtection, mainController.updateDoctor);

// [GÜNCELLENDİ] Doktor Ekleme Validasyonu
router.post('/admin/add-doctor', checkRole('admin'), upload.single('image'), csrfProtection, [
    body('name').trim().notEmpty().withMessage('Doktor adı zorunludur.'),
    body('title').trim().notEmpty().withMessage('Unvan zorunludur.'),
    body('department').trim().notEmpty().withMessage('Bölüm seçilmelidir.')
], mainController.addDoctor);

router.post('/admin/delete-doctor', checkRole('admin'), csrfProtection, mainController.deleteDoctor);
router.post('/admin/add-news', checkRole('admin'), upload.single('image'), csrfProtection, mainController.addNews);
router.post('/admin/delete-news', checkRole('admin'), csrfProtection, mainController.deleteNews);
router.post('/admin/update-news', checkRole('admin'), upload.single('image'), csrfProtection, mainController.updateNews);
router.post('/admin/add-gallery', checkRole('admin'), upload.single('image'), csrfProtection, mainController.addGalleryImage);
router.post('/admin/delete-gallery', checkRole('admin'), csrfProtection, mainController.deleteGalleryImage);

// Bölüm Yönetimi
router.post('/admin/add-department', checkRole('admin'), csrfProtection, mainController.addDepartment);
router.post('/admin/delete-department', checkRole('admin'), csrfProtection, mainController.deleteDepartment);

module.exports = router;