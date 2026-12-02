import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Camera, CameraOff, Clock, Keyboard, LoaderCircle, RotateCw, ScanBarcode, Sparkles } from 'lucide-react';
import { toast } from 'react-hot-toast';
import useDocumentTitle from '../../../hooks/useDocumentTitle';
import { memberRequest } from '../../../services/memberService';
import { FormError, PanelButton } from '../../../components/common/PanelUI';
import { BookCover, MemberPageHeader } from '../../../components/fragments/member/MemberUI';
import { memberPageClass } from '../../../components/fragments/member/memberStyles';
import BorrowModal from '../../../components/fragments/member/BorrowModal';
import ReturnModal from '../../../components/fragments/member/ReturnModal';

const BARCODE_FORMATS = [
    Html5QrcodeSupportedFormats.EAN_13,
    Html5QrcodeSupportedFormats.EAN_8,
    Html5QrcodeSupportedFormats.CODE_128,
    Html5QrcodeSupportedFormats.CODE_39,
    Html5QrcodeSupportedFormats.UPC_A,
    Html5QrcodeSupportedFormats.UPC_E,
    Html5QrcodeSupportedFormats.ITF,
    Html5QrcodeSupportedFormats.CODABAR,
    Html5QrcodeSupportedFormats.QR_CODE,
];

