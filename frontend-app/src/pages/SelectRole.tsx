import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthLayout from "../layouts/AuthLayout";

import AuthContainer from "../components/auth/AuthContainer";
import AuthTitle from "../components/auth/AuthTitle";
import RoleCard from "../components/auth/RoleCard";
import PrimaryButton from "../components/auth/PrimaryButton";

type Role = "parent" | "school";

const SelectRole = () => {
    const [role, setRole] =
        useState<Role>("parent");

    const navigate = useNavigate();

    const handleContinue = () => {
        navigate(
            role === "parent"
                ? "/register/parent"
                : "/register/school"
        );
    };

    return (
        <AuthLayout>
            <AuthContainer>

                <AuthTitle
                    title="Create Account"
                    subtitle="Choose the account type that best fits your needs"
                />

                <div className="mt-8 space-y-5">

                    <RoleCard
                        title="Parent"
                        description="Track your child's learning progress and manage subscriptions."
                        selected={role === "parent"}
                        onClick={() =>
                            setRole("parent")
                        }
                    />

                    <RoleCard
                        title="School"
                        description="Manage classrooms, teachers and students from a single platform."
                        selected={role === "school"}
                        onClick={() =>
                            setRole("school")
                        }
                    />

                </div>

                <PrimaryButton
                    className="mt-8"
                    onClick={handleContinue}
                >
                    Continue
                </PrimaryButton>

                <p
                    className="
          mt-6
          text-center
          text-slate-300
          "
                >
                    Already have an account?

                    <Link
                        to="/login"
                        className="
            ml-2
            font-semibold
            text-cyan-400
            hover:text-cyan-300
            "
                    >
                        Login
                    </Link>
                </p>

            </AuthContainer>
        </AuthLayout>
    );
};

export default SelectRole;