"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { Button, Input } from "./ui";
import { Logo } from "./logo";
import { toast } from "sonner";

export function AuthForm({ mode }: { mode:"login"|"register"|"reset" }) {
 const router=useRouter(); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault(); setBusy(true); setError(""); const fd=new FormData(e.currentTarget);
  try {
   const email=String(fd.get("email")).trim();
   if(mode==="reset"){ await sendPasswordResetEmail(auth,email); toast.success("Reset email sent"); return; }
   if(mode==="login"){
    const credential=await signInWithEmailAndPassword(auth,email,String(fd.get("password")));
    const profile=await getDoc(doc(db,"users",credential.user.uid));
    if(profile.exists() && ["SUSPENDED","BANNED"].includes(profile.data().status)){ await signOut(auth); throw new Error(`This account is ${profile.data().status.toLowerCase()}.`); }
    router.replace(["ADMIN","SUPER_ADMIN"].includes(profile.data()?.role) ? "/admin" : "/dashboard"); return;
   }
   const fullName=String(fd.get("fullName")).trim(), username=String(fd.get("username")).trim().toLowerCase();
   if(!/^[a-z0-9_]{3,20}$/.test(username)) throw new Error("Username must be 3–20 letters, numbers, or underscores.");
   if(fd.get("password")!==fd.get("confirm")) throw new Error("Passwords do not match.");
   const usernameRef=doc(db,"usernames",username); if((await getDoc(usernameRef)).exists()) throw new Error("Username is already taken.");
   const credential=await createUserWithEmailAndPassword(auth,email,String(fd.get("password")));
   // Profile creation is idempotent with the Auth trigger; this gives immediate UX while rules enforce safe defaults.
   await setDoc(doc(db,"users",credential.user.uid),{uid:credential.user.uid,email,username,fullName,avatarUrl:"",role:"STUDENT",status:"ACTIVE",xp:0,level:0,rank:0,correctionPoints:0,bio:"",country:"",createdAt:serverTimestamp(),updatedAt:serverTimestamp(),lastSeen:serverTimestamp()},{merge:true});
   await setDoc(usernameRef,{uid:credential.user.uid,createdAt:serverTimestamp()});
   router.replace("/dashboard");
  } catch(err){ setError(err instanceof Error?err.message:"Authentication failed."); }
  finally { setBusy(false); }
 }
 const title=mode==="login"?"Welcome back":mode==="register"?"Join the academy":"Reset access";
 return <main className="relative grid min-h-screen place-items-center overflow-hidden px-5 py-12"><div className="orb absolute left-1/4 top-0 size-96 bg-cyan"/><div className="absolute inset-0 bg-grid grid-bg"/><div className="relative z-10 w-full max-w-md"><div className="mb-9 flex justify-center"><Logo/></div><div className="glass rounded-3xl p-7 sm:p-9"><p className="text-xs font-bold tracking-[.25em] text-cyan">SECURE ACCESS</p><h1 className="mt-3 text-3xl font-black">{title}</h1><p className="mt-2 text-sm text-slate-500">{mode==="register"?"Start at level zero. Let your work take you further.":mode==="reset"?"We’ll send a secure recovery link to your inbox.":"Continue your progression from any device."}</p><form className="mt-8 space-y-4" onSubmit={submit}>{mode==="register"&&<><Input name="fullName" placeholder="Full name" required/><Input name="username" placeholder="Username" required/></>}<Input name="email" type="email" placeholder="Email address" required/>{mode!=="reset"&&<Input name="password" type="password" minLength={8} placeholder="Password" required/>}{mode==="register"&&<Input name="confirm" type="password" minLength={8} placeholder="Confirm password" required/>}{error&&<p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}<Button className="w-full" disabled={busy}>{busy?"Working…":mode==="login"?"Sign in":mode==="register"?"Create account":"Send reset link"}</Button></form>{mode==="login"&&<div className="mt-5 flex justify-between text-xs"><Link href="/reset-password" className="text-slate-500 hover:text-cyan">Forgot password?</Link><Link href="/register" className="text-cyan">Create account</Link></div>}{mode==="register"&&<p className="mt-5 text-center text-xs text-slate-500">Already a member? <Link className="text-cyan" href="/login">Sign in</Link></p>}{mode==="reset"&&<p className="mt-5 text-center text-xs"><Link className="text-cyan" href="/login">Back to sign in</Link></p>}</div></div></main>;
}
