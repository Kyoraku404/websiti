"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { LayoutDashboard, BookOpen, Send, Bell, User, Settings, LogOut, Users, ClipboardCheck, BarChart3, Shield, Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { useEffect, useState } from "react";

const userNav=[["Dashboard","/dashboard",LayoutDashboard],["Projects","/projects",BookOpen],["Submissions","/submissions",Send],["Notifications","/notifications",Bell],["Profile","/profile",User],["Settings","/settings",Settings]] as const;
const adminNav=[["Overview","/admin",BarChart3],["Users","/admin/users",Users],["Projects","/admin/projects",BookOpen],["Reviews","/admin/submissions",ClipboardCheck],["Reports","/admin/reports",Shield],["Level rules","/admin/level-rules",LayoutDashboard],["Settings","/admin/settings",Settings],["Audit logs","/admin/logs",Settings]] as const;
export function AppShell({ children, admin=false }: { children:React.ReactNode; admin?:boolean }) {
 const path=usePathname(),router=useRouter(),{profile,loading}=useAuth(),[open,setOpen]=useState(false); const nav=admin?adminNav:userNav;
 useEffect(()=>{
  if(loading)return;
  if(!profile)router.replace("/login");
  else if(admin&&!["ADMIN","SUPER_ADMIN"].includes(profile.role))router.replace("/dashboard");
 },[admin,loading,profile,router]);
 if(loading) return <div className="grid min-h-screen place-items-center text-cyan">Loading secure session…</div>;
 if(!profile) return <div className="grid min-h-[60vh] place-items-center text-sm text-slate-500">Redirecting to secure access…</div>;
 if(admin && !["ADMIN","SUPER_ADMIN"].includes(profile.role)) return <div className="grid min-h-[60vh] place-items-center text-sm text-slate-500">Redirecting to the academy…</div>;
 const sidebar=<><div className="px-5 py-6"><Logo/></div><div className="mx-4 mb-4 rounded-xl border border-cyan/10 bg-cyan/5 p-3"><p className="text-[10px] tracking-widest text-cyan">{admin?"ADMIN CONSOLE":"ACADEMY STATUS"}</p><p className="mt-1 text-sm font-bold">{admin?profile?.role:`LEVEL ${profile?.level ?? 0}`}</p></div><nav className="space-y-1 px-3">{nav.map(([label,href,Icon])=><Link key={href} onClick={()=>setOpen(false)} href={href} className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-500 transition hover:bg-white/5 hover:text-white",path===href&&"bg-white/[.07] text-cyan")}><Icon size={17}/>{label}</Link>)}</nav><button onClick={async()=>{await signOut(auth);router.replace("/login")}} className="absolute bottom-5 left-4 right-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-500 hover:bg-red-500/10 hover:text-red-300"><LogOut size={17}/>Sign out</button></>;
 return <div className="min-h-screen bg-ink"><aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-white/5 bg-[#070a12] lg:block">{sidebar}</aside>{open&&<div className="fixed inset-0 z-40 bg-black/70 lg:hidden" onClick={()=>setOpen(false)}><aside onClick={e=>e.stopPropagation()} className="relative h-full w-72 bg-[#070a12]">{sidebar}<button className="absolute right-4 top-5" onClick={()=>setOpen(false)}><X/></button></aside></div>}<header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/5 bg-ink/80 px-5 backdrop-blur lg:ml-64 lg:px-8"><button className="lg:hidden" onClick={()=>setOpen(true)}><Menu/></button><div className="hidden text-xs text-slate-600 sm:block">NEON SHELL / <span className="text-slate-400">{path.split("/").filter(Boolean).join(" / ").toUpperCase()}</span></div><div className="flex items-center gap-3"><div className="text-right"><p className="text-xs font-bold">{profile?.fullName}</p><p className="text-[10px] text-slate-600">@{profile?.username}</p></div><div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-cyan to-violet font-black text-black">{profile?.fullName?.[0]??"N"}</div></div></header><main className="p-5 lg:ml-64 lg:p-8">{children}</main></div>;
}
