"use client";

import { useFormState, useFormStatus } from "react-dom";
import { transferMoney } from "./actions";
import { Send, AlertCircle, CheckCircle2 } from "lucide-react";

export default function TransferPage() {
    const [state, formAction] = useFormState<any, FormData>(transferMoney as any, null);

    return (
        <div className="max-w-xl mx-auto space-y-6">
            <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-slate-900">Send Money</h2>
                    <p className="text-slate-500 mt-1">Transfer funds instantly to any registered user by email.</p>
                </div>

                {state?.error && (
                    <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 flex items-start">
                        <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 mr-3 shrink-0" />
                        <p className="text-red-700 font-medium">{state.error}</p>
                    </div>
                )}

                {state?.success && (
                    <div className="mb-6 p-4 bg-green-50 border-l-4 border-green-500 flex items-start">
                        <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 mr-3 shrink-0" />
                        <p className="text-green-800 font-medium">{state.success}</p>
                    </div>
                )}

                <form action={formAction} className="space-y-6" key={state?.success ? 'success' : 'form'}>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                            Recipient Email
                        </label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            required
                            placeholder="jane@example.com"
                            className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors shadow-sm"
                        />
                    </div>

                    <div>
                        <label htmlFor="amount" className="block text-sm font-medium text-slate-700 mb-1">
                            Amount ($)
                        </label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <span className="text-slate-500 sm:text-lg">$</span>
                            </div>
                            <input
                                type="number"
                                id="amount"
                                name="amount"
                                min="1"
                                step="0.01"
                                required
                                placeholder="0.00"
                                className="w-full pl-8 pr-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors shadow-sm"
                            />
                        </div>
                    </div>

                    <SubmitButton />
                </form>
            </div>
        </div>
    );
}

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <button
            type="submit"
            disabled={pending}
            className="w-full flex items-center justify-center py-4 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"
        >
            {pending ? (
                "Processing Transfer..."
            ) : (
                <>
                    <Send className="w-5 h-5 mr-2" />
                    Send Funds
                </>
            )}
        </button>
    );
}
