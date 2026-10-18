import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff } from 'lucide-react';
import LogoJudul from "../../../assets/LogoJudul.png"
import toast from 'react-hot-toast';
import { loginAdmin, loginUser } from "../../../services/authService";
import FormQrLogin from "./FormQrLogin";

const FormLogin = ({type}) => {
    const isAdmin = type === "admin";

    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [isScannerOpen, setIsScannerOpen] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const loginService = isAdmin ? loginAdmin : loginUser;
            const data = await loginService({ email, password });

            const expectedRole = isAdmin ? "ADMIN" : "MEMBER";
            if (data.user.role !== expectedRole) {
                throw new Error(
                    isAdmin 
                    ? "Akses ditolak! Ini adalah area khusus Admin." 
                    : "Akses ditolak! Silahkan login di halaman Admin."
                );
            }

            const tokenKey = isAdmin ? 'admin_token' : 'user_token';
            const userKey = isAdmin ? 'admin_user' : 'user_data';
            
            localStorage.setItem(tokenKey, data.token);
            localStorage.setItem(userKey, JSON.stringify(data.user));

            const successMessage = isAdmin 
                ? "Berhasil login! Halo, Admin 👋" 
                : `Berhasil login! Halo, ${data.user.name} 👋`;
            
            const redirectPath = isAdmin 
                ? '/admin/dashboard' 
                : '/user/dashboard/discover';

            toast.success(successMessage);
            navigate(redirectPath);
        } catch (err) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return(
        <div className="w-full max-w-sm">
            <div className="mb-8 text-center">
                <img src={LogoJudul} alt="DigiLab" className="h-20 mx-auto mb-4" />
                {isAdmin ? (
                    <h2 className="text-3xl font-extrabold text-gray-800 mb-2">Masuk Admin</h2> 
                ) : (
                    <h2 className="text-3xl font-extrabold text-gray-800 mb-2">Masuk User</h2>
                )}
                <p className="text-gray-500 text-sm">Senang melihat Anda kembali!</p>
            </div>

            {/* pesan error */}
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm text-center">
                    {error}
                </div>
            )}

            {isScannerOpen ? (
                <FormQrLogin type={type} setIsScannerOpen={setIsScannerOpen} />
            ) : (
                <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
                    {/* input email/identifier */}
                    <div>
                        <input 
                            type="text" 
                            placeholder="Email/NIS/NISN/NIP"
                            className="w-full bg-gray-100 px-5 py-3 rounded-full text-sm outline-none focus:ring-2 focus:ring-green-800 transition"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    {/* input password */}
                    <div className="relative w-full"> 
                        <input 
                            type={showPassword ? 'text' : 'password'} 
                            placeholder="Password"
                            className="w-full bg-gray-100 pl-5 pr-12 py-3 rounded-full text-sm outline-none focus:ring-2 focus:ring-green-800 transition"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        <button
                            type="button"
                            onClick={togglePasswordVisibility}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-green-800 transition-colors"
                        >
                            {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                        </button>
                    </div>

                    {/* Forgot password */}
                    {!isAdmin && (
                        <div className="text-sm text-right pr-2">
                            <Link to="/forgot-password" className="text-green-800 font-bold hover:underline">Lupa Password?</Link>
                        </div>
                    )}

                    {/* login button */}
                    <div className="flex justify-center">
                        <button
                            type="submit"
                            disabled={isLoading} 
                            className={`w-full text-white font-bold px-6 py-3 rounded-full shadow-lg transition mt-4 ${isLoading ? 'bg-gray-400' : 'bg-green-800 hover:bg-green-900'}`}
                        >
                            {isLoading ? 'Memproses...' : 'Masuk'}
                        </button>
                    </div>

                    <div className="relative flex items-center py-4">
                        <div className="grow border-t border-gray-200"></div>
                        <span className="shrink-0 mx-4 text-gray-400 text-sm font-bold">ATAU</span>
                        <div className="grow border-t border-gray-200"></div>
                    </div>

                    <button 
                        type="button" 
                        onClick={() => setIsScannerOpen(true)}
                        className="w-full flex items-center justify-center gap-2 bg-white text-[#4e8a68] border-2 border-[#4e8a68] font-bold px-6 py-3 rounded-full shadow-sm hover:bg-green-50 transition"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h6v6H4z"/><path d="M14 4h6v6h-6z"/><path d="M4 14h6v6H4z"/><path d="M14 14h6v6h-6z"/></svg>
                        Scan Kartu
                    </button>

                    {/* register */}
                    {!isAdmin && (
                        <div className="flex gap-1.5 text-sm justify-center pt-2">
                            <p className="text-center text-sm text-gray-500 mt-4">
                                Belum punya akun? <Link to="/register-user" className="text-green-800 font-bold hover:underline">Daftar</Link>
                            </p>
                        </div>
                    )}
                </form>
            )}
        </div>
    )
}

export default FormLogin;