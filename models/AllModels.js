const mongoose = require('mongoose');
const { Schema } = mongoose;

// Varsayılan profil resmi
const DEFAULT_IMG = "/images/default-user.png"; 

// =================================================
// 1. ZİYARETÇİ LOGLARI (IP KONTROLÜ İÇİN)
// =================================================
// Bu tabloya sadece yeni IP adresleri kaydedilir.
const visitorSchema = new mongoose.Schema({ 
    ip: { type: String, required: true, unique: true }, 
    lastVisit: { type: Date, default: Date.now } // Son ziyaret saati (2 saat kuralı için)
});
const Visitor = mongoose.model('Visitor', visitorSchema);
// =================================================
// 2. GENEL İSTATİSTİKLER (SAYAÇ)
// =================================================
// Toplam ziyaretçi sayısını burada tutacağız.
const statsSchema = new Schema({
    name: { type: String, default: 'site_stats' }, // Sabit isim
    totalVisitors: { type: Number, default: 100 } // Sayaç başlangıcı
});
const GeneralStats = mongoose.model('GeneralStats', statsSchema);

// =================================================
// 3. DOKTORLAR
// =================================================
const Doctor = mongoose.model('Doctor', new Schema({
    name: String, 
    department: String, 
    title: String,
    image: { type: String, default: DEFAULT_IMG }
}));

// =================================================
// 4. RANDEVULAR
// =================================================
const Appointment = mongoose.model('Appointment', new Schema({
    tcNo: String, 
    name: String, 
    phone: String, 
    department: String, 
    doctor: String, 
    date: String, 
    time: String,
    status: { type: String, default: 'Bekliyor' }, // Bekliyor, Onaylandı, İptal Edildi
    createdAt: { type: Date, default: Date.now }
}));

// =================================================
// 5. İLETİŞİM MESAJLARI
// =================================================
const Message = mongoose.model('Message', new Schema({
    name: String, 
    email: String, 
    message: String, 
    createdAt: { type: Date, default: Date.now }
}));

// =================================================
// 6. HASTALAR (SİTE ÜYELERİ)
// =================================================
const Patient = mongoose.model('Patient', new Schema({
    fullName: { type: String, required: true },
    tcNo: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
    image: { type: String, default: DEFAULT_IMG },
    createdAt: { type: Date, default: Date.now }
}));

// =================================================
// 7. HABERLER VE DUYURULAR
// =================================================
const News = mongoose.model('News', new Schema({ 
    title: String, 
    content: String, 
    slug: { type: String, unique: true }, 
    date: String,
    image: { type: String, default: "" } 
}, { timestamps: true }));

// =================================================
// 8. HASTA YORUMLARI
// =================================================
const Comment = mongoose.model('Comment', new Schema({
    name: String,           
    comment: String,        
    rating: Number,         
    image: String,          
    approved: { type: Boolean, default: true }, 
    createdAt: { type: Date, default: Date.now }
}));

// =================================================
// 9. PERSONEL (YÖNETİM PANELİ)
// =================================================
const Staff = mongoose.model('Staff', new Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, required: true, enum: ['admin', 'sekreter', 'doktor'], default: 'sekreter' },
    fullName: String
}));

// =================================================
// 10. BÖLÜMLER (POLİKLİNİKLER)
// =================================================
const Department = mongoose.model('Department', new Schema({
    name: { type: String, required: true, unique: true }
}));

// [GALERİ ŞEMASI]
const GallerySchema = new mongoose.Schema({
    title: { type: String, required: false }, // Resim başlığı (isteğe bağlı)
    image: { type: String, required: true },  // Resim yolu
    date: { type: Date, default: Date.now }
});
const Gallery = mongoose.model('Gallery', GallerySchema);

// Hepsini paketleyip dışarı aktarıyoruz
module.exports = { 
    Visitor, 
    GeneralStats, 
    Doctor, 
    Appointment, 
    Message, 
    Patient, 
    News, 
    Comment, 
    Staff, 
    Department,
    Gallery
};

