const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { Staff } = require('./models/AllModels');

// Veritabanına Bağlan
mongoose.connect('mongodb://127.0.0.1:27017/klinikDB')
    .then(() => console.log('✅ MongoDB Bağlandı'))
    .catch(err => console.log(err));

const createUsers = async () => {
    try {
        // Önce eski kayıtları temizle (Çakışma olmasın)
        await Staff.deleteMany({}); 

        // Şifreyi şifrele (Hash)
        const passwordHash = await bcrypt.hash("123456", 10);

        // Kullanıcıları hazırla
        const users = [
            { 
                username: "admin", 
                password: passwordHash, 
                role: "admin", 
                fullName: "Başhekim Utku" 
            },
            { 
                username: "sekreter", 
                password: passwordHash, 
                role: "sekreter", 
                fullName: "Sekreter Aysel" 
            },
            { 
                username: "doktor", 
                password: passwordHash, 
                role: "doktor", 
                fullName: "Dr. Mehmet" 
            }
        ];

        // Veritabanına kaydet
        await Staff.insertMany(users);
        
        console.log("🎉 3 Adet Personel Başarıyla Oluşturuldu!");
        console.log("-----------------------------------------");
        console.log("1. Kullanıcı Adı: admin    | Şifre: 123456 (Tam Yetki)");
        console.log("2. Kullanıcı Adı: sekreter | Şifre: 123456 (Randevu Yönetimi)");
        console.log("3. Kullanıcı Adı: doktor   | Şifre: 123456 (Sadece Görüntüleme)");
        
    } catch (error) {
        console.log("Hata:", error);
    } finally {
        process.exit(); // İşlem bitince çık
    }
};

createUsers();