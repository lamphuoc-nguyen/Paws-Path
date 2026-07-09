import type { ButtonHTMLAttributes } from "react";

type PrimaryButtonProps =
  ButtonHTMLAttributes<HTMLButtonElement>;

const PrimaryButton = ({
  children,
  className = "",
  ...props
}: PrimaryButtonProps) => {
  return (
    <button
      {...props}
      className={`
      h-14
      w-full
      rounded-2xl
      bg-gradient-to-r
      from-blue-500
      to-cyan-400
      text-white
      font-semibold
      transition-all
      duration-300
      hover:scale-[1.02]
      hover:shadow-xl
      hover:shadow-cyan-500/20
      disabled:opacity-50
      ${className}
      `}
    >
      {children}
    </button>
  );
};

export default PrimaryButton;