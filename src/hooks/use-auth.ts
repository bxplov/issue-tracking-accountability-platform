"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

interface UserProfile {
  uid: string;
  email: string;
  role: "admin" | "user";
  createdAt?: any;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setUserProfile(null);
        setLoading(false);
        return;
      }

      setUser(firebaseUser);

      const userRef = doc(db, "users", firebaseUser.uid);
      const snap = await getDoc(userRef);

      // ✅ Auto-create user profile with createdAt
      if (!snap.exists()) {
        await setDoc(userRef, {
          email: firebaseUser.email,
          role: "user",
          createdAt: serverTimestamp(),
        });
      }

      const finalSnap = snap.exists() ? snap : await getDoc(userRef);

      setUserProfile({
        uid: firebaseUser.uid,
        email: firebaseUser.email ?? "",
        role: finalSnap.data()?.role ?? "user",
        createdAt: finalSnap.data()?.createdAt,
      });

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { user, userProfile, loading };
}
