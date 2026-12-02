import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SECRET_KEY = process.env.JWT_SECRET || "kunci_rahasia_digilib_2026";

export const register = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;
        const normalizedEmail = email?.trim().toLowerCase();

        // Validasi field wajib
        if (!name?.trim() || !normalizedEmail || !password) {
            return res.status(400).json({ message: "Semua field (nama, email, password) wajib diisi!" });
        }

        if (password.length < 8) {
            return res.status(400).json({ message: "Password minimal harus 8 karakter!" });
        }

        // Cek email
        const existingEmail = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (existingEmail) {
            return res.status(400).json({ message: "Email sudah terdaftar!" });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Masukkan ke database
        const user = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                role: role || "MEMBER",
                isApproved: false,
            },
        });

        // Notifikasi real-time pendaftaran baru
        const io = req.app.get("io");
        io.emit("new_request", {
            type: "register",
            message: `Pendaftaran baru: ${user.name}`,
        });

        res.status(201).json({ message: "Registrasi berhasil!", user });
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(400).json({ message: "Email sudah terdaftar!" });
        }
        res.status(500).json({ message: "Terjadi kesalahan server", error: error.message });
    }
};

export const checkRegistrationStatus = async (req, res) => {
    try {
        const email = decodeURIComponent(req.params.email || "").trim().toLowerCase();
        const user = await prisma.user.findUnique({
            where: { email },
            select: { isApproved: true },
        });

        if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

        res.status(200).json({ approved: user.isApproved });
    } catch (error) {
        res.status(500).json({ message: "Error", error: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const { email, loginId, password } = req.body;
        const userEmail = (email || loginId || "").trim().toLowerCase();

        // Cari user berdasarkan email
        const user = await prisma.user.findUnique({
            where: { email: userEmail },
        });

        if (!user) {
            return res.status(404).json({ message: "Pengguna tidak ditemukan! Periksa kembali email Anda." });
        }

        // Cek password
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: "Password salah!" });
        }

        // Cek persetujuan Admin
        if (user.role === "MEMBER" && !user.isApproved) {
            return res.status(403).json({ message: "Akun Anda belum di-ACC oleh Admin. Harap tunggu." });
        }

        // Bikin Token (JWT)
        const token = jwt.sign(
            { id: user.id, role: user.role },
            SECRET_KEY,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login berhasil!",
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
        });
    } catch (error) {
        res.status(500).json({ message: "Terjadi kesalahan server", error: error.message });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email, newPassword } = req.body;
        const normalizedEmail = email?.trim().toLowerCase();

        if (!normalizedEmail || !newPassword) {
            return res.status(400).json({ message: "Email dan password baru wajib diisi!" });
        }

        const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
        if (!user) return res.status(404).json({ message: "User dengan email tersebut tidak ditemukan!" });

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { email: normalizedEmail },
            data: {
                isResetPending: true,
                pendingNewPassword: hashedPassword,
            },
        });

        const io = req.app.get("io");
        io.emit("new_request", {
            type: "password",
            message: `Permintaan ganti password: ${normalizedEmail}`,
        });

        res.status(200).json({ message: "Permintaan reset password terkirim!" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

export const checkResetStatus = async (req, res) => {
    try {
        const email = decodeURIComponent(req.params.email || "").trim().toLowerCase();
        const user = await prisma.user.findUnique({
            where: { email },
            select: { isResetPending: true },
        });

        if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

        res.status(200).json({ approved: !user.isResetPending });
    } catch (error) {
        res.status(500).json({ message: "Error", error: error.message });
    }
};

export const loginQR = async (req, res) => {
    try {
        const { qrSecret } = req.body;

        if (!qrSecret) return res.status(400).json({ message: "QR Secret tidak boleh kosong" });

        // Cari user berdasarkan qrSecret yang di-scan
        const user = await prisma.user.findUnique({ where: { qrSecret } });

        if (!user) {
            return res.status(401).json({ message: "QR Code tidak valid atau tidak dikenali!" });
        }

        if (!user.isApproved) {
            return res.status(403).json({ message: "Akun kamu belum disetujui oleh Admin." });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role },
            SECRET_KEY,
            { expiresIn: "1d" }
        );

        const { password: _password, qrSecret: _secret, pendingNewPassword: _pending, ...safeUser } = user;

        res.status(200).json({
            message: "Login dengan QR Code berhasil!",
            token,
            user: safeUser,
        });
    } catch (error) {
        res.status(500).json({ message: "Terjadi kesalahan server", error: error.message });
    }
};
