import Sidebar from '../components/Sidebar';

const SchoolProfile = () => {
  return (
    <div className="flex min-h-screen bg-[#F1F2FA] font-sans text-slate-800">
      <Sidebar />
      <main className="flex-1 ml-[395px] flex flex-col min-h-screen">
        <div className="flex-1 p-10 max-w-7xl w-full mx-auto">
          <h1 className="text-4xl font-bold text-[#2A2973] mb-2">School Profile</h1>
          <p className="text-slate-500 mb-8">Information about your registered educational institution.</p>
          
          <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 max-w-2xl">
             <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="w-16 h-16 rounded-xl bg-[#2A2973] flex items-center justify-center text-white font-bold text-2xl shadow-md">
                   S
                </div>
                <div>
                   <h2 className="text-2xl font-bold text-slate-800">Paws & Paths International School</h2>
                   <p className="text-slate-500">Registered Partner</p>
                </div>
             </div>
             <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-slate-500 uppercase">School ID</label>
                  <p className="text-lg font-medium mt-1">SCH-9824</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-500 uppercase">Location</label>
                  <p className="text-lg font-medium mt-1">Ho Chi Minh City, Vietnam</p>
                </div>
             </div>
          </div>
        </div>
        <footer className="bg-[#0F1235] text-center py-4 mt-auto">
          <p className="text-xs text-slate-400">© 2026 Paws-Path. All rights reserved.</p>
        </footer>
      </main>
    </div>
  );
};

export default SchoolProfile;
