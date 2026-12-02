import { useEffect } from 'react';

const useDocumentTitle = (title) => {
    useEffect(() => {
        document.title = `${title} | DigiLib`;
        
        return () => {
            document.title = "DigiLib - Perpustakaan Digital";
        };
    }, [title]);
};

export default useDocumentTitle;