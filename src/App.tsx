import { useEffect, useState, createContext, useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from "react-router-dom";
import { onAuthStateChanged, signInWithPopup, signOut, User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";
import { UserProfile } from "./types";
import { Layout, LayoutDashboard, PlusCircle, Settings, LogOut, Shield, Globe } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Pages
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import Builder from "./pages/Builder";
import AdminPanel from "./pages/AdminPanel";
import SitePreview from "./pages/SitePreview";

// Context
interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        const isAdminEmail = user.email === "t8691354@gmail.com";
        
        if (docSnap.exists()) {
          const existingProfile = docSnap.data() as UserProfile;
          // Force admin role if email matches but role is different
          if (isAdminEmail && existingProfile.role !== "admin") {
            const updatedProfile = { ...existingProfile, role: "admin" as const };
            await setDoc(docRef, updatedProfile);
            setProfile(updatedProfile);
          } else {
            setProfile(existingProfile);
          }
        } else {
          const newProfile: UserProfile = {
            uid: user.uid,
            email: user.email || "",
            role: isAdminEmail ? "admin" : "user",
            createdAt: new Date().toISOString(),
          };
          await setDoc(docRef, newProfile);
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const signIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const isAdmin = user?.email === "t8691354@gmail.com" || profile?.role === "admin";

  return (
    <AuthContext.Provider value={{ user, profile, isAdmin, loading, signIn, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

const ProtectedRoute = ({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) => {
  const { user, profile, isAdmin, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to="/" />;
  if (adminOnly && !isAdmin) return <Navigate to="/dashboard" />;

  return <>{children}</>;
};

const AdminBanner = () => {
  const { isAdmin } = useAuth();
  if (!isAdmin) return null;
  return (
    <div className="bg-neutral-900 text-white text-[10px] font-bold uppercase tracking-[0.2em] py-1 text-center sticky top-0 z-[100]">
      Admin Mode Active
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans">
          <AdminBanner />
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/builder"
              element={
                <ProtectedRoute>
                  <Builder />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute adminOnly>
                  <AdminPanel />
                </ProtectedRoute>
              }
            />
            <Route path="/preview/:id" element={<SitePreview />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}
