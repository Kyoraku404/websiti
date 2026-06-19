import { cn } from "@/lib/utils";
export function Button({ className="", variant="primary", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?:"primary"|"secondary"|"danger"|"ghost" }) {
  const styles = { primary:"bg-cyan text-slate-950 hover:bg-cyan-300 shadow-[0_0_24px_rgba(50,230,255,.18)]", secondary:"border border-white/10 bg-white/5 hover:bg-white/10", danger:"bg-red-500 text-white hover:bg-red-400", ghost:"hover:bg-white/5 text-slate-300" };
  return <button className={cn("rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:opacity-40",styles[variant],className)} {...props}/>;
}
export function Card({ className="", children }: { className?:string; children:React.ReactNode }) { return <div className={cn("glass rounded-2xl",className)}>{children}</div>; }
export function Badge({ children, tone="cyan" }: { children:React.ReactNode; tone?:"cyan"|"green"|"red"|"violet"|"gray" }) {
  const s={cyan:"border-cyan/20 bg-cyan/10 text-cyan",green:"border-emerald-400/20 bg-emerald-400/10 text-emerald-300",red:"border-red-400/20 bg-red-400/10 text-red-300",violet:"border-violet-400/20 bg-violet-400/10 text-violet-300",gray:"border-white/10 bg-white/5 text-slate-400"};
  return <span className={cn("inline-flex rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wide",s[tone])}>{children}</span>;
}
export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) { return <input className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm placeholder:text-slate-600 focus:border-cyan/50" {...props}/>; }
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea className="w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-sm placeholder:text-slate-600 focus:border-cyan/50" {...props}/>; }
export function Loading() { return <div className="space-y-3">{[1,2,3].map(i=><div key={i} className="h-24 animate-pulse rounded-2xl bg-white/5"/>)}</div>; }
export function Empty({ title,body }: { title:string; body:string }) { return <div className="rounded-2xl border border-dashed border-white/10 p-10 text-center"><p className="font-bold">{title}</p><p className="mt-2 text-sm text-slate-500">{body}</p></div>; }
