// middleware/auth.js (SADE VE SAĞLAM VERSİYON)
const mongoose = require('mongoose');
const { News, Visitor, Stats } = require('../models/AllModels');

const requireAdmin = (req, res, next) => {
    if (req.session.isAdmin) next();
    else res.redirect('/auth');
};

const requirePatient = (req, res, next) => {
    if (req.session.patientId) next();
    else res.redirect('/patient/auth');
};

const globalVars = async (req, res, next) => {
    res.locals.isAdmin = req.session.isAdmin || false;
    res.locals.isPatient = req.session.patientId || false;
    res.locals.patientName = req.session.patientName || null;
    res.locals.patientTc = req.session.patientTc || null;

    if (mongoose.connection.readyState !== 1) return next();

    try {
        // IP NORMALİZASYONU
        let ip =
            req.headers['x-forwarded-for']?.split(',')[0] ||
            req.socket.remoteAddress ||
            req.ip;

        if (ip === '::1') ip = '127.0.0.1';
        if (ip?.startsWith('::ffff:')) ip = ip.replace('::ffff:', '');

        const now = new Date();
        const TWO_HOURS = 2 * 60 * 60 * 1000;

        // STATS BELGESİ (TEK KAYIT)
        await Stats.updateOne(
            { name: 'site_stats' },
            { $setOnInsert: { totalVisitors: 0 } },
            { upsert: true }
        );

        const visitor = await Visitor.findOne({ ip });

        if (!visitor) {
            // YENİ ZİYARETÇİ → ATOMİK ARTIŞ
            await Visitor.create({
                ip,
                lastVisitCounter: now,
                lastActive: now
            });

            await Stats.updateOne(
                { name: 'site_stats' },
                { $inc: { totalVisitors: 1 } }
            );
        } else {
            // 2 SAAT KURALI
            if (now - visitor.lastVisitCounter > TWO_HOURS) {
                await Stats.updateOne(
                    { name: 'site_stats' },
                    { $inc: { totalVisitors: 1 } }
                );

                visitor.lastVisitCounter = now;
            }

            visitor.lastActive = now;
            await visitor.save();
        }

        const stats = await Stats.findOne({ name: 'site_stats' });

        res.locals.totalVisitors = stats.totalVisitors;

        res.locals.onlineUsers = await Visitor.countDocuments({
            lastActive: { $gte: new Date(Date.now() - 5 * 60 * 1000) }
        });

        res.locals.newsList = await News.find().sort({ createdAt: -1 });

        next();
    } catch (err) {
        console.error('Sayaç Hatası:', err);
        next();
    }
};

module.exports = { requireAdmin, requirePatient, globalVars };
