import BackgroundGlow from "./BackgroundGlow";
import FloatingStars from "./FloatingStars";
import HeroContent from "./HeroContent";
import HeroIllustration from "./HeroIllustration";

const Hero = () => {
    return (
        <section className="relative overflow-hidden min-h-screen">

            <BackgroundGlow />

            <FloatingStars />

            <div
                className="
                mx-auto
                max-w-7xl
                min-h-screen
                px-6
                grid
                lg:grid-cols-2
                items-center
                gap-10
                "
            >

                <HeroContent />

                <HeroIllustration />

            </div>

        </section>
    );
};

export default Hero;