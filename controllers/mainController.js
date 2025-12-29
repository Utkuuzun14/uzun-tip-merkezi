const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const { 
    Doctor, Appointment, Message, Patient, News, Comment, Staff, Department, Gallery 
} = require('../models/AllModels');

function slugify(text) {
    const trMap = { 'ç': 'c', 'Ç': 'c', 'ğ': 'g', 'Ğ': 'g', 'ş': 's', 'Ş': 's', 'ü': 'u', 'Ü': 'u', 'ı': 'i', 'İ': 'i', 'ö': 'o', 'Ö': 'o' };
    for(let key in trMap) { text = text.replace(new RegExp(key, 'g'), trMap[key]); }
    return text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').replace(/^-+|-+$/g, '');
}

exports.getAdminDashboard = async (req, res) => {
    try {
        const appointments = await Appointment.find().sort({ date: 1, time: 1 });
        const messages = await Message.find().sort({ createdAt: -1 });
        const doctors = await Doctor.find();
        const newsList = await News.find().sort({ date: -1 });
        const departments = await Department.find().sort({ name: 1 });
        const galleryList = await Gallery.find().sort({ date: -1 });

        const today = new Date();
        const dateStr = today.toISOString().split('T')[0];
        const todaysAppts = appointments.filter(app => app.date === dateStr).length;
        const pendingCount = appointments.filter(app => app.status === 'Bekliyor').length;
        
        const currentOnline = global.onlineUsers ? global.onlineUsers.size : 0;
        const currentVisitors = global.currentTotalVisitors || 0;

        const pendingAppts = appointments.filter(app => app.status === 'Bekliyor').map(a => ({
            type: 'randevu', text: `${a.name} randevu bekliyor`, date: a.createdAt
        }));
        const recentMsgs = messages.slice(0, 5).map(m => ({
            type: 'mesaj', text: `${m.name} mesaj gönderdi`, date: m.createdAt
        }));
        const combinedNotifications = [...pendingAppts, ...recentMsgs].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);

        const deptStats = {};
        appointments.forEach(app => { deptStats[app.department] = (deptStats[app.department] || 0) + 1; });

        const last7DaysLabels = [];
        const last7DaysData = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dStr = d.toISOString().split('T')[0];
            const count = appointments.filter(app => app.date === dStr).length;
            last7DaysLabels.push(d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }));
            last7DaysData.push(count);
        }

        res.render('admin', { 
            appointmentList: appointments, messageList: messages, doctorList: doctors, 
            newsList: newsList, departmentList: departments, galleryList: galleryList,
            stats: { today: todaysAppts, pending: pendingCount, doctors: doctors.length, visitors: currentVisitors, online: currentOnline },
            notifications: combinedNotifications,
            userRole: req.session.role, fullName: req.session.fullName,
            chartData: {
                deptLabels: JSON.stringify(Object.keys(deptStats)),
                deptData: JSON.stringify(Object.values(deptStats)),
                dateLabels: JSON.stringify(last7DaysLabels), 
                dateData: JSON.stringify(last7DaysData)
            }
        });
    } catch (e) { console.log(e); res.redirect('/'); }
};

exports.getHome = async (req, res) => {
    try {
        const patientCount = await Patient.countDocuments();
        const doctorCount = await Doctor.countDocuments();
        const deptCount = await Department.countDocuments();
        const comments = await Comment.find({ approved: true }).sort({ createdAt: -1 }).limit(10);
        const news = await News.find().sort({ createdAt: -1 }).limit(5);
        const departments = await Department.find().sort({ name: 1 });

        res.render('home', { 
            commentList: comments, newsList: news, departmentList: departments,
            stats: { patients: patientCount, doctors: doctorCount, departments: deptCount }
        });
    } catch (error) { res.redirect('/'); }
};

