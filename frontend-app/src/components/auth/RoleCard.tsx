import type { ReactNode } from "react";
import { CheckCircle2 } from "lucide-react";

interface RoleCardProps {
    title: string;
    description: string;
    selected: boolean;
    illustration?: ReactNode;
    onClick: () => void;
}

const RoleCard = ({
    title,
    description,
    selected,
    illustration,
    onClick,
}: RoleCardProps) => {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`
      group
      relative
      w-full
      rounded-3xl
      border
      p-5
      text-left
      transition-all
      duration-300

      ${selected
                    ? `
            border-blue-400
            bg-white/15
            shadow-xl
            shadow-blue-500/20
          `
                    : `
            border-white/10
            bg-white/5
            hover:bg-white/10
          `
                }
      `}
        >
            <div className="flex items-center gap-5">

                <div
                    className="
          flex
          h-20
          w-20
          shrink-0
          items-center
          justify-center
          rounded-2xl
          border
          border-dashed
          border-white/20
          bg-white/5
          "
                >
                    {illustration ?? (
                        <span className="text-xs text-slate-400">
                            IMAGE
                        </span>
                    )}
                </div>

                <div className="flex-1">
                    <h3
                        className="
            text-xl
            font-semibold
            text-white
            "
                    >
                        {title}
                    </h3>

                    <p
                        className="
            mt-2
            text-sm
            leading-6
            text-slate-300
            "
                    >
                        {description}
                    </p>
                </div>

                {selected && (
                    <CheckCircle2
                        size={24}
                        className="text-cyan-400"
                    />
                )}
            </div>
        </button>
    );
};

export default RoleCard;