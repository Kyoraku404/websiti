"use client";
import { useEffect, useState } from "react";
import { onSnapshot, type Query, type DocumentData } from "firebase/firestore";
export function useLiveQuery<T>(query: Query<DocumentData>|null) {
  const [data,setData] = useState<T[]>([]); const [loading,setLoading] = useState(true); const [error,setError] = useState("");
  useEffect(() => {
    if (!query) { setData([]); setLoading(false); return; }
    return onSnapshot(query, snap => { setData(snap.docs.map(d => ({ id:d.id,...d.data() })) as T[]); setLoading(false); }, e => { setError(e.message); setLoading(false); });
  },[query]);
  return { data,loading,error };
}
