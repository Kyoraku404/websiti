import { ProjectCatalog } from "@/components/project-catalog";
import { Logo } from "@/components/logo";
import Link from "next/link";
export default function Page(){return <main className="min-h-screen"><header className="border-b border-white/5 px-6 py-5"><div className="mx-auto flex max-w-7xl justify-between"><Logo/><Link href="/dashboard" className="text-sm text-cyan">Dashboard →</Link></div></header><section className="mx-auto max-w-7xl px-6 py-16"><p className="text-xs font-bold tracking-[.25em] text-cyan">THE CORE</p><h1 className="mt-3 text-4xl font-black">Project path</h1><p className="mb-10 mt-3 max-w-xl text-slate-500">Every mission is loaded live from the academy database. Progress is yours, and unlocks follow your level.</p><ProjectCatalog/></section></main>}
