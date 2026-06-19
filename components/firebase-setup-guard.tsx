"use client";

import { AlertTriangle, Copy } from "lucide-react";
import { toast } from "sonner";
import { firebaseConfigured } from "@/lib/firebase";
import { Card } from "@/components/ui";
import { Logo } from "@/components/logo";

const requiredVariables = [
  "NEXT_PUBLIC_FIREBASE_API_KEY",
  "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
  "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
  "NEXT_PUBLIC_FIREBASE_APP_ID"
];

export function FirebaseSetupGuard({ children }: { children: React.ReactNode }) {
  if (firebaseConfigured) return children;

  const command = "cp .env.example .env.local";

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-5 py-12">
      <div className="absolute inset-0 bg-grid grid-bg" />
      <div className="orb absolute left-1/4 top-0 size-96 bg-cyan" />
      <Card className="relative z-10 w-full max-w-2xl p-7 sm:p-10">
        <Logo />
        <div className="mt-8 flex size-12 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-amber-300">
          <AlertTriangle />
        </div>
        <p className="mt-6 text-xs font-bold tracking-[.25em] text-amber-300">
          FIREBASE SETUP REQUIRED
        </p>
        <h1 className="mt-3 text-3xl font-black">Connect the academy backend</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
          NEON SHELL has not received its public Firebase configuration. Add the
          following values to <code>.env.local</code> locally or to the Vercel
          project environment, then restart or redeploy the application.
        </p>
        <div className="mt-6 rounded-2xl border border-white/10 bg-black/30 p-4">
          {requiredVariables.map((variable) => (
            <code key={variable} className="block py-1 text-xs text-cyan">
              {variable}=
            </code>
          ))}
        </div>
        <button
          type="button"
          className="mt-5 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-bold transition hover:bg-white/10"
          onClick={async () => {
            await navigator.clipboard.writeText(command);
            toast.success("Setup command copied");
          }}
        >
          <Copy size={15} />
          Copy setup command
        </button>
        <p className="mt-5 text-xs text-slate-600">
          Find these values in Firebase Console → Project settings → General →
          Your apps → Web app.
        </p>
      </Card>
    </main>
  );
}