exports.createAppointment = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.json({ success: false, message: errors.array()[0].msg });

        const check = await Appointment.findOne({ doctor: req.body.doctor, date: req.body.date, time: req.body.time, status: { $ne: 'İptal Edildi' } });
        if(check) return res.json({ success: false, message: "Bu saat maalesef dolu!" });
        
        await Appointment.create({ ...req.body, tcNo: req.session.patientTc });
        res.json({ success: true, message: "Randevu başarıyla alındı!" });
    } catch (e) { res.json({ success: false, message: "Hata oluştu!" }); }
};

exports.checkAvailability = async (req, res) => {
    try {
        const { doctor, date } = req.body;
        const appointments = await Appointment.find({ doctor: doctor, date: date, status: { $ne: 'İptal Edildi' } });
        res.json({ success: true, bookedTimes: appointments.map(app => app.time) });
    } catch (e) { res.json({ success: false, bookedTimes: [] }); }
};

exports.cancelAppointmentByPatient = async (req, res) => {
    try {
        const appointment = await Appointment.findOne({ _id: req.body.id, tcNo: req.session.patientTc });
        if (!appointment) return res.json({ success: false, message: "Randevu bulunamadı!" });
        
        appointment.status = 'İptal Edildi';
        await appointment.save();
        res.json({ success: true, message: "Randevu iptal edildi." });
    } catch (e) { res.json({ success: false, message: "Hata oluştu." }); }
};

exports.updateAppointment = async (req, res) => {
    try {
        const { id, action } = req.body;
        if(action === 'delete') await Appointment.findByIdAndDelete(id);
        else await Appointment.findByIdAndUpdate(id, { status: action });
        res.json({ success: true });
    } catch (e) { res.json({ success: false }); }
};

exports.getRandevuPage = async (req, res) => {
    try {
        const doctors = await Doctor.find();
        const patient = await Patient.findById(req.session.patientId);
        res.render('randevu', { doctorList: doctors, patient: patient });
    } catch (error) { res.redirect('/home'); }
};

exports.loginAdmin = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.render('login', { error: errors.array()[0].msg, csrfToken: req.csrfToken() });

        const { username, password } = req.body;
        const staff = await Staff.findOne({ username });

        if (!staff) return res.render('login', { error: "Hatalı Kullanıcı Adı!", csrfToken: req.csrfToken() });

        const match = await bcrypt.compare(password, staff.password);
        if (match) {
            req.session.staffId = staff._id;
            req.session.role = staff.role; 
            req.session.isAdmin = true;
            req.session.fullName = staff.fullName || username;
            return res.redirect('/admin');
        }
        return res.render('login', { error: "Hatalı Şifre!", csrfToken: req.csrfToken() });
    } catch (error) { res.redirect('/'); }
};

exports.registerPatient = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.json({ success: false, message: errors.array()[0].msg });

        const { fullName, tcNo, email, password, passwordConfirm } = req.body;
        if (password !== passwordConfirm) return res.json({ success: false, message: "Şifreler eşleşmiyor!" });

        const hashedPassword = await bcrypt.hash(password, 10);
        await Patient.create({ fullName, tcNo, email, password: hashedPassword });
        
        res.json({ success: true, message: "Kayıt Başarılı! Yönlendiriliyorsunuz..." });
    } catch (e) {
        if (e.code === 11000) return res.json({ success: false, message: "Bu TC veya E-posta zaten kayıtlı!" });
        res.json({ success: false, message: "Kayıt hatası." });
    }
};

exports.loginPatient = async (req, res) => {
    try {
        const { email, password } = req.body;
        const patient = await Patient.findOne({ email });
        
        if (!patient) return res.json({ success: false, message: "Böyle bir kullanıcı yok!" });

        const match = await bcrypt.compare(password, patient.password);
        if (match) {
            req.session.patientId = patient._id;
            req.session.patientName = patient.fullName;
            req.session.patientTc = patient.tcNo;
            return res.json({ success: true, message: "Giriş Başarılı" });
        }
        return res.json({ success: false, message: "Hatalı E-posta veya Şifre!" });
    } catch (error) { res.json({ success: false, message: "Sunucu hatası!" }); }
};

