"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "./firebase";
import type { UserProfile } from "./types";

type Context = { user: User|null; profile: UserProfile|null; loading: boolean };
const AuthContext = createContext<Context>({ user:null, profile:null, loading:true });
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state,setState] = useState<Context>({ user:null, profile:null, loading:true });
  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;
    const unsubscribeAuth = onAuthStateChanged(auth, user => {
      unsubscribeProfile?.();
      unsubscribeProfile = undefined;
      if (!user) {
        setState({ user:null, profile:null, loading:false });
        return;
      }
      unsubscribeProfile = onSnapshot(
        doc(db,"users",user.uid),
        snap => setState({ user, profile: snap.exists() ? snap.data() as UserProfile : null, loading:false }),
        () => setState({ user, profile:null, loading:false })
      );
    });
    return () => {
      unsubscribeProfile?.();
      unsubscribeAuth();
    };
  },[]);
  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
