import Rocket from "./Rocket";
import Earth from "./Earth";
import Planet from "./Planet";

const HeroIllustration = () => {
    return (
        <div className="relative h-[650px] hidden lg:block">

            <Rocket />

            <Earth />

            <Planet />

        </div>
    );
};

export default HeroIllustration;