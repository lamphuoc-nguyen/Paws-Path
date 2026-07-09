import { motion } from "framer-motion";

const Rocket = () => {
    return (
        <motion.div
            animate={{
                y: [0, -25, 0],
                rotate: [0, 2, -2, 0]
            }}
            transition={{
                repeat: Infinity,
                duration: 5
            }}
            className="
            absolute
            right-10
            top-20
            text-8xl
            "
        >
            🚀
        </motion.div>
    );
};

export default Rocket;