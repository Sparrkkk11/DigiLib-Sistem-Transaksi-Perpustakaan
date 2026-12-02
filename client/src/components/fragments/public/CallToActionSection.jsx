import { Link } from "react-router-dom";

const buttonClasses = "inline-flex min-h-13.5 items-center justify-center rounded-full px-7 py-4 text-base font-bold no-underline transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3d58b]";

const CallToActionSection = () => {
    return (
        <section aria-labelledby="cta-heading" className="mx-auto w-[calc(100%-32px)] max-w-310 font-jakarta sm:w-[calc(100%-48px)] md:w-[calc(100%-64px)]">
            <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[#14382a] p-6 text-white sm:rounded-4xl sm:p-10 md:flex-row md:items-center md:gap-8 md:p-16">
                <h2 id="cta-heading" className="m-0 max-w-140 font-display text-[34px] leading-[1.06] font-normal text-balance sm:text-[40px] md:text-[48px]">
                    Siap meminjam buku pertama Anda?
                </h2>
                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <Link to="/login-user" className={`${buttonClasses} border-[1.5px] border-transparent bg-[#f3d58b] text-[#14231b] hover:bg-[#f8e4af] md:px-8`}>
                        Masuk sekarang
                    </Link>
                    <Link to="/register-user" className={`${buttonClasses} border-[1.5px] border-white/50 text-white hover:bg-white/10`}>
                        Daftar akun
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default CallToActionSection;
