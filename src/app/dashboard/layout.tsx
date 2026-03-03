import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Send, History, LogOut, Building2 } from "lucide-react";
import LogoutButton from "@/components/LogoutButton"; // We will create this

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getServerSession(authOptions);

    if (!session) {
        redirect("/login");
    }

    return (
        <div className="min-h-screen bg-slate-50 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-200 hidden md:block">
                <div className="h-16 flex items-center px-6 border-b border-slate-200">
                    <Building2 className="text-blue-600 mr-2" />
                    <span className="text-xl font-bold text-slate-900">ModernBank</span>
                </div>
                <nav className="p-4 space-y-1">
                    <Link href="/dashboard" className="flex items-center px-4 py-3 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors">
                        <LayoutDashboard className="w-5 h-5 mr-3 text-slate-400" />
                        Dashboard
                    </Link>
                    <Link href="/dashboard/transfer" className="flex items-center px-4 py-3 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors">
                        <Send className="w-5 h-5 mr-3 text-slate-400" />
                        Transfer
                    </Link>
                    <Link href="/dashboard/transactions" className="flex items-center px-4 py-3 text-slate-700 hover:bg-slate-50 rounded-lg transition-colors">
                        <History className="w-5 h-5 mr-3 text-slate-400" />
                        Transactions
                    </Link>
                </nav>
                <div className="absolute bottom-0 w-64 p-4 border-t border-slate-200">
                    <LogoutButton />
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col">
                <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6">
                    <h1 className="text-xl font-semibold text-slate-800">Welcome, {session.user?.name}</h1>
                    <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold">
                            {session.user?.name?.[0]?.toUpperCase()}
                        </div>
                    </div>
                </header>
                <div className="p-6 md:p-8 flex-1 overflow-auto">
                    {children}
                </div>
            </main>
        </div>
    );
}
