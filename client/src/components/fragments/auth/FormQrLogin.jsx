import { useEffect, useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Html5Qrcode } from "html5-qrcode";
import { motion as Motion, useReducedMotion } from "framer-motion";
import { QrCode, RotateCw } from "lucide-react";
import toast from "react-hot-toast";
import { loginQR } from "../../../services/authService";

const FormQrLogin = ({ type, setIsScannerOpen }) => {
    const isAdmin = type === "admin";
    const navigate = useNavigate();
    const readerId = useId().replaceAll(":", "");
    const reduceMotion = useReducedMotion();
    const [isLoading, setIsLoading] = useState(false);
    const [cameraState, setCameraState] = useState("starting");
    const [error, setError] = useState("");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;
        let processing = false;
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
                })().catch((stopError) => console.error("Gagal mematikan kamera", stopError));
            }
            return stopPromise;
        };

        const handleQRLogin = async (decodedText) => {
            if (cancelled || processing) return;
            processing = true;
            setIsLoading(true);
            await stopScanner();
            if (cancelled) return;

            let qrSecret = decodedText;
            try {
                const parsed = JSON.parse(decodedText);
                if (typeof parsed?.qrSecret === "string") qrSecret = parsed.qrSecret;
            } catch {
                // Cards can contain either a plain secret or a JSON payload.
            }

            try {
                const data = await loginQR(qrSecret.trim());
                if (cancelled) return;
                const expectedRole = isAdmin ? "ADMIN" : "MEMBER";
                if (data.user.role !== expectedRole) {
                    throw new Error(isAdmin ? "Kartu ini milik anggota. Silakan masuk di halaman anggota." : "Kartu ini milik admin. Silakan masuk di halaman admin.");
                }
                localStorage.setItem(isAdmin ? "admin_token" : "user_token", data.token);
                localStorage.setItem(isAdmin ? "admin_user" : "user_data", JSON.stringify(data.user));
                toast.success(`Berhasil masuk dengan kartu! Halo, ${data.user.name}`, { id: "qr-login-success" });
                setIsScannerOpen(false);
                navigate(isAdmin ? "/admin/dashboard" : "/user/dashboard/discover");
            } catch (loginError) {
                if (!cancelled) {
                    setError(loginError.message || "Kartu tidak dapat dibaca. Silakan coba lagi.");
                    setCameraState("error");
                }
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        const timer = setTimeout(async () => {
            if (cancelled) return;
            scanner = new Html5Qrcode(readerId);
            try {
                startPromise = scanner.start({ facingMode: "environment" }, { fps: 10 }, handleQRLogin, () => {});
                await startPromise;
                if (cancelled) await stopScanner();
                else setCameraState("ready");
            } catch {
                if (!cancelled) {
                    setError("Kamera tidak dapat diakses. Periksa izin kamera dan pastikan kamera tidak sedang digunakan aplikasi lain.");
                    setCameraState("error");
                }
            }
        }, 100);

        return () => {
            cancelled = true;
            clearTimeout(timer);
            void stopScanner();
        };
    }, [attempt, isAdmin, navigate, readerId, setIsScannerOpen]);

    return (
        <div className="flex flex-col gap-5" aria-busy={isLoading}>
            <div className="relative flex aspect-4/3 max-h-[36svh] w-full shrink-0 items-center justify-center overflow-hidden rounded-[28px] bg-[#0c241a]">
                <QrCode size={64} aria-hidden="true" className="absolute text-white/20" />
                <div id={readerId} className="absolute inset-0 [&_video]:h-full! [&_video]:w-full! [&_video]:object-cover" />
                <div aria-hidden="true" className="pointer-events-none absolute aspect-square w-[58%]">
                    <span className="absolute top-0 left-0 size-9.5 rounded-tl-xl border-t-4 border-l-4 border-[#f3d58b]" />
                    <span className="absolute top-0 right-0 size-9.5 rounded-tr-xl border-t-4 border-r-4 border-[#f3d58b]" />
                    <span className="absolute bottom-0 left-0 size-9.5 rounded-bl-xl border-b-4 border-l-4 border-[#f3d58b]" />
                    <span className="absolute right-0 bottom-0 size-9.5 rounded-br-xl border-r-4 border-b-4 border-[#f3d58b]" />
                    {cameraState === "ready" && !isLoading && <Motion.span className="absolute right-[6%] left-[6%] h-0.75 rounded-sm bg-[#f3d58b] shadow-[0_0_18px_#f3d58bcc]" animate={{ top: reduceMotion ? "50%" : ["8%", "90%"] }} transition={reduceMotion ? { duration: 0 } : { duration: 2.2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }} />}
                </div>
                {cameraState !== "error" && <span role="status" className="absolute bottom-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-[13px] font-semibold whitespace-nowrap text-white">
                    <span aria-hidden="true" className="size-2 rounded-full bg-[#f3d58b] motion-safe:animate-pulse" />
                    {isLoading ? "Memproses login..." : cameraState === "starting" ? "Menyiapkan kamera..." : "Menunggu QR code"}
                </span>}
                {cameraState === "error" && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-[#0c241a]/95 p-5 sm:p-6">
                        <p role="alert" className="m-0 max-h-24 overflow-y-auto text-center text-sm leading-[1.6] wrap-break-word text-[#fbe3dc]">{error}</p>
                        <button type="button" onClick={() => { setError(""); setCameraState("starting"); setAttempt(value => value + 1); }} className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#f3d58b] px-5 py-2 text-sm font-bold text-[#14231b] transition-colors hover:bg-[#f8e4af] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3d58b]">
                            <RotateCw size={18} aria-hidden="true" /> Coba kamera lagi
                        </button>
                    </div>
                )}
            </div>
            <p className="m-0 text-center text-sm leading-[1.6] text-[#3d4b43]">Arahkan QR code pada kartu {isAdmin ? "admin" : "anggota"} ke kamera. Pastikan kartu terang dan tidak buram.</p>
            <button type="button" disabled={isLoading} onClick={() => setIsScannerOpen(false)} className="min-h-13 cursor-pointer rounded-full border-[1.5px] border-[#1f5a3d] px-5 py-3 text-base font-bold text-[#1f5a3d] transition-colors hover:bg-[#e3ede6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] disabled:cursor-wait disabled:opacity-60">Batal, gunakan kata sandi</button>
        </div>
    );
};

export default FormQrLogin;
