import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

export default async function TransactionsPage() {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
        return null;
    }

    const user = await prisma.user.findUnique({
        where: { email: session.user.email },
        include: {
            sentTransactions: {
                include: { receiver: true },
                orderBy: { createdAt: "desc" },
            },
            receivedTransactions: {
                include: { sender: true },
                orderBy: { createdAt: "desc" },
            },
        },
    });

    if (!user) return null;

    const formattedSent = user.sentTransactions.map(t => ({
        ...t, isSender: true, otherParty: t.receiver?.name || t.receiver?.email || "Unknown"
    }));
    const formattedReceived = user.receivedTransactions.map(t => ({
        ...t, isSender: false, otherParty: t.sender?.name || t.sender?.email || "Unknown"
    }));

    const allTransactions = [...formattedSent, ...formattedReceived]
        .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return (
        <div className="max-w-4xl space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                    <h2 className="text-xl font-bold text-slate-800">Transaction History</h2>
                    <p className="text-sm text-slate-500 mt-1">View all your past transfers and deposits.</p>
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
                                        <p className="text-base font-medium text-slate-900">
                                            {tx.isSender ? `Transfer to ${tx.otherParty}` : `Received from ${tx.otherParty}`}
                                        </p>
                                        <p className="text-sm text-slate-500">
                                            {tx.createdAt.toLocaleDateString()} at {tx.createdAt.toLocaleTimeString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className={`text-lg font-bold ${tx.isSender ? 'text-slate-900' : 'text-green-600'}`}>
                                        {tx.isSender ? "-" : "+"}${tx.amount.toFixed(2)}
                                    </div>
                                    <div className="text-xs text-slate-400 capitalize">{tx.status.toLowerCase()}</div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="px-6 py-12 text-center text-slate-500">
                            You haven't made any transactions yet.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
