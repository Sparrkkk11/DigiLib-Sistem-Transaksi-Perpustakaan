import { useEffect, useMemo, useState } from 'react';
import JsBarcode from 'jsbarcode';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';

const sanitizeFilename = (name) =>
    String(name || 'code')
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'code';

export const BarcodeImage = ({ value, label = 'Barcode buku', filename }) => {
    const dataUrl = useMemo(() => {
        if (!value) return '';
        const canvas = document.createElement('canvas');
        const isEan13 = /^\d{13}$/.test(value);
        try {
            JsBarcode(canvas, value, {
                format: isEan13 ? 'EAN13' : 'CODE128',
                width: 2.2,
                height: 64,
                displayValue: true,
                fontSize: 16,
                font: 'monospace',
                margin: 12,
                background: '#ffffff',
                lineColor: '#14231b',
            });
            return canvas.toDataURL('image/png');
        } catch {
            try {
                JsBarcode(canvas, value, {
                    format: 'CODE128',
                    width: 2,
                    height: 64,
                    displayValue: true,
                    fontSize: 16,
                    font: 'monospace',
                    margin: 12,
                    background: '#ffffff',
                    lineColor: '#14231b',
                });
                return canvas.toDataURL('image/png');
            } catch {
                return '';
            }
        }
    }, [value]);

    if (!value || !dataUrl) {
        return <p className="text-xs text-[#55645b]">Barcode belum tersedia.</p>;
    }

    const downloadName = `${sanitizeFilename(filename || `barcode-${value}`)}.png`;

    return (
        <div className="flex w-full flex-col items-center gap-2.5 rounded-2xl border border-[#d6e2da] bg-white p-3.5 shadow-xs">
            <img
                src={dataUrl}
                alt={`${label} ${value}`}
                className="h-auto max-h-24 w-full max-w-60 object-contain"
            />
            <div className="flex w-full items-center justify-between gap-2 border-t border-[#f0ede2] pt-2">
                <span className="text-[11px] font-semibold text-[#55645b]">Klik kanan atau simpan PNG</span>
                <a
                    href={dataUrl}
                    download={downloadName}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#e3ede6] px-3 py-1 text-xs font-bold text-[#1f5a3d] transition-colors hover:bg-[#d2e4d8]"
                >
                    <Download size={13} aria-hidden="true" />
                    Simpan
                </a>
            </div>
        </div>
    );
};

export const QrCodeImage = ({ value, label = 'QR Code anggota', filename }) => {
    const [dataUrl, setDataUrl] = useState('');

    useEffect(() => {
        if (!value) return undefined;
        let cancelled = false;
        QRCode.toDataURL(value, {
            width: 320,
            margin: 2,
            color: {
                dark: '#14231b',
                light: '#ffffff',
            },
        })
            .then((url) => {
                if (!cancelled) setDataUrl(url);
            })
            .catch(() => {
                if (!cancelled) setDataUrl('');
            });

        return () => {
            cancelled = true;
        };
    }, [value]);

    if (!value) {
        return <p className="text-xs text-[#55645b]">QR Code belum tersedia.</p>;
    }

    const downloadName = `${sanitizeFilename(filename || `qrcode-${value}`)}.png`;

    return (
        <div className="flex w-full flex-col items-center gap-3 rounded-2xl border border-[#e4e1d6] bg-[#fbfaf6] p-4">
            {dataUrl ? (
                <img
                    src={dataUrl}
                    alt={label}
                    className="size-40 rounded-xl border border-[#e4e1d6] bg-white p-2 object-contain shadow-xs"
                />
            ) : (
                <div className="flex size-40 items-center justify-center rounded-xl border border-[#e4e1d6] bg-white text-xs text-[#55645b]">
                    Memuat QR...
                </div>
            )}
            <div className="flex w-full items-center justify-between gap-2">
                <div className="min-w-0">
                    <p className="text-xs font-bold text-[#14231b]">QR Code Kartu</p>
                    <p className="text-[11px] text-[#55645b]">Klik kanan gambar atau unduh PNG</p>
                </div>
                {dataUrl && (
                    <a
                        href={dataUrl}
                        download={downloadName}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#1f5a3d] px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#14382a]"
                    >
                        <Download size={13} aria-hidden="true" />
                        Simpan QR
                    </a>
                )}
            </div>
        </div>
    );
};
