import Link from "next/link";
import { Building2, ArrowRight } from "lucide-react";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getServerSession();
  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-center px-4">
      <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center mb-8 shadow-sm">
        <Building2 size={40} />
      </div>
      <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight mb-4">
        Modern Banking for <span className="text-blue-600">Everyone</span>.
      </h1>
      <p className="text-lg text-slate-600 mb-10 max-w-xl">
        Experience seamless, secure, and lightning-fast money transfers. Your financial future starts here.
      </p>
      <div className="flex space-x-4">
        <Link href="/login" className="px-8 py-4 bg-white text-slate-900 font-semibold rounded-xl shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors">
          Sign In
        </Link>
        <Link href="/register" className="px-8 py-4 bg-blue-600 text-white font-semibold rounded-xl shadow-sm hover:bg-blue-700 transition-colors flex items-center">
          Get Started <ArrowRight className="ml-2 w-5 h-5" />
        </Link>
      </div>
    </main>
  );
}
