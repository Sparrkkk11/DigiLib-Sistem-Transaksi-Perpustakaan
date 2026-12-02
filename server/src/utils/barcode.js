import crypto from "crypto";

// Hitung check digit standar EAN-13 dari 12 digit awal
export const computeEan13CheckDigit = (twelveDigits) => {
    let sum = 0;
    for (let i = 0; i < 12; i++) {
        const digit = Number(twelveDigits[i]);
        sum += i % 2 === 0 ? digit : digit * 3;
    }
    return (10 - (sum % 10)) % 10;
};

// Buat barcode EAN-13 dengan prefix 200 (prefix internal/perpustakaan GS1)
export const buildEan13Barcode = (numericBody) => {
    const body = String(numericBody).replace(/\D/g, "").padStart(9, "0").slice(-9);
    const twelveDigits = `200${body}`;
    const checkDigit = computeEan13CheckDigit(twelveDigits);
    return `${twelveDigits}${checkDigit}`;
};

// Generate barcode EAN-13 acak yang dijamin unik di database
export const generateUniqueBookBarcode = async (prisma) => {
    for (let attempt = 0; attempt < 20; attempt++) {
        const randomNineDigits = crypto.randomInt(100000000, 999999999);
        const candidate = buildEan13Barcode(randomNineDigits);
        const existing = await prisma.book.findUnique({
            where: { barCode: candidate },
            select: { id: true },
        });
        if (!existing) return candidate;
    }
    throw new Error("Gagal membuat kode barcode unik untuk buku.");
};
