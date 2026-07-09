interface AuthTitleProps {
    title: string;
    subtitle?: string;
}

const AuthTitle = ({
    title,
    subtitle,
}: AuthTitleProps) => {
    return (
        <div className="text-center">
            <h1
                className="
        text-3xl
        md:text-4xl
        font-bold
        text-white
        "
            >
                {title}
            </h1>

            {subtitle && (
                <p
                    className="
          mt-3
          text-slate-300
          "
                >
                    {subtitle}
                </p>
            )}
        </div>
    );
};

export default AuthTitle;