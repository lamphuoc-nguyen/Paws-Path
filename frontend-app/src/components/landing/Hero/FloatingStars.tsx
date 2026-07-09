const FloatingStars = () => {
    return (
        <>
            {[...Array(40)].map((_, i) => (
                <span
                    key={i}
                    className="
                    absolute
                    h-1
                    w-1
                    rounded-full
                    bg-white
                    animate-pulse
                    "
                    style={{
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        animationDelay: `${Math.random() * 3}s`
                    }}
                />
            ))}
        </>
    );
};

export default FloatingStars;