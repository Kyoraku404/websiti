"use client";
import { useMemo } from "react";
import Link from "next/link";
import { collection, orderBy, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth";
import { useLiveQuery } from "@/hooks/use-live-data";
import type { Progress, Project } from "@/lib/types";
import { projectStatus } from "@/lib/utils";
import { Badge, Card, Empty, Loading } from "./ui";
import { ArrowRight, Clock, Lock, Zap } from "lucide-react";
export function ProjectCatalog(){
 const {user,profile}=useAuth();
 const projectQuery=useMemo(()=>query(collection(db,"projects"),where("isActive","==",true),orderBy("orderIndex")),[]);
 const progressQuery=useMemo(()=>user?query(collection(db,"user_project_progress"),where("userId","==",user.uid)):null,[user]);
 const {data:projects,loading,error}=useLiveQuery<Project>(projectQuery); const {data:progress}=useLiveQuery<Progress>(progressQuery);
 if(loading)return <Loading/>; if(error)return <Empty title="Could not load projects" body={error}/>;
 return <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{projects.map((p,i)=>{const status=projectStatus(p,progress.find(x=>x.projectId===p.id),profile?.level);const locked=status==="LOCKED";return <Card key={p.id} className="group flex min-h-72 flex-col p-6"><div className="flex items-start justify-between"><span className="text-xs font-black text-slate-600">MISSION {String(i+1).padStart(2,"0")}</span><Badge tone={p.difficulty==="EASY"?"green":p.difficulty==="EXTREME"?"red":"violet"}>{p.difficulty}</Badge></div><h2 className="mt-6 text-xl font-black">{p.title}</h2><p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">{p.shortDescription}</p><div className="mt-5 flex flex-wrap gap-2">{(p.skills??[]).slice(0,3).map(s=><span className="rounded-md bg-white/5 px-2 py-1 text-[10px] text-slate-500" key={s}>{s}</span>)}</div><div className="mt-auto flex items-end justify-between pt-6"><div className="flex gap-4 text-xs text-slate-500"><span className="flex items-center gap-1"><Zap size={13} className="text-cyan"/>{p.xpReward} XP</span><span className="flex items-center gap-1"><Clock size={13}/>{p.estimatedHours}h</span></div>{locked?<span className="flex items-center gap-1 text-xs text-slate-600"><Lock size={13}/>Level {p.requiredLevel}</span>:<Link href={`/project/${p.id}`} className="flex items-center gap-1 text-xs font-bold text-cyan">{status.replace("_"," ")} <ArrowRight size={13}/></Link>}</div></Card>})}{!projects.length&&<div className="md:col-span-2 xl:col-span-3"><Empty title="The project path is being prepared" body="An administrator can publish projects from the console."/></div>}</div>
}