exports.logout = (req, res) => { req.session.destroy(() => res.redirect('/')); };

exports.getAdminLogin = (req, res) => res.render('login', { error: null });
exports.getPatientAuth = (req, res) => res.render('patient-auth');

exports.getProfile = async (req, res) => {
    try {
        const patient = await Patient.findById(req.session.patientId);
        const appointments = await Appointment.find({ tcNo: req.session.patientTc }).sort({ date: -1 });
        res.render('profile', { 
            appointments, patient, 
            patientName: req.session.patientName, patientTc: req.session.patientTc, 
            patientPhone: patient ? patient.phone : "" 
        });
    } catch (e) { res.redirect('/home'); }
};

exports.updatePatientProfile = async (req, res) => {
    try {
        const { phone, newPassword } = req.body;
        const patient = await Patient.findById(req.session.patientId);
        
        if (phone) patient.phone = phone;
        if (newPassword && newPassword.trim() !== "") patient.password = await bcrypt.hash(newPassword, 10);
        if (req.file) patient.image = "/uploads/" + req.file.filename;
        
        await patient.save();
        res.redirect('/profile'); 
    } catch (e) { res.redirect('/profile?error=true'); }
};

exports.postComment = async (req, res) => {
    try {
        if (!req.session.patientId) return res.json({ success: false, message: "Giriş yapmalısınız." });
        const { message, rating } = req.body;
        const patient = await Patient.findById(req.session.patientId);
        
        await Comment.create({
            name: req.session.patientName, comment: message, rating: parseInt(rating),
            image: patient.image || "/images/default-user.png", approved: true 
        });
        res.json({ success: true, message: "Yorumunuz yayınlandı!" });
    } catch (error) { res.json({ success: false, message: "Hata." }); }
};

exports.sendMessage = async (req, res) => {
    try { 
        const errors = validationResult(req);
        if (!errors.isEmpty()) return res.json({ success: false, message: errors.array()[0].msg });
        await Message.create(req.body); 
        res.json({ success: true, message: "Mesajınız iletildi!" }); 
    } 
    catch (error) { res.json({ success: false, message: "Hata." }); }
};

exports.getDoktorlar = async (req, res) => {
    try {
        const doctors = await Doctor.find();
        res.render('doktorlar', { doctorList: doctors });
    } catch (error) { res.redirect('/home'); }
};

exports.addDoctor = async (req, res) => { 
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.json({ success: false, message: errors.array()[0].msg });
        }
        
        const { name, title, department } = req.body;
        let imagePath = req.file ? "/uploads/" + req.file.filename : "/images/default-user.png";
        
        await Doctor.create({ name, title, department, image: imagePath });
        res.json({ success: true, message: "Doktor başarıyla eklendi." }); 
    } catch(e) { 
        console.error(e);
        res.json({ success: false, message: "Veritabanı hatası oluştu." });
    }
};

exports.updateDoctor = async (req, res) => {
    try {
        const { id, name, title, department } = req.body;
        const updateData = { name, title, department };
        if (req.file) updateData.image = '/uploads/' + req.file.filename;
        
        await Doctor.findByIdAndUpdate(id, updateData);
        res.redirect('/admin');
    } catch (error) { res.redirect('/admin'); }
};

exports.deleteDoctor = async (req, res) => { 
    try { await Doctor.findByIdAndDelete(req.body.id); res.json({ success: true }); } 
    catch(e) { res.json({ success: false }); }
};

exports.getNewsPage = async (req, res) => {
    try {
        const newsList = await News.find().sort({ createdAt: -1 });
        res.render('duyurular', { newsList: newsList });
    } catch (error) { res.redirect('/'); }
};

exports.getNewsDetail = async (req, res) => {
    try {
        const newsItem = await News.findOne({ slug: req.params.slug });
        if(!newsItem) return res.redirect('/duyurular');
        res.render('haber-detay', { news: newsItem });
    } catch (err) { res.redirect('/duyurular'); }
};

