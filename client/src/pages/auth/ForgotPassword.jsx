import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import FormForgot from '../../components/fragments/auth/FormForgot';
import LogoHijau from '../../assets/logoHijau.png';

const ForgotPassword = () => {
    useDocumentTitle("Lupa Kata Sandi");

    return (
        <div className="flex min-h-svh flex-col bg-[#F6F4EE] font-jakarta text-[#14231b]">
            <header className="flex w-full flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-12">
                <Link to="/login-user" className="inline-flex min-h-11 items-center gap-2 rounded text-sm font-bold text-[#3d4b43] transition-colors hover:text-[#1f5a3d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d]">
                    <ArrowLeft size={18} aria-hidden="true" />Kembali ke halaman masuk
                </Link>
                <img src={LogoHijau} alt="DigiLib SMEKDA" className="h-10 w-auto" />
            </header>
            <main className="flex flex-1 items-center justify-center px-6 pt-4 pb-8 [@media(min-height:800px)]:pb-16">
                <FormForgot />
            </main>
        </div>
    );
};

export default ForgotPassword;
