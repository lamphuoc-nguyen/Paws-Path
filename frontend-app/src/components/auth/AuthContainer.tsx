import type { ReactNode } from "react";

interface AuthContainerProps {
  children: ReactNode;
}

const AuthContainer = ({ children }: AuthContainerProps) => {
  return (
    <div
      className="
      w-full
      max-w-3xl
      rounded-[32px]
      border
      border-white/10
      bg-white/10
      backdrop-blur-xl
      p-8
      md:p-10
      shadow-2xl
      "
    >
      {children}
    </div>
  );
};

export default AuthContainer;