const FastTransaction = () => {
    useDocumentTitle('Transaksi Cepat');
    const navigate = useNavigate();
    const readerId = useId().replaceAll(':', '');
    const reduceMotion = useReducedMotion();

    const [cameraEnabled, setCameraEnabled] = useState(true);
    const [cameraState, setCameraState] = useState('starting');
    const [cameraError, setCameraError] = useState('');
    const [cameraAttempt, setCameraAttempt] = useState(0);

    const [manualCode, setManualCode] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [scanError, setScanError] = useState('');
    const [pendingResult, setPendingResult] = useState(null);

    const [borrowBook, setBorrowBook] = useState(null);
    const [returnTrx, setReturnTrx] = useState(null);

    const processingRef = useRef(false);
    const modalOpen = Boolean(borrowBook || returnTrx);
    const scannerPaused = !cameraEnabled || modalOpen || Boolean(pendingResult);

    const processCode = useCallback(async (rawCode) => {
        const cleaned = String(rawCode || '').trim();
        if (!cleaned || processingRef.current) return;

        processingRef.current = true;
        setIsProcessing(true);
        setScanError('');
        setPendingResult(null);

        try {
            const data = await memberRequest(`/books/scan/${encodeURIComponent(cleaned)}`);
            setManualCode('');

            if (data.action === 'BORROW') {
                toast.success(`Buku ditemukan: ${data.book.title}`);
                setBorrowBook(data.book);
            } else if (data.action === 'RETURN') {
                toast.success(`Siap dikembalikan: ${data.book.title}`);
                setReturnTrx(data.transaction || { id: data.transactionId, book: data.book });
            } else if (data.action === 'PENDING_BORROW' || data.action === 'PENDING_RETURN') {
                setPendingResult(data);
            }
        } catch (err) {
            setScanError(err.message || 'Gagal memproses barcode buku. Silakan coba lagi.');
        } finally {
            setIsProcessing(false);
            processingRef.current = false;
        }
    }, []);

    useEffect(() => {
        if (scannerPaused) return undefined;

        let cancelled = false;
        let scanner;
        let startPromise;
        let stopPromise;

        const stopScanner = () => {
            if (!scanner) return Promise.resolve();
            if (!stopPromise) {
                stopPromise = (async () => {
                    if (startPromise) await startPromise.catch(() => {});
                    if (scanner.isScanning) await scanner.stop();
                    scanner.clear();
                })().catch((err) => console.error('Gagal mematikan kamera', err));
            }
            return stopPromise;
        };

        const timer = setTimeout(async () => {
            if (cancelled) return;
            setCameraState('starting');
            setCameraError('');

            try {
                scanner = new Html5Qrcode(readerId, {
                    formatsToSupport: BARCODE_FORMATS,
                    verbose: false,
                });

                startPromise = scanner.start(
                    { facingMode: 'environment' },
                    {
                        fps: 10,
                        qrbox: (viewfinderWidth, viewfinderHeight) => ({
                            width: Math.min(280, Math.floor(viewfinderWidth * 0.78)),
                            height: Math.min(150, Math.floor(viewfinderHeight * 0.45)),
                        }),
                    },
                    async (decodedText) => {
                        if (cancelled || processingRef.current) return;
                        await stopScanner();
                        if (!cancelled) {
                            await processCode(decodedText);
                        }
                    },
                    () => {}
                );

                await startPromise;
                if (cancelled) {
                    await stopScanner();
                } else {
                    setCameraState('ready');
                }
            } catch {
                if (!cancelled) {
                    setCameraError('Kamera tidak dapat diakses. Pastikan izin kamera aktif atau gunakan input manual di samping.');
                    setCameraState('error');
                }
            }
        }, 120);

        return () => {
            cancelled = true;
            clearTimeout(timer);
            void stopScanner();
        };
    }, [scannerPaused, cameraAttempt, readerId, processCode]);

    const handleManualSubmit = (event) => {
        event.preventDefault();
        if (!manualCode.trim() || isProcessing) return;
        void processCode(manualCode);
    };

    const handleResetScan = () => {
        setScanError('');
        setPendingResult(null);
        setBorrowBook(null);
        setReturnTrx(null);
        if (cameraEnabled) {
            setCameraAttempt((value) => value + 1);
        }
    };

    const handleCloseModal = () => {
        setBorrowBook(null);
        setReturnTrx(null);
        if (cameraEnabled) {
            setCameraAttempt((value) => value + 1);
        }
    };

    return (
        <div className={memberPageClass}>
            <MemberPageHeader
                title={<>Transaksi <em className="text-[#1f5a3d]">cepat</em></>}
                description="Scan barcode buku untuk langsung meminjam atau mengembalikan tanpa perlu mencari di Discover."
            >
                <PanelButton
                    variant="secondary"
                    compact
                    onClick={() => {
                        setCameraEnabled((enabled) => !enabled);
                        setCameraError('');
                    }}
                >
                    {cameraEnabled ? <CameraOff size={18} aria-hidden="true" /> : <Camera size={18} aria-hidden="true" />}
                    {cameraEnabled ? 'Matikan kamera' : 'Aktifkan kamera'}
                </PanelButton>
            </MemberPageHeader>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)]">
                {/* Area Scanner Kamera */}
                <section aria-label="Pemindai barcode buku" className="flex flex-col gap-5 rounded-3xl border border-[#e4e1d6] bg-white p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#e3ede6] text-[#1f5a3d]">
                                <ScanBarcode size={22} aria-hidden="true" />
                            </span>
                            <div>
                                <h2 className="m-0 text-base font-extrabold text-[#14231b]">Scanner kamera</h2>
                                <p className="m-0 text-xs text-[#55645b]">Mendukung barcode 1D (ISBN/EAN/Code128) dan QR code</p>
                            </div>
                        </div>
                        {cameraEnabled && !scannerPaused && cameraState === 'ready' && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3ede6] px-3 py-1 text-xs font-bold text-[#1f5a3d]">
                                <span className="size-2 rounded-full bg-[#1f5a3d] motion-safe:animate-pulse" />
                                Aktif
                            </span>
                        )}
                    </div>

                    <div className="relative flex aspect-4/3 min-h-60 w-full items-center justify-center overflow-hidden rounded-[20px] bg-[#0c241a] sm:aspect-16/10 sm:rounded-[24px]">
                        {!cameraEnabled ? (
                            <div className="flex flex-col items-center gap-3 p-6 text-center text-[#cfe3d6]">
                                <CameraOff size={44} className="opacity-60" aria-hidden="true" />
                                <p className="m-0 max-w-xs text-sm">Kamera sedang dimatikan. Aktifkan kamera atau gunakan input barcode manual.</p>
                                <PanelButton compact onClick={() => setCameraEnabled(true)}>
                                    <Camera size={16} aria-hidden="true" /> Aktifkan kamera
                                </PanelButton>
                            </div>
                        ) : (
                            <>
                                <ScanBarcode size={64} aria-hidden="true" className="absolute text-white/15" />
                                <div id={readerId} className="absolute inset-0 [&_video]:h-full! [&_video]:w-full! [&_video]:object-cover" />

                                {/* Viewfinder frame */}
                                {!scannerPaused && cameraState !== 'error' && (
                                    <div aria-hidden="true" className="pointer-events-none absolute h-[48%] w-[76%] max-w-80">
                                        <span className="absolute top-0 left-0 size-8 rounded-tl-xl border-t-4 border-l-4 border-[#f3d58b]" />
                                        <span className="absolute top-0 right-0 size-8 rounded-tr-xl border-t-4 border-r-4 border-[#f3d58b]" />
                                        <span className="absolute bottom-0 left-0 size-8 rounded-bl-xl border-b-4 border-l-4 border-[#f3d58b]" />
                                        <span className="absolute right-0 bottom-0 size-8 rounded-br-xl border-r-4 border-b-4 border-[#f3d58b]" />
                                        {cameraState === 'ready' && !isProcessing && (
                                            <Motion.span
                                                className="absolute right-[5%] left-[5%] h-0.75 rounded-sm bg-[#f3d58b] shadow-[0_0_18px_#f3d58bcc]"
                                                animate={{ top: reduceMotion ? '50%' : ['12%', '88%'] }}
                                                transition={reduceMotion ? { duration: 0 } : { duration: 2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
                                            />
                                        )}
                                    </div>
                                )}

                                {/* Status pill */}
                                {cameraState !== 'error' && (
                                    <span role="status" className="absolute bottom-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0c241a]/80 px-4 py-1.5 text-[13px] font-semibold whitespace-nowrap text-white backdrop-blur-xs">
                                        {isProcessing ? (
                                            <><LoaderCircle size={15} className="motion-safe:animate-spin text-[#f3d58b]" aria-hidden="true" /> Memeriksa buku...</>
                                        ) : scannerPaused ? (
                                            <>Scanner dijeda</>
                                        ) : cameraState === 'starting' ? (
                                            <>Menyiapkan kamera...</>
                                        ) : (
                                            <><span aria-hidden="true" className="size-2 rounded-full bg-[#f3d58b] motion-safe:animate-pulse" /> Arahkan barcode ke kotak</>
                                        )}
                                    </span>
                                )}

                                {/* Camera error overlay */}
                                {cameraState === 'error' && (
                                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#0c241a]/95 p-6 text-center">
                                        <p role="alert" className="m-0 max-w-md text-sm leading-[1.6] text-[#fbe3dc]">{cameraError}</p>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setCameraError('');
                                                setCameraState('starting');
                                                setCameraAttempt((value) => value + 1);
                                            }}
                                            className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#f3d58b] px-5 py-2 text-sm font-bold text-[#14231b] transition-colors hover:bg-[#f8e4af]"
                                        >
                                            <RotateCw size={17} aria-hidden="true" /> Coba kamera lagi
                                        </button>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {scanError && (
                        <div className="flex flex-col gap-3">
                            <FormError message={scanError} />
                            <div className="flex justify-end">
                                <PanelButton variant="secondary" compact onClick={handleResetScan}>
                                    <RotateCw size={16} aria-hidden="true" /> Scan ulang
                                </PanelButton>
                            </div>
                        </div>
                    )}

                    {/* Status card jika buku sedang menunggu ACC admin */}
                    {pendingResult && (
                        <div className="flex flex-col gap-4 rounded-2xl border border-[#e4e1d6] bg-[#fbfaf6] p-4 sm:flex-row sm:items-center">
                            <BookCover book={pendingResult.book} className="w-20 shrink-0" showTitle={false} />
                            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#fbf1d3] px-3 py-1 text-xs font-extrabold text-[#6b4e00]">
                                    <Clock size={13} aria-hidden="true" />
                                    {pendingResult.action === 'PENDING_BORROW' ? 'Menunggu ACC Pinjam' : 'Menunggu ACC Kembali'}
                                </span>
                                <h3 className="m-0 text-base font-extrabold text-[#14231b]">{pendingResult.book.title}</h3>
                                <p className="m-0 text-sm text-[#3d4b43]">{pendingResult.message}</p>
                                <div className="mt-2 flex flex-wrap gap-2.5">
                                    <Link
                                        to="/user/dashboard/transaksi"
                                        className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#1f5a3d] px-4 text-sm font-bold text-white transition-colors hover:bg-[#14382a]"
                                    >
                                        Lihat di Transaksi <ArrowRight size={15} aria-hidden="true" />
                                    </Link>
                                    <PanelButton variant="secondary" compact onClick={handleResetScan}>
                                        Scan buku lain
                                    </PanelButton>
                                </div>
                            </div>
                        </div>
                    )}
                </section>

                {/* Panel Input Manual & Panduan */}
                <div className="flex flex-col gap-6">
                    <section aria-label="Input barcode manual" className="flex flex-col gap-4 rounded-3xl border border-[#e4e1d6] bg-white p-5 sm:p-6">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#f6f4ee] text-[#1f5a3d]">
                                <Keyboard size={22} aria-hidden="true" />
                            </span>
                            <div>
                                <h2 className="m-0 text-base font-extrabold text-[#14231b]">Input manual / Scanner USB</h2>
                                <p className="m-0 text-xs text-[#55645b]">Ketik barcode buku atau kode buku (misal: AA-001)</p>
                            </div>
                        </div>

                        <form onSubmit={handleManualSubmit} className="flex flex-col gap-3">
                            <label htmlFor="fast-trx-code" className="sr-only">Barcode atau kode buku</label>
                            <input
                                id="fast-trx-code"
                                type="text"
                                value={manualCode}
                                onChange={(event) => {
                                    setManualCode(event.target.value);
                                    if (scanError) setScanError('');
                                }}
                                disabled={isProcessing}
                                placeholder="Scan atau ketik barcode / kode buku..."
                                autoComplete="off"
                                className="h-13 w-full rounded-xl border-[1.5px] border-[#cfcbbd] bg-white px-4 text-base font-semibold text-[#14231b] outline-none transition-colors focus:border-[#1f5a3d] focus:ring-2 focus:ring-[#1f5a3d]/15"
                            />
                            <PanelButton type="submit" disabled={isProcessing || !manualCode.trim()} className="w-full">
                                {isProcessing ? (
                                    <><LoaderCircle size={18} className="motion-safe:animate-spin" aria-hidden="true" /> Memproses...</>
                                ) : (
                                    <><ScanBarcode size={18} aria-hidden="true" /> Proses transaksi</>
                                )}
                            </PanelButton>
                        </form>
                    </section>

                    <section aria-label="Cara kerja transaksi cepat" className="flex flex-col gap-4 rounded-3xl border border-[#e4e1d6] bg-[#fbfaf6] p-5 sm:p-6">
                        <div className="flex items-center gap-2 text-sm font-extrabold text-[#1f5a3d]">
                            <Sparkles size={17} aria-hidden="true" />
                            <span>Cara kerja transaksi cepat</span>
                        </div>
                        <ol className="m-0 flex list-none flex-col gap-3.5 p-0 text-sm text-[#3d4b43]">
                            <li className="flex items-start gap-3">
                                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#1f5a3d] text-xs font-extrabold text-white">1</span>
                                <span>Arahkan kamera ke barcode di sampul buku, atau masukkan kode buku pada kolom input manual.</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#1f5a3d] text-xs font-extrabold text-white">2</span>
                                <span>Sistem otomatis mengenali statusmu: langsung membuka form <strong>Peminjaman</strong> jika buku tersedia, atau <strong>Pengembalian</strong> jika sedang kamu pinjam.</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#1f5a3d] text-xs font-extrabold text-white">3</span>
                                <span>Konfirmasi transaksi dalam satu klik tanpa perlu mencari buku di halaman Discover.</span>
                            </li>
                        </ol>
                    </section>
                </div>
            </div>

            {borrowBook && (
                <BorrowModal
                    book={borrowBook}
                    onClose={handleCloseModal}
                />
            )}

            {returnTrx && (
                <ReturnModal
                    transaction={returnTrx}
                    onClose={handleCloseModal}
                    onSuccess={() => navigate('/user/dashboard/transaksi')}
                />
            )}
        </div>
    );
};

export default FastTransaction;
