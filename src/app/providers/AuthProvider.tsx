import * as React from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

import { firebaseEnabled, requireFirebase } from "@/lib/firebase";
import type { ApprovalStatus, UserProfile, UserRole } from "@/lib/types";

type AuthContextValue = {
  firebaseEnabled: boolean;
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (args: {
    name: string;
    email: string;
    password: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  // Admin helpers
  pendingUsers: UserProfile[];
  approveUser: (uid: string) => Promise<void>;
  rejectUser: (uid: string) => Promise<void>;

  /**
   * When Firebase is not configured, users can still explore the UI in a read‑only mode.
   * Setting `guest` to true allows rendering the app shell even without authentication.
   */
  guest: boolean;
  /**
   * Enter guest (demo) mode. This only has effect when `firebaseEnabled` is false.
   */
  continueAsGuest: () => void;
};

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

function parseEmailList(envVar: string | undefined): string[] {
  if (!envVar) return [];
  return envVar
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

function parseAdminEmails(): string[] {
  // Comma-separated list of admin emails.
  // Example: VITE_ADMIN_EMAILS=admin@company.com,cto@company.com
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = (import.meta.env as any)?.VITE_ADMIN_EMAILS as string | undefined;
  return parseEmailList(raw);
}

function parseManagerEmails(): string[] {
  // Comma-separated list of manager emails (optional)
  // Example: VITE_MANAGER_EMAILS=manager1@company.com,manager2@company.com
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = (import.meta.env as any)?.VITE_MANAGER_EMAILS as string | undefined;
  return parseEmailList(raw);
}

function parseHREmails(): string[] {
  // Comma-separated list of HR emails (optional)
  // Example: VITE_HR_EMAILS=hr1@company.com,hr2@company.com
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = (import.meta.env as any)?.VITE_HR_EMAILS as string | undefined;
  return parseEmailList(raw);
}

/**
 * Determine user role based on email.
 * Admins take highest precedence, followed by HR, then Manager, then Employee.
 */
function getRoleFromEmail(email: string | null | undefined): UserRole {
  if (!email) return "employee";
  const em = email.toLowerCase();
  const admins = parseAdminEmails();
  if (admins.includes(em)) return "admin";
  const hrEmails = parseHREmails();
  if (hrEmails.includes(em)) return "hr";
  const managerEmails = parseManagerEmails();
  if (managerEmails.includes(em)) return "manager";
  return "employee";
}


function isAdminEmail(email?: string | null) {
  if (!email) return false;
  const admins = parseAdminEmails();
  return admins.includes(email.toLowerCase());
}

async function ensureProfileExists(user: User): Promise<UserProfile> {
  const { db } = requireFirebase();
  const userRef = doc(db, "users", user.uid);
  const snap = await getDoc(userRef);
  const email = user.email ?? "";

  if (snap.exists()) {
    return snap.data() as UserProfile;
  }

  // Create a profile if it doesn't exist.
  // Determine role based on configured email lists. Admins, HR and managers are
  // immediately approved. All other users are marked as pending employees.
  const role: UserRole = getRoleFromEmail(email);
  // Admins, HR and managers should be approved automatically. Employees require approval.
  const status: ApprovalStatus = role === "employee" ? "pending" : "approved";

  const profile: UserProfile = {
    uid: user.uid,
    email,
    displayName: user.displayName || email.split("@")[0] || "User",
    role,
    status,
    createdAt: serverTimestamp(),
    ...(status === "approved" ? { approvedAt: serverTimestamp() } : {}),
  };

  await setDoc(userRef, profile, { merge: true });
  return profile;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<User | null>(null);
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [pendingUsers, setPendingUsers] = React.useState<UserProfile[]>([]);

  // When Firebase is not configured, allow exploring the UI via "guest" mode.
  // Persist the guest flag in localStorage so page reloads keep the state.
  const [guest, setGuest] = React.useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return localStorage.getItem("guest") === "true";
    } catch {
      return false;
    }
  });

  React.useEffect(() => {
    if (!firebaseEnabled) {
      setLoading(false);
      setUser(null);
      setProfile(null);
      return;
    }

    const { auth } = requireFirebase();

    const unsub = onAuthStateChanged(auth, async (u) => {
      setLoading(true);
      setError(null);
      setUser(u);
      try {
        if (!u) {
          setProfile(null);
          setLoading(false);
          return;
        }
        const p = await ensureProfileExists(u);
        setProfile(p);
      } catch (e) {
        setProfile(null);
        setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  // Subscribe to pending users for admins
  React.useEffect(() => {
    if (!firebaseEnabled) return;
    if (!profile || profile.role !== "admin") {
      setPendingUsers([]);
      return;
    }
    const { db } = requireFirebase();
    const q = query(collection(db, "users"), where("status", "==", "pending"));
    const unsub = onSnapshot(q, (snap) => {
      const next: UserProfile[] = [];
      snap.forEach((d) => next.push(d.data() as UserProfile));
      setPendingUsers(next);
    });
    return () => unsub();
  }, [profile?.role]);

  const login = React.useCallback(async (email: string, password: string) => {
    setError(null);
    const { auth } = requireFirebase();
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const p = await ensureProfileExists(cred.user);

    // Block access if not approved
    if (p.status !== "approved") {
      await signOut(auth);
      throw new Error(
        "Akun kamu masih menunggu persetujuan admin. Silakan coba lagi setelah disetujui.",
      );
    }
  }, []);

  const register = React.useCallback(
    async ({ name, email, password }: { name: string; email: string; password: string }) => {
      setError(null);
      const { auth, db } = requireFirebase();
      const cred = await createUserWithEmailAndPassword(auth, email, password);

      // Determine role and approval status based on configured email lists.
      const assignedRole: UserRole = getRoleFromEmail(email);
      // Automatically approve admins, HR and managers. Employees are pending.
      const status: ApprovalStatus = assignedRole === "employee" ? "pending" : "approved";

      const profile: UserProfile = {
        uid: cred.user.uid,
        email,
        displayName: name,
        role: assignedRole,
        status,
        createdAt: serverTimestamp(),
        ...(status === "approved" ? { approvedAt: serverTimestamp() } : {}),
      };

      await setDoc(doc(db, "users", cred.user.uid), profile, { merge: true });

      // Sign out users that are not yet approved (i.e., employees) until approved.
      if (status !== "approved") {
        await signOut(auth);
      }
    },
    [],
  );

  const logout = React.useCallback(async () => {
    setError(null);
    // If Firebase is not configured, simply clear local user/profile state.
    if (!firebaseEnabled) {
      setUser(null);
      setProfile(null);
      // Clear guest mode on logout
      setGuest(false);
      try {
        localStorage.removeItem("guest");
      } catch {
        /* ignore */
      }
      return;
    }
    const { auth } = requireFirebase();
    await signOut(auth);
  }, []);

  const approveUser = React.useCallback(async (uid: string) => {
    const { db } = requireFirebase();
    await updateDoc(doc(db, "users", uid), {
      status: "approved" satisfies ApprovalStatus,
      approvedAt: serverTimestamp(),
      rejectedAt: null,
    });
  }, []);

  const rejectUser = React.useCallback(async (uid: string) => {
    const { db } = requireFirebase();
    await updateDoc(doc(db, "users", uid), {
      status: "rejected" satisfies ApprovalStatus,
      rejectedAt: serverTimestamp(),
    });
  }, []);

  /**
   * Enable guest (demo) mode when Firebase is not configured. Sets `guest` to true
   * and persists it to localStorage. When `firebaseEnabled` is true this has no effect.
   */
  const continueAsGuest = React.useCallback(() => {
    if (firebaseEnabled) return;
    setGuest(true);
    try {
      localStorage.setItem("guest", "true");
    } catch {
      /* ignore */
    }
  }, [firebaseEnabled]);

  const value: AuthContextValue = {
    firebaseEnabled,
    user,
    profile,
    loading,
    error,
    login,
    register,
    logout,
    pendingUsers,
    approveUser,
    rejectUser,
    guest,
    continueAsGuest,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider />");
  }
  return ctx;
}
