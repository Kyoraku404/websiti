"use client";
import dynamic from "next/dynamic"; import { use, useEffect, useState } from "react"; import { collection, doc, getDocs, query, serverTimestamp, setDoc, where } from "firebase/firestore"; import { db } from "@/lib/firebase"; import { useAuth } from "@/lib/auth"; import { Button } from "@/components/ui"; import { FileCode2, Plus, Save, Trash2 } from "lucide-react"; import { toast } from "sonner";
const Editor=dynamic(()=>import("@monaco-editor/react"),{ssr:false});
type File={id:string;fileName:string;filePath:string;language:string;content:string};
export default function Page({params}:{params:Promise<{projectId:string}>}){const {projectId}=use(params),{user}=useAuth();const [files,setFiles]=useState<File[]>([]),[active,setActive]=useState(0),[saving,setSaving]=useState(false);const workspaceId=user?`${user.uid}_${projectId}`:"";
useEffect(()=>{if(!user)return;getDocs(query(collection(db,"code_workspaces",workspaceId,"files"),where("orderIndex",">=" ,0))).then(s=>{const loaded=s.docs.map(d=>({id:d.id,...d.data()} as File));setFiles(loaded.length?loaded:[{id:"main",fileName:"main.c",filePath:"/main.c",language:"c",content:"#include <stdio.h>\\n\\nint main(void) {\\n    return (0);\\n}\\n"}])})},[user,workspaceId]);
async function save(){if(!user)return;setSaving(true);await setDoc(doc(db,"code_workspaces",workspaceId),{userId:user.uid,projectId,status:"DRAFT",lastSavedAt:serverTimestamp(),createdAt:serverTimestamp(),updatedAt:serverTimestamp()},{merge:true});await Promise.all(files.map((f,i)=>setDoc(doc(db,"code_workspaces",workspaceId,"files",f.id),{...f,orderIndex:i,updatedAt:serverTimestamp(),createdAt:serverTimestamp()},{merge:true})));setSaving(false);toast.success("Workspace synced");}
useEffect(()=>{if(!files.length)return;const timer=setTimeout(save,3000);return()=>clearTimeout(timer)},[files]);
return <main className="flex h-screen flex-col bg-[#05070d]">
 <header className="flex h-14 items-center justify-between border-b border-white/10 px-4">
  <span className="font-black tracking-widest text-cyan">&gt;_ NEON IDE</span>
  <div className="flex gap-2">
   <Button variant="secondary" onClick={()=>{const n=files.length+1;setFiles([...files,{id:`file_${Date.now()}`,fileName:`file${n}.c`,filePath:`/file${n}.c`,language:"c",content:""}]);setActive(files.length)}}><Plus size={15}/></Button>
   <Button onClick={save} disabled={saving}><Save size={15} className="mr-2 inline"/>{saving?"Saving":"Save"}</Button>
  </div>
 </header>
 <div className="flex min-h-0 flex-1">
  <aside className="w-56 border-r border-white/10 bg-[#070a12] p-3">
   <p className="px-2 py-3 text-[10px] font-bold tracking-widest text-slate-600">WORKSPACE FILES</p>
   {files.map((f,i)=><button key={f.id} onClick={()=>setActive(i)} className={`flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs ${i===active?"bg-cyan/10 text-cyan":"text-slate-500"}`}><FileCode2 size={14}/><span className="flex-1">{f.fileName}</span>{files.length>1&&<Trash2 size={12} onClick={e=>{e.stopPropagation();setFiles(files.filter((_,x)=>x!==i));setActive(0)}}/>}</button>)}
  </aside>
  <section className="min-w-0 flex-1">{files[active]&&<Editor height="100%" theme="vs-dark" language={files[active].language} value={files[active].content} onChange={content=>setFiles(files.map((f,i)=>i===active?{...f,content:content??""}:f))} options={{fontSize:14,minimap:{enabled:false},padding:{top:20},automaticLayout:true}}/>}</section>
 </div>
</main>}
