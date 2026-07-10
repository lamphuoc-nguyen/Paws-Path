import Logo from "../../assets/LOGO.svg";

type SiteFooterProps = {
    variant?: "landing" | "simple";
};

export default function SiteFooter({ variant = "landing" }: SiteFooterProps) {
    if (variant === "simple") {
        return (
            <footer className="bg-[#002DAC] py-8 text-center text-[16px] font-medium text-white">
                © 2026 Paws-Path. All rights reserved.
            </footer>
        );
    }

    return (
        <footer className="bg-[#002DAC] py-12 text-white">
            <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-10 px-6 md:grid-cols-5 xl:px-0">
                <div>
                    <img src={Logo} alt="PAW&PATHS" className="h-[48px]" />

                    <p className="mt-4 text-[10px] font-semibold leading-4">
                        The platform helps students, parents, and schools track learning
                        progress, generate AI reports, and manage classrooms within a single
                        ecosystem.
                    </p>
                </div>

                <FooterColumn
                    title="PRODUCT"
                    links={["Home", "Features", "Pricing", "For Schools"]}
                />

                <FooterColumn
                    title="COMPANY"
                    links={["About us", "Blog", "Contact"]}
                />

                <FooterColumn
                    title="LEGAL"
                    links={["Terms & Conditions", "Privacy Policy", "Cookie Policy"]}
                />

                <div>
                    <h3 className="text-[16px] font-extrabold">Newsletter</h3>

                    <p className="mt-3 text-[10px] font-semibold">
                        Get monthly updates on new features and learning tips
                    </p>

                    <div className="mt-4 flex h-[30px] overflow-hidden rounded-full bg-white/20">
                        <input
                            placeholder="Your email"
                            className="flex-1 bg-transparent px-4 text-[10px] text-white outline-none placeholder:text-white/80"
                        />

                        <button className="w-[70px] rounded-full bg-[#C2FE47] text-[10px] font-semibold text-black">
                            Send
                        </button>
                    </div>
                </div>
            </div>

            <p className="mt-10 text-center text-[16px] font-medium">
                © 2026 Paws-Path. All rights reserved.
            </p>
        </footer>
    );
}

function FooterColumn({
    title,
    links,
}: {
    title: string;
    links: string[];
}) {
    return (
        <div>
            <h3 className="text-[24px] font-extrabold uppercase">{title}</h3>

            <ul className="mt-4 space-y-2">
                {links.map((item) => (
                    <li key={item}>
                        <a
                            href="#"
                            className="text-[16px] font-medium transition hover:text-[#C2FE47]"
                        >
                            {item}
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
}