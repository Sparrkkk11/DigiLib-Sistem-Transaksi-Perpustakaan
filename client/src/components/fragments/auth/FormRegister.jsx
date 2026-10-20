import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import LogoHijau from "../../../assets/logoHijau.png";
import { registerUser } from "../../../services/authService";

const fields = [
    { name: "identifier", label: "NIS / NISN / NIP", placeholder: "Nomor identitas", type: "text", autoComplete: "username" },
    { name: "name", label: "Nama lengkap", placeholder: "Nama lengkap", type: "text", autoComplete: "name" },
    { name: "email", label: "Email", placeholder: "nama@email.com", type: "email", autoComplete: "email" },
];
const passwordFields = [
    { name: "password", label: "Kata sandi", placeholder: "Kata sandi" },
    { name: "confirmPassword", label: "Konfirmasi", placeholder: "Ulangi kata sandi" },
];
const inputClasses = "h-11.5 w-full rounded-[14px] border-[1.5px] border-[#cfcbbd] bg-white px-4 text-sm text-[#14231b] outline-none transition-colors placeholder:text-[#55645b]/70 focus:border-[#1f5a3d] focus:ring-2 focus:ring-[#1f5a3d]/15 disabled:cursor-wait disabled:opacity-60";

const FormRegister = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ identifier: "", name: "", email: "", password: "", confirmPassword: "" });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [visiblePasswords, setVisiblePasswords] = useState({ password: false, confirmPassword: false });

    const handleChange = ({ target }) => {
        setFormData(current => ({ ...current, [target.name]: target.value }));
    };

    const handleRegister = async (event) => {
        event.preventDefault();
        if (isLoading) return;
        if (formData.password.length < 8) {
            setError("Kata sandi minimal 8 karakter.");
            return;
        }
        if (formData.password !== formData.confirmPassword) {
            setError("Kata sandi dan konfirmasi tidak cocok. Silakan periksa kembali.");
            return;
        }

        setIsLoading(true);
        setError("");
        try {
            const identifier = formData.identifier.trim();
            await registerUser({ identifier, name: formData.name.trim(), email: formData.email.trim(), password: formData.password });
            navigate(`/waiting-approval/${encodeURIComponent(identifier)}`);
        } catch (registrationError) {
            setError(registrationError.message || "Pendaftaran belum berhasil. Silakan coba lagi.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex w-full max-w-115 flex-col gap-5">
            <div className="flex flex-col gap-3">
                <img src={LogoHijau} alt="DigiLib SMEKDA" className="h-9 w-auto self-start" />
                <h1 className="m-0 font-display text-[40px] leading-none font-normal tracking-[-0.01em]">Daftar akun baru</h1>
                <div className="h-6 shrink-0">
                    {error ? (
                        <div id="register-feedback" role="alert" tabIndex={0} className="h-full overflow-y-auto rounded bg-[#fbe9e7] px-2 text-xs leading-6 font-semibold wrap-break-word text-[#8a1f11]">{error}</div>
                    ) : (
                        <p className="m-0 text-sm leading-6 text-[#3d4b43]">Akun akan aktif setelah disetujui admin.</p>
                    )}
                </div>
            </div>

            <form onSubmit={handleRegister} aria-busy={isLoading} className="grid gap-3.5 min-[480px]:grid-cols-2">
                {fields.map(field => (
                    <div key={field.name} className={`flex min-w-0 flex-col gap-1.5 ${field.name === "email" ? "min-[480px]:col-span-2" : ""}`}>
                        <label htmlFor={`register-${field.name}`} className="text-sm font-bold">{field.label}</label>
                        <input
                            id={`register-${field.name}`}
                            name={field.name}
                            type={field.type}
                            autoComplete={field.autoComplete}
                            placeholder={field.placeholder}
                            spellCheck={field.name === "name"}
                            autoCapitalize={field.name === "name" ? "words" : "none"}
                            value={formData[field.name]}
                            onChange={handleChange}
                            aria-describedby={error ? "register-feedback" : undefined}
                            disabled={isLoading}
                            required
                            className={inputClasses}
                        />
                    </div>
                ))}
                <div className="grid gap-3.5 min-[480px]:col-span-2 min-[480px]:grid-cols-2">
                    {passwordFields.map(field => (
                        <div key={field.name} className="flex min-w-0 flex-col gap-1.5">
                            <label htmlFor={`register-${field.name}`} className="text-[13px] font-bold">{field.label}</label>
                            <div className="relative">
                                <input
                                    id={`register-${field.name}`}
                                    name={field.name}
                                    type={visiblePasswords[field.name] ? "text" : "password"}
                                    autoComplete="new-password"
                                    placeholder={field.placeholder}
                                    value={formData[field.name]}
                                    onChange={handleChange}
                                    aria-describedby={error ? "register-feedback" : undefined}
                                    disabled={isLoading}
                                    required
                                    className={`${inputClasses} pr-12 text-sm`}
                                />
                                <button type="button" disabled={isLoading} onClick={() => setVisiblePasswords(current => ({ ...current, [field.name]: !current[field.name] }))} aria-label={`${visiblePasswords[field.name] ? "Sembunyikan" : "Tampilkan"} ${field.label.toLowerCase()}`} aria-pressed={visiblePasswords[field.name]} className="absolute top-1 right-1 inline-flex size-10 cursor-pointer items-center justify-center rounded-xl text-[#3d4b43] hover:text-[#1f5a3d] focus-visible:outline-2 focus-visible:outline-[#1f5a3d] disabled:cursor-wait">
                                    {visiblePasswords[field.name] ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
                <button type="submit" disabled={isLoading} className="mt-1 inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#2f5b40] px-6 text-base font-bold text-white transition-colors hover:bg-[#163f2b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] disabled:cursor-wait disabled:opacity-60 min-[480px]:col-span-2">
                    {isLoading && <LoaderCircle size={18} aria-hidden="true" className="motion-safe:animate-spin" />}
                    {isLoading ? "Memproses..." : "Daftar sekarang"}
                </button>
                <p className="mt-1 mb-0 text-center text-sm leading-6 text-[#3d4b43] min-[480px]:col-span-2">Sudah punya akun? <Link to="/login-user" className="font-bold text-[#1f5a3d] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]">Masuk</Link></p>
            </form>
        </div>
    );
};

export default FormRegister;
