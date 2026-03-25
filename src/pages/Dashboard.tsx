import { useEffect, useState } from "react";
import { useAuth } from "../App";
import { db } from "../firebase";
import { collection, query, where, onSnapshot, orderBy, deleteDoc, doc } from "firebase/firestore";
import { GeneratedWebsite } from "../types";
import { Plus, Globe, Trash2, ExternalLink, LayoutDashboard, Settings, Shield, LogOut } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";

export default function Dashboard() {
  const { user, profile, isAdmin, logout } = useAuth();
  const [websites, setWebsites] = useState<GeneratedWebsite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "websites"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sites = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GeneratedWebsite));
      setWebsites(sites);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching websites:", error);
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this website?")) {
      await deleteDoc(doc(db, "websites", id));
    }
  };

  return (
    <div className="flex min-h-screen bg-neutral-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-neutral-200 flex flex-col p-6 fixed h-full">
        <div className="flex items-center gap-2 mb-12">
          <div className="w-8 h-8 bg-neutral-900 rounded-lg flex items-center justify-center">
            <Globe className="text-white w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">Weblino AI</span>
        </div>

        <nav className="flex-1 space-y-2">
          <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 bg-neutral-100 text-neutral-900 rounded-xl font-medium">
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </Link>
          <Link to="/builder" className="flex items-center gap-3 px-4 py-3 text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900 rounded-xl transition-all">
            <Plus className="w-5 h-5" />
            New Website
          </Link>
          {isAdmin && (
            <Link to="/admin" className="flex items-center gap-3 px-4 py-3 text-neutral-500 hover:bg-neutral-50 hover:text-neutral-900 rounded-xl transition-all">
              <Shield className="w-5 h-5" />
              Admin Panel
            </Link>
          )}
        </nav>

        <div className="pt-6 border-t border-neutral-100">
          <div className="px-4 py-2 mb-2 text-[10px] text-neutral-400 font-mono truncate flex items-center gap-2">
            Logged in as: {user?.email}
            {isAdmin && <span className="px-1.5 py-0.5 bg-neutral-900 text-white rounded text-[8px] font-bold uppercase">Admin</span>}
          </div>
          <button onClick={logout} className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-all w-full text-left">
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 p-12">
        <header className="flex items-center justify-between mb-12">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-4xl font-bold tracking-tight">My Websites</h1>
              {isAdmin && <span className="px-2 py-1 bg-neutral-900 text-white rounded text-[10px] font-bold uppercase tracking-wider">Admin Mode</span>}
            </div>
            <p className="text-neutral-500">Manage and preview your generated projects.</p>
          </div>
          <Link
            to="/builder"
            className="px-6 py-3 bg-neutral-900 text-white rounded-full font-medium hover:bg-neutral-800 transition-all flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Build New Site
          </Link>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 bg-neutral-200 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : websites.length === 0 ? (
          <div className="text-center py-32 bg-white rounded-[40px] border border-neutral-200">
            <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Globe className="w-10 h-10 text-neutral-300" />
            </div>
            <h2 className="text-2xl font-bold mb-2">No websites yet</h2>
            <p className="text-neutral-500 mb-8">Start your first project with our AI builder.</p>
            <Link
              to="/builder"
              className="px-8 py-4 bg-neutral-900 text-white rounded-full font-medium hover:bg-neutral-800 transition-all inline-flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Build New Site
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence>
              {websites.map((site) => (
                <motion.div
                  key={site.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="group bg-white rounded-[40px] border border-neutral-200 overflow-hidden hover:shadow-xl transition-all"
                >
                  <div className="aspect-video bg-neutral-100 relative overflow-hidden">
                    <img 
                      src={`https://picsum.photos/seed/${site.id}/800/600`} 
                      alt={site.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-neutral-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                      <Link
                        to={`/preview/${site.id}`}
                        className="p-3 bg-white rounded-full text-neutral-900 hover:scale-110 transition-transform"
                      >
                        <ExternalLink className="w-6 h-6" />
                      </Link>
                      <button
                        onClick={() => handleDelete(site.id)}
                        className="p-3 bg-red-500 rounded-full text-white hover:scale-110 transition-transform"
                      >
                        <Trash2 className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-bold truncate">{site.name}</h3>
                      <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">{site.businessType}</span>
                    </div>
                    <p className="text-neutral-500 text-sm line-clamp-2 mb-6">{site.description}</p>
                    <div className="flex items-center justify-between pt-6 border-t border-neutral-100">
                      <span className="text-xs text-neutral-400">Created {new Date(site.createdAt).toLocaleDateString()}</span>
                      <Link to={`/preview/${site.id}`} className="text-sm font-bold text-neutral-900 hover:underline">View Site</Link>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>
    </div>
  );
}
