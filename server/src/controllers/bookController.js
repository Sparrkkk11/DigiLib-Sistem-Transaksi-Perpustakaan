import { prisma } from "../config/db.js";
import { generateUniqueBookBarcode } from "../utils/barcode.js";

// Ambil semua data buku
export const getAllBooks = async (req, res) => {
    try {
        const books = await prisma.book.findMany({
            include: { genres: true, favorites: true },
            orderBy: { createdAt: 'desc' } // Urutkan dari yang terbaru
        });
        res.status(200).json(books);
    } catch (error) {
        res.status(500).json({ message: "Gagal mengambil data buku", error: error.message });
    }
};

// Ambil satu buku berdasarkan ID
export const getBookById = async (req, res) => {
    try {
        const { id } = req.params;
        const book = await prisma.book.findUnique({ where: { id: Number(id) }, include: { genres: true } });
        
        if (!book) return res.status(404).json({ message: "Buku tidak ditemukan" });
        
        res.status(200).json(book);
    } catch (error) {
        res.status(500).json({ message: "Terjadi kesalahan server", error: error.message });
    }
};

// Tambah buku baru (Khusus Admin)
export const createBook = async (req, res) => {
    try {
        const { bookCode, barCode, title, author, publisher, synopsis, stock, genreIds } = req.body;
        let normalizedBarCode = barCode?.trim() || null;

        const existingBook = await prisma.book.findUnique({ where: { bookCode } });
        if (existingBook) return res.status(400).json({ message: "Kode Buku sudah terdaftar!" });

        if (normalizedBarCode) {
            const existingBarcode = await prisma.book.findUnique({ where: { barCode: normalizedBarCode } });
            if (existingBarcode) return res.status(400).json({ message: "Barcode buku sudah terdaftar!" });
        } else {
            // Generate barcode EAN-13 unik secara otomatis jika admin tidak mengisi barcode
            normalizedBarCode = await generateUniqueBookBarcode(prisma);
        }

        const coverImageName = req.file ? req.file.filename : null;

        let parsedGenreIds = [];
        if (genreIds) {
            parsedGenreIds = JSON.parse(genreIds);
        }

        const newBook = await prisma.book.create({
            data: {
                bookCode,
                barCode: normalizedBarCode,
                title,
                author,
                publisher,
                synopsis,
                stock: Number(stock) || 1,
                coverImage: coverImageName,
                genres: {
                    connect: parsedGenreIds.map(id => ({ id: Number(id) }))
                }
            }
        });

        res.status(201).json({ message: "Buku berhasil ditambahkan!", book: newBook });
    } catch (error) {
        res.status(500).json({ message: "Gagal menambah buku", error: error.message });
    }
};

// Update data buku (Khusus Admin)
export const updateBook = async (req, res) => {
    try {
        const { id } = req.params;
        const { bookCode, barCode, title, author, publisher, synopsis, stock, genreIds } = req.body;
        const normalizedBarCode = barCode !== undefined ? (barCode?.trim() || null) : undefined;
        const coverImageName = req.file ? req.file.filename : undefined;

        if (normalizedBarCode) {
            const existingBarcode = await prisma.book.findFirst({
                where: {
                    barCode: normalizedBarCode,
                    NOT: { id: Number(id) }
                }
            });
            if (existingBarcode) return res.status(400).json({ message: "Barcode buku sudah digunakan buku lain!" });
        }

        let parsedGenreIds = [];
        if (genreIds) {
            parsedGenreIds = JSON.parse(genreIds);
        }

        const dataUpdate = {
            bookCode, title, author, publisher, synopsis, stock: Number(stock),
            genres: {
                set: [], // Putus semua genre lama dulu
                connect: parsedGenreIds.map(genreId => ({ id: Number(genreId) })) // Pasang yang baru
            }
        };

        if (normalizedBarCode !== undefined) dataUpdate.barCode = normalizedBarCode;
        if (coverImageName) dataUpdate.coverImage = coverImageName;

        const updatedBook = await prisma.book.update({
            where: { id: Number(id) },
            data: dataUpdate
        });
        
        res.status(200).json({ message: "Data buku berhasil diupdate!", book: updatedBook });
    } catch (error) {
        res.status(500).json({ message: "Gagal mengupdate buku", error: error.message });
    }
};

