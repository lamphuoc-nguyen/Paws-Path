const Footer = () => {
    return (
        <footer className="mt-32 bg-[#031138] py-20 text-white">

            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 md:grid-cols-4">

                <div>

                    <h2 className="mb-5 text-3xl font-bold">
                        PawPath
                    </h2>

                    <p className="text-gray-300">
                        AI Learning Platform for Geography.
                    </p>

                </div>

                <div>

                    <h3 className="mb-4 font-bold">
                        Product
                    </h3>

                    <ul className="space-y-3 text-gray-400">

                        <li>Features</li>

                        <li>Pricing</li>

                        <li>Download</li>

                    </ul>

                </div>

                <div>

                    <h3 className="mb-4 font-bold">
                        Company
                    </h3>

                    <ul className="space-y-3 text-gray-400">

                        <li>About</li>

                        <li>Blog</li>

                        <li>Contact</li>

                    </ul>

                </div>

                <div>

                    <h3 className="mb-4 font-bold">
                        Newsletter
                    </h3>

                    <input
                        placeholder="Your Email"
                        className="w-full rounded-full bg-white/10 px-5 py-3 outline-none"
                    />

                    <button className="mt-4 w-full rounded-full bg-lime-300 py-3 font-semibold text-black transition hover:scale-105">
                        Subscribe
                    </button>

                </div>

            </div>

        </footer>
    );
};

export default Footer;