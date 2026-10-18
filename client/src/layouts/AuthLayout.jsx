import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const AuthLayout = ({ children, imagePosition = 'right', imageSrc, backTo = '/' }) => {
    const navigate = useNavigate();

    return (
        <div className="flex h-screen w-full bg-gray-50 font-sans relative">
            {imagePosition === 'none' && (
                <button
                    onClick={() => navigate(backTo)}
                    className="flex absolute top-8 left-8 gap-2 font-semibold items-center text-gray-600 hover:text-green-800 transition z-10"
                >
                    <ArrowLeft size={20} />
                    Kembali
                </button>
            )}

            {imagePosition === 'left' && (
                <div className="hidden md:block w-1/2 h-full">
                    <img 
                        src={imageSrc} 
                        alt="Background Auth" 
                        className="w-full h-full object-cover rounded-r-[3rem] shadow-2xl"
                    />
                </div>
            )}

            <div className={`w-full ${imagePosition === 'none' ? 'md:w-full flex justify-center items-center' : 'md:w-1/2 bg-white flex flex-col items-center justify-center relative p-8'}`}>
                {/* tombol back untuk layout selain none */}
                {imagePosition !== 'none' && (
                    <button
                        onClick={() => navigate(backTo)}
                        className={`flex absolute top-4 ${imagePosition === 'left' ? 'right-4' : 'left-4'} gap-2 font-semibold items-center text-gray-600 hover:text-green-800 transition`}
                    >
                        {imagePosition !== 'left' && <ArrowLeft size={20} />}
                        Kembali
                        {imagePosition === 'left' && <ArrowRight size={20} />}
                    </button>
                )}

                {children}
            </div>

            {imagePosition === 'right' && (
                <div className="hidden md:block w-1/2 h-full">
                    <img 
                        src={imageSrc} 
                        alt="Background Auth" 
                        className="w-full h-full object-cover rounded-l-[3rem] shadow-2xl"
                    />
                </div>
            )}
        </div>
    );
};

export default AuthLayout;
