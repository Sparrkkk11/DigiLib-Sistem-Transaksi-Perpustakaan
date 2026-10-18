import { useEffect, useState } from "react";
import { motion as Motion, useReducedMotion } from "framer-motion";
import { ArrowUp } from "lucide-react";

const BackToTopButton = ({ markerRef }) => {
    const [visible, setVisible] = useState(false);
    const reduceMotion = useReducedMotion();

    useEffect(() => {
        const marker = markerRef.current;
        if (!marker) return;

        const observer = new IntersectionObserver(([entry]) => {
            // Show only after the marker has passed above the viewport.
            setVisible(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
        });

        observer.observe(marker);
        return () => observer.disconnect();
    }, [markerRef]);

    return (
        <Motion.button
            type="button"
            aria-label="Kembali ke atas"
            title="Kembali ke atas"
            aria-hidden={!visible}
            inert={!visible}
            tabIndex={visible ? 0 : -1}
            initial={false}
            animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 12 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
            onClick={(event) => {
                // Release focus before the button becomes inert during the scroll.
                event.currentTarget.blur();
                window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
            }}
            className={`fixed right-6 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-40 grid size-12 cursor-pointer place-items-center rounded-full border border-[#f6f4ee]/30 bg-[#1f5a3d] text-white shadow-lg transition-colors duration-200 hover:bg-[#163f2b] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f5a3d] md:right-8 md:bottom-[max(2rem,env(safe-area-inset-bottom))] ${visible ? "pointer-events-auto" : "pointer-events-none"}`}
        >
            <ArrowUp size={22} aria-hidden="true" />
        </Motion.button>
    );
};

export default BackToTopButton;
