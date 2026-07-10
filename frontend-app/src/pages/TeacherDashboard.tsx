import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function TeacherDashboard() {
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    function handleLogout() {
        logout();
        navigate("/login");
    }

    return (
        <div className="min-h-screen bg-[#F6F8FF]">
            <header className="flex h-[100px] items-center justify-between bg-[#000843] px-20 text-white">
                <h1 className="text-[28px] font-extrabold">PAW&PATHS</h1>

                <div className="flex items-center gap-4">
                    <span className="rounded-full bg-white/20 px-5 py-2">
                        {user?.fullName}
                    </span>

                    <span className="rounded-full bg-[#C2FE47] px-5 py-2 font-semibold text-black">
                        Teacher
                    </span>

                    <button
                        onClick={handleLogout}
                        className="rounded-full bg-white px-5 py-2 font-semibold text-black"
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className="px-20 py-16">
                <h2 className="text-[42px] font-extrabold text-[#002DAC]">
                    Welcome, {user?.fullName}
                </h2>

                <p className="mt-4 text-[24px] text-gray-700">
                    Đây là dashboard tạm thời dành cho giáo viên.
                </p>

                <div className="mt-10 grid gap-6 md:grid-cols-3">
                    <Card title="Classes" desc="Quản lý lớp học được phân công." />
                    <Card title="Assignments" desc="Tạo bài tập và nhiệm vụ địa lý." />
                    <Card title="Reports" desc="Theo dõi tiến độ của học sinh." />
                </div>
            </main>
        </div>
    );
}

function Card({ title, desc }: { title: string; desc: string }) {
    return (
        <div className="rounded-[28px] bg-white p-8 shadow">
            <h3 className="text-[28px] font-bold text-[#002DAC]">{title}</h3>
            <p className="mt-3 text-[18px] text-gray-600">{desc}</p>
        </div>
    );
}