import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ArrowDownLeft, ArrowUpRight, DollarSign, Wallet } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
        return null; // Layout handles redirect
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
            sentTransactions: {
                include: { receiver: true },
                orderBy: { createdAt: "desc" },
                take: 5,
            },
            receivedTransactions: {
                include: { sender: true },
                orderBy: { createdAt: "desc" },
                take: 5,
            },
        },
    });

    if (!user) return null;

    // Combine and sort transactions
    const formattedSent = user.sentTransactions.map(t => ({
        ...t, isSender: true, otherParty: t.receiver?.name || t.receiver?.email || "Unknown"
    }));
    const formattedReceived = user.receivedTransactions.map(t => ({
        ...t, isSender: false, otherParty: t.sender?.name || t.sender?.email || "Unknown"
    }));

    const allTransactions = [...formattedSent, ...formattedReceived]
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, 10);

    return (
        <div className="space-y-6">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-slate-500 font-medium">Available Balance</h3>
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                            <Wallet className="w-5 h-5" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-900">${user.balance.toFixed(2)}</p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-slate-500 font-medium">Total Sent</h3>
                        <div className="p-2 bg-red-50 text-red-600 rounded-lg">
                            <ArrowUpRight className="w-5 h-5" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-900">
                        ${user.sentTransactions.reduce((acc, t) => acc + t.amount, 0).toFixed(2)}
                    </p>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-slate-500 font-medium">Total Received</h3>
                        <div className="p-2 bg-green-50 text-green-600 rounded-lg">
                            <ArrowDownLeft className="w-5 h-5" />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-slate-900">
                        ${user.receivedTransactions.reduce((acc, t) => acc + t.amount, 0).toFixed(2)}
                    </p>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="flex space-x-4">
                <Link href="/dashboard/transfer" className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm">
                    Send Money
                </Link>
            </div>

            {/* Recent Transactions */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                    <h2 className="text-lg font-semibold text-slate-800">Recent Transactions</h2>
                </div>
                <div className="divide-y divide-slate-100">
                    {allTransactions.length > 0 ? (
                        allTransactions.map((tx) => (
                            <div key={tx.id} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                <div className="flex items-center space-x-4">
                                    <div className={`p-2 rounded-full ${tx.isSender ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                                        {tx.isSender ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-900">
                                            {tx.isSender ? `Sent to ${tx.otherParty}` : `Received from ${tx.otherParty}`}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {tx.createdAt.toLocaleDateString()} at {tx.createdAt.toLocaleTimeString()}
                                        </p>
                                    </div>
                                </div>
                                <div className={`text-sm font-bold ${tx.isSender ? 'text-slate-900' : 'text-green-600'}`}>
                                    {tx.isSender ? "-" : "+"}${tx.amount.toFixed(2)}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="px-6 py-8 text-center text-slate-500">
                            No transactions found.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
