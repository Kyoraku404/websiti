import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import { FirebaseSetupGuard } from "@/components/firebase-setup-guard";

export const metadata: Metadata = {
  title: "NEON SHELL — Build. Ship. Level Up.",
  description: "A project-first global programming academy."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <FirebaseSetupGuard>
          <AuthProvider>{children}</AuthProvider>
        </FirebaseSetupGuard>
        <Toaster theme="dark" richColors position="top-right" />
      </body>
    </html>
  );
}
