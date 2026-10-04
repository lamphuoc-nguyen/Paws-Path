import Rocket from "../../assets/May_Bay.svg";

export default function LandingBackground() {
    return (
        <>
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[760px] bg-[linear-gradient(180deg,#010119_0%,#011763_20%,#002DAC_42%,#00A0FE_72%,rgba(255,255,255,0.27)_100%)]"
            />

            <img
                src={Rocket}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-[120px] top-[1320px] hidden w-[260px] lg:block"
            />
        </>
    );
}
