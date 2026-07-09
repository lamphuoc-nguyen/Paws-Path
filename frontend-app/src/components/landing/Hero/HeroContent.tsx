import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const HeroContent = () => {
    return (
        <motion.div
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: .8 }}
        >

            <div
                className="
                inline-flex
                items-center
                rounded-full
                bg-lime-300
                px-5
                py-2
                text-sm
                font-semibold
                "
            >
                🚀 AI Geography Platform
            </div>

            <h1
                className="
                mt-8
                text-6xl
                xl:text-7xl
                font-black
                leading-tight
                text-white
                "
            >
                Learn

                <br />

                Geography

                <br />

                Through

                <span
                    className="
                    bg-gradient-to-r
                    from-lime-300
                    to-cyan-300
                    bg-clip-text
                    text-transparent
                    "
                >
                    Adventure
                </span>

            </h1>

            <p
                className="
                mt-8
                max-w-xl
                text-lg
                leading-8
                text-gray-300
                "
            >
                Explore the world with an AI tutor.

                Complete missions.

                Unlock countries.

                Earn rewards while learning.
            </p>

            <div className="mt-10 flex gap-5">

                <button
                    className="
                    flex
                    items-center
                    gap-2
                    rounded-full
                    bg-lime-300
                    px-8
                    py-4
                    font-semibold
                    transition
                    hover:scale-105
                    "
                >
                    Get Started

                    <ArrowRight size={18} />

                </button>

                <button
                    className="
                    rounded-full
                    border
                    border-white/20
                    px-8
                    py-4
                    text-white
                    backdrop-blur
                    "
                >
                    Learn More
                </button>

            </div>

        </motion.div>
    );
};

export default HeroContent;