// Toggle Rekomendasi Buku (Fitur "Pin")
export const toggleRecommend = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Cari buku yang ingin diubah
        const book = await prisma.book.findUnique({ where: { id: Number(id) } });
        if (!book) return res.status(404).json({ message: "Buku tidak ditemukan" });

        // Balikkan nilainya (toggle)
        const updatedBook = await prisma.book.update({
            where: { id: Number(id) },
            data: { isRecommended: !book.isRecommended }
        });

        res.status(200).json({ 
            message: updatedBook.isRecommended ? "Buku ditambahkan ke Rekomendasi!" : "Buku dihapus dari Rekomendasi", 
            isRecommended: updatedBook.isRecommended 
        });
    } catch (error) {
        res.status(500).json({ message: "Gagal mengubah status rekomendasi", error: error.message });
    }
};

export const scanBook = async (req, res) => {
  try {
    const code = decodeURIComponent(req.params.code || "").trim();
    const userId = req.user.id;

    if (!code) {
      return res.status(400).json({ message: "Kode barcode atau kode buku tidak boleh kosong" });
    }

    // 1. Cari buku berdasarkan barCode atau bookCode
    const book = await prisma.book.findFirst({
      where: {
        OR: [{ barCode: code }, { bookCode: code }],
      },
      include: { genres: true },
    });

    if (!book) {
      return res.status(404).json({ message: "Buku dengan barcode atau kode tersebut tidak ditemukan" });
    }

    // 2. Cek apakah user memiliki transaksi aktif untuk buku ini
    const activeTransaction = await prisma.transaction.findFirst({
      where: {
        userId,
        bookId: book.id,
        status: { in: ["BORROWED", "PENDING_BORROW", "PENDING_RETURN"] },
      },
      orderBy: { createdAt: "desc" },
    });

    if (activeTransaction?.status === "BORROWED") {
      return res.status(200).json({
        action: "RETURN",
        message: "Buku sedang Anda pinjam, siap dikembalikan",
        book,
        transactionId: activeTransaction.id,
        transaction: { ...activeTransaction, book },
      });
    }

    if (activeTransaction?.status === "PENDING_BORROW") {
      return res.status(200).json({
        action: "PENDING_BORROW",
        message: "Pengajuan peminjaman buku ini masih menunggu persetujuan Admin",
        book,
        transactionId: activeTransaction.id,
        transaction: { ...activeTransaction, book },
      });
    }

    if (activeTransaction?.status === "PENDING_RETURN") {
      return res.status(200).json({
        action: "PENDING_RETURN",
        message: "Pengajuan pengembalian buku ini masih menunggu konfirmasi Admin",
        book,
        transactionId: activeTransaction.id,
        transaction: { ...activeTransaction, book },
      });
    }

    // 3. Jika tidak sedang dipinjam, cek stok untuk peminjaman
    if (book.stock <= 0) {
      return res.status(400).json({ message: "Stok buku sedang habis", book });
    }

    return res.status(200).json({
      action: "BORROW",
      message: "Buku tersedia untuk dipinjam",
      book,
    });
  } catch (error) {
    res.status(500).json({ message: "Gagal memproses scan buku", error: error.message });
  }
};


// Hapus buku (Khusus Admin)
export const deleteBook = async (req, res) => {
    try {
        const { id } = req.params;
        
        await prisma.book.delete({
            where: { id: Number(id) }
        });

        res.status(200).json({ message: "Buku berhasil dihapus!" });
    } catch (error) {
        res.status(500).json({ message: "Gagal menghapus buku", error: error.message });
    }
};