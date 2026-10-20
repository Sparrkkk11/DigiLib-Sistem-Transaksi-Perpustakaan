import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LoaderCircle, LockKeyhole } from 'lucide-react';
import { apiFetch } from '../../../services/apiFetch.js';
import { API_BASE_URL } from '../../../config/apiConfig';

const inputClasses = "h-12 w-full rounded-[14px] border-[1.5px] border-[#cfcbbd] bg-white px-4.5 text-[15px] text-[#14231b] outline-none transition-colors placeholder:text-[#55645b]/70 focus:border-[#1f5a3d] focus:ring-2 focus:ring-[#1f5a3d]/15 disabled:cursor-wait disabled:opacity-60 [@media(min-height:800px)]:h-13";
const passwordFields = [
    { name: 'newPassword', label: 'Kata sandi baru', placeholder: 'Buat kata sandi baru' },
    { name: 'confirmPassword', label: 'Konfirmasi kata sandi baru', placeholder: 'Ulangi kata sandi baru' },
];

const FormForgot = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({ identifier: '', newPassword: '', confirmPassword: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const handleChange = ({ target }) => setFormData(current => ({ ...current, [target.name]: target.value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (isLoading) return;
        if (formData.newPassword.length < 8) {
            setError('Kata sandi minimal 8 karakter.');
            return;
        }
        if (formData.newPassword !== formData.confirmPassword) {
            setError('Konfirmasi kata sandi tidak sama.');
            return;
        }
        setError('');
        setIsLoading(true);
        try {
            const identifier = formData.identifier.trim();
            const response = await apiFetch(`${API_BASE_URL}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier, newPassword: formData.newPassword }),
            });
            if (response.ok) {
                navigate(`/waiting-reset/${encodeURIComponent(identifier)}`);
            } else {
                setError('Gagal mengirim permintaan. Periksa kembali NIS / NIP Anda.');
            }
        } catch (requestError) {
            setError(requestError.message || 'Permintaan belum berhasil. Silakan coba lagi.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section aria-labelledby="forgot-title" className="flex w-full max-w-115 flex-col gap-5 rounded-4xl border border-[#e4e1d6] bg-white px-6 py-6 shadow-[0_24px_60px_rgba(20,35,27,0.08)] sm:px-10 [@media(min-height:800px)]:gap-7 [@media(min-height:800px)]:py-10">
            <div className="flex flex-col gap-3">
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-[18px] bg-[#e3ede6] text-[#1f5a3d] [@media(min-height:800px)]:size-14">
                    <LockKeyhole size={26} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h1 id="forgot-title" className="m-0 font-display text-[38px] leading-none font-normal tracking-[-0.01em] sm:text-[44px]">Lupa kata sandi?</h1>
                <div className="h-30 shrink-0 min-[400px]:h-24 sm:h-18">
                    {error ? (
                        <div id="forgot-feedback" role="alert" tabIndex={0} className="h-full overflow-y-auto rounded-[14px] bg-[#fbe9e7] px-4 py-3.5 text-sm leading-5 font-semibold wrap-break-word text-[#8a1f11]">{error}</div>
                    ) : (
                        <p className="m-0 text-[15px] leading-6 text-[#3d4b43]">Masukkan NIS / NISN / NIP dan kata sandi baru yang Anda inginkan. Permintaan akan diperiksa oleh admin.</p>
                    )}
                </div>
            </div>
            <form onSubmit={handleSubmit} aria-busy={isLoading} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="forgot-identifier" className="text-sm font-bold">NIS / NISN / NIP</label>
                    <input id="forgot-identifier" name="identifier" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="Masukkan nomor identitas" required disabled={isLoading} value={formData.identifier} onChange={handleChange} aria-describedby={error ? 'forgot-feedback' : undefined} className={inputClasses} />
                </div>
                {passwordFields.map(field => (
                    <div key={field.name} className="flex flex-col gap-1.5">
                        <label htmlFor={`forgot-${field.name}`} className="text-sm font-bold">{field.label}</label>
                        <div className="relative">
                            <input id={`forgot-${field.name}`} name={field.name} type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder={field.placeholder} required disabled={isLoading} value={formData[field.name]} onChange={handleChange} aria-describedby={error ? 'forgot-feedback' : undefined} className={`${inputClasses} ${field.name === 'newPassword' ? 'pr-14' : ''}`} />
                            {field.name === 'newPassword' && (
                                <button type="button" disabled={isLoading} onClick={() => setShowPassword(current => !current)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} aria-pressed={showPassword} className="absolute top-0.5 right-1 inline-flex size-11 cursor-pointer items-center justify-center rounded-xl text-[#3d4b43] hover:text-[#1f5a3d] focus-visible:outline-2 focus-visible:outline-[#1f5a3d] disabled:cursor-wait [@media(min-height:800px)]:top-1">
                                    {showPassword ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
                                </button>
                            )}
                        </div>
                    </div>
                ))}
                <button type="submit" disabled={isLoading} className="mt-2 inline-flex min-h-13 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1f5a3d] px-6 text-base font-bold text-white transition-colors hover:bg-[#163f2b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] disabled:cursor-wait disabled:opacity-60">
                    {isLoading && <LoaderCircle size={18} aria-hidden="true" className="motion-safe:animate-spin" />}
                    {isLoading ? 'Memproses...' : 'Kirim permintaan'}
                </button>
            </form>
        </section>
    );
};

export default FormForgot;
