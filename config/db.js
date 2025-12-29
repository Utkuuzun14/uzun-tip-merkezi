// config/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect("mongodb://127.0.0.1:27017/klinik");
        console.log("✅ MongoDB Bağlantısı BAŞARILI");
    } catch (err) {
        console.error("❌ MongoDB Bağlantı Hatası:", err.message);
        process.exit(1);
    }
};

module.exports = connectDB;