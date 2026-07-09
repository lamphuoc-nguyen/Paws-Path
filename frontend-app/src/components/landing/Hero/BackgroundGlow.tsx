const BackgroundGlow = () => {
    return (
        <>

            <div
                className="
                absolute
                -left-40
                top-0
                h-[500px]
                w-[500px]
                rounded-full
                bg-blue-500/40
                blur-[180px]
                "
            />

            <div
                className="
                absolute
                right-0
                bottom-0
                h-[450px]
                w-[450px]
                rounded-full
                bg-cyan-400/30
                blur-[180px]
                "
            />

            <div
                className="
                absolute
                left-1/2
                top-1/3
                h-[300px]
                w-[300px]
                rounded-full
                bg-pink-500/20
                blur-[150px]
                "
            />

        </>
    );
};

export default BackgroundGlow;