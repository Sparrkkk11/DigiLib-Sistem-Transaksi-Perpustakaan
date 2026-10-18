import HeroSection from "../../components/fragments/public/HeroSection"
import StatsSection from "../../components/fragments/public/StatsSection"
import FeatureSection from "../../components/fragments/public/FeatureSection"
import CallToActionSection from "../../components/fragments/public/CallToActionSection";
import BackToTopButton from "../../components/common/BackToTopButton";
import { useRef } from "react";
import { useOutletContext } from "react-router-dom";

const Home = () => {
    const { heroProgress, navbar } = useOutletContext();
    const backToTopMarkerRef = useRef(null);

    return (
        <>
            {/* herosection */}
            <HeroSection heroProgress={heroProgress} navbar={navbar} backToTopMarkerRef={backToTopMarkerRef} />

            {/* statssection */}
            <StatsSection />

            {/* featuresection */}
            <FeatureSection />

            <CallToActionSection />

            <BackToTopButton markerRef={backToTopMarkerRef} />

        </>
    );
};

export default Home;