exports.addNews = async (req, res) => { 
    try {
        let imagePath = req.file ? "/uploads/" + req.file.filename : "";
        await News.create({ 
            title: req.body.title, content: req.body.content, 
            slug: slugify(req.body.title), date: new Date().toLocaleDateString('tr-TR'), image: imagePath 
        }); 
        res.json({ success: true }); 
    } catch(e) { console.log(e); res.json({ success: false }); }
};

exports.updateNews = async (req, res) => {
    try {
        const { id, title, content } = req.body;
        const news = await News.findById(id);
        if (!news) return res.redirect('/admin');

        news.title = title;
        news.content = content;
        news.slug = slugify(title); 
        if (req.file) news.image = "/uploads/" + req.file.filename;

        await news.save();
        res.redirect('/admin');
    } catch (error) { console.log(error); res.redirect('/admin'); }
};

exports.deleteNews = async (req, res) => { 
    try { await News.findByIdAndDelete(req.body.id); res.json({ success: true }); } 
    catch(e) { res.json({ success: false }); }
};

exports.getGallery = async (req, res) => {
    try {
        const images = await Gallery.find().sort({ date: -1 });
        res.render('galeri', { galleryList: images });
    } catch (error) { res.redirect('/'); }
};

exports.addGalleryImage = async (req, res) => {
    try {
        if (!req.file) return res.json({ success: false, message: "Lütfen bir resim seçin!" });
        const imagePath = "/uploads/" + req.file.filename;
        await Gallery.create({ title: req.body.title || "Galeri Resmi", image: imagePath });
        res.json({ success: true, message: "Resim galeriye eklendi!" });
    } catch (e) { console.log(e); res.json({ success: false, message: "Hata oluştu." }); }
};

exports.deleteGalleryImage = async (req, res) => {
    try {
        await Gallery.findByIdAndDelete(req.body.id);
        res.json({ success: true });
    } catch (e) { res.json({ success: false }); }
};

exports.addDepartment = async (req, res) => {
    try { await Department.create({ name: req.body.name }); res.json({ success: true }); } 
    catch (e) { res.json({ success: false }); }
};

exports.deleteDepartment = async (req, res) => {
    try { await Department.findByIdAndDelete(req.body.id); res.json({ success: true }); } 
    catch (e) { res.json({ success: false }); }
};

exports.getAbout = async (req, res) => {
    try {
        const doctorCount = await Doctor.countDocuments();
        const deptCount = await Department.countDocuments();
        const patientCount = (await Patient.countDocuments()) + 100;
        const comments = await Comment.find({ approved: true });
        let satisfaction = 100;
        if (comments.length > 0) {
            const totalRating = comments.reduce((sum, c) => sum + c.rating, 0);
            satisfaction = Math.round((totalRating / (comments.length * 5)) * 100);
        }
        res.render('hakkimizda', {
            stats: { doctors: doctorCount, departments: deptCount, patients: patientCount, satisfaction: satisfaction }
        });
    } catch (error) { res.redirect('/'); }
};

exports.getSitemap = async (req, res) => {
    try {
        const baseUrl = "http://localhost:3000"; 
        const staticUrls = ['', '/hakkimizda', '/doktorlar', '/randevu', '/iletisim', '/duyurular', '/galeri'];
        let xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;
        staticUrls.forEach(url => {
            xml += `<url><loc>${baseUrl}${url}</loc><changefreq>daily</changefreq><priority>0.8</priority></url>`;
        });
        const news = await News.find();
        news.forEach(n => {
            if(n.slug) xml += `<url><loc>${baseUrl}/haber/${n.slug}</loc><lastmod>${new Date(n.createdAt).toISOString().split('T')[0]}</lastmod></url>`;
        });
        xml += `</urlset>`;
        res.header('Content-Type', 'application/xml');
        res.send(xml);
    } catch(err) { res.status(500).end(); }
};

exports.getIndex = (req, res) => res.render('index');
exports.getContact = (req, res) => res.render('iletisim');