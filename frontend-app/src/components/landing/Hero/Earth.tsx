import { motion } from "framer-motion";

const Earth = () => {
    return (
        <motion.div
            animate={{
                rotate: 360
            }}
            transition={{
                repeat: Infinity,
                duration: 40,
                ease: "linear"
            }}
            className="
            absolute
            bottom-20
            left-10
            text-8xl
            "
        >
            🌍
        </motion.div>
    );
};

export default Earth;