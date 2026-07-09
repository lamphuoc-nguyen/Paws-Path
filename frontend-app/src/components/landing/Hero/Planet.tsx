import { motion } from "framer-motion";

const Planet = () => {
    return (
        <motion.div
            animate={{
                y: [0, -15, 0]
            }}
            transition={{
                repeat: Infinity,
                duration: 6
            }}
            className="
            absolute
            right-20
            bottom-32
            text-7xl
            "
        >
            🪐
        </motion.div>
    );
};

export default Planet;