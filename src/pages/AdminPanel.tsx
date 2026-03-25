import { useEffect, useState } from "react";
import { useAuth } from "../App";
import { db } from "../firebase";
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, orderBy } from "firebase/firestore";
import { WebsiteTemplate, ApiKey, GeneratedWebsite } from "../types";
import { 
  Plus, Trash2, Edit2, Save, X, Layout, Key, Globe, 
  Code, FileText, ChevronRight, Settings, Shield, LogOut, LayoutDashboard, Palette
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "../lib/utils";

export default function AdminPanel() {
  const { user, profile, isAdmin, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"templates" | "keys" | "websites">("templates");
  
  const [templates, setTemplates] = useState<WebsiteTemplate[]>([]);
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [websites, setWebsites] = useState<GeneratedWebsite[]>([]);
  
  const [isEditingTemplate, setIsEditingTemplate] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState<Partial<WebsiteTemplate>>({
    name: "",
    description: "",
    category: "General",
    html: "<div></div>",
    css: "body { font-family: sans-serif; }",
    js: "console.log('Hello World');"
  });

  const [isAddingKey, setIsAddingKey] = useState(false);
  const [newKey, setNewKey] = useState<Partial<ApiKey>>({
    name: "",
    key: "",
    service: "Gemini"
  });

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    if (activeTab === "templates") {
      const q = query(collection(db, "templates"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      setTemplates(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WebsiteTemplate)));
    } else if (activeTab === "keys") {
      const q = query(collection(db, "apiKeys"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      setKeys(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ApiKey)));
    } else if (activeTab === "websites") {
      const q = query(collection(db, "websites"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      setWebsites(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as GeneratedWebsite)));
    }
  };

  const handleSaveTemplate = async () => {
    if (!currentTemplate.name || !currentTemplate.html) return;
    
    try {
      if (currentTemplate.id) {
        await updateDoc(doc(db, "templates", currentTemplate.id), currentTemplate);
      } else {
        await addDoc(collection(db, "templates"), {
          ...currentTemplate,
          createdAt: new Date().toISOString()
        });
      }
      setIsEditingTemplate(false);
      setCurrentTemplate({ name: "", description: "", category: "General", html: "", css: "", js: "" });
      fetchData();
    } catch (error) {
      console.error("Save template failed:", error);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (window.confirm("Delete this template?")) {
      await deleteDoc(doc(db, "templates", id));
      fetchData();
    }
  };

  const handleAddKey = async () => {
    if (!newKey.name || !newKey.key) return;
    try {
      await addDoc(collection(db, "apiKeys"), {
        ...newKey,
        createdAt: new Date().toISOString()
      });
      setIsAddingKey(false);
      setNewKey({ name: "", key: "", service: "Gemini" });
      fetchData();
    } catch (error) {
      console.error("Add key failed:", error);
    }
  };

  const handleDeleteKey = async (id: string) => {
    if (window.confirm("Delete this API key?")) {
      await deleteDoc(doc(db, "apiKeys", id));
      fetchData();
    }
  };

  return (
    <div className="flex min-h-screen bg-neutral-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-neutral-200 flex flex-col p-6 fixed h-full">
        <div className="flex items-center gap-2 mb-12">
          <div className="w-8 h-8 bg-neutral-900 rounded-lg flex items-center justify-center">
            <Shield className="text-white w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">Admin Console</span>
          {user?.email === "t8691354@gmail.com" && (
            <span className="ml-2 px-1.5 py-0.5 bg-neutral-900 text-white rounded text-[8px] font-bold uppercase">Super Admin</span>
          )}
        </div>

        <nav className="flex-1 space-y-2">
          <button
            onClick={() => setActiveTab("templates")}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl font-medium w-full transition-all",
              activeTab === "templates" ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-50"
            )}
          >
            <Layout className="w-5 h-5" />
            Templates
          </button>
          <button
            onClick={() => setActiveTab("keys")}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl font-medium w-full transition-all",
              activeTab === "keys" ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-50"
            )}
          >
            <Key className="w-5 h-5" />
            API Keys
          </button>
          <button
            onClick={() => setActiveTab("websites")}
            className={cn(
              "flex items-center gap-3 px-4 py-3 rounded-xl font-medium w-full transition-all",
              activeTab === "websites" ? "bg-neutral-900 text-white" : "text-neutral-500 hover:bg-neutral-50"
            )}
          >
            <Globe className="w-5 h-5" />
            All Websites
          </button>
          <div className="pt-6 border-t border-neutral-100 mt-6">
            <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 text-neutral-500 hover:bg-neutral-50 rounded-xl transition-all">
              <LayoutDashboard className="w-5 h-5" />
              Back to App
            </Link>
          </div>
        </nav>

        <div className="pt-6 border-t border-neutral-100">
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
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              {activeTab === "templates" ? "Template Management" : activeTab === "keys" ? "API Key Management" : "Generated Websites"}
            </h1>
            <p className="text-neutral-500">Manage your platform's core assets and data.</p>
          </div>
          {activeTab === "templates" && (
            <button
              onClick={() => {
                setCurrentTemplate({ name: "", description: "", category: "General", html: "", css: "", js: "" });
                setIsEditingTemplate(true);
              }}
              className="px-6 py-3 bg-neutral-900 text-white rounded-full font-medium hover:bg-neutral-800 transition-all flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Template
            </button>
          )}
          {activeTab === "keys" && (
            <button
              onClick={() => setIsAddingKey(true)}
              className="px-6 py-3 bg-neutral-900 text-white rounded-full font-medium hover:bg-neutral-800 transition-all flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add API Key
            </button>
          )}
        </header>

        {/* Templates Tab */}
        {activeTab === "templates" && (
          <div className="grid grid-cols-1 gap-6">
            {templates.map(template => (
              <div key={template.id} className="bg-white border border-neutral-200 rounded-[32px] p-8 flex items-center justify-between group">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center">
                    <Code className="w-8 h-8 text-neutral-400" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold">{template.name}</h3>
                    <p className="text-neutral-500 text-sm">{template.description}</p>
                    <span className="inline-block mt-2 px-3 py-1 bg-neutral-100 rounded-full text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      {template.category}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => {
                      setCurrentTemplate(template);
                      setIsEditingTemplate(true);
                    }}
                    className="p-3 bg-neutral-100 text-neutral-900 rounded-full hover:bg-neutral-200 transition-all"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDeleteTemplate(template.id)}
                    className="p-3 bg-red-50 text-red-500 rounded-full hover:bg-red-100 transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Keys Tab */}
        {activeTab === "keys" && (
          <div className="bg-white border border-neutral-200 rounded-[32px] overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50">
                  <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider text-neutral-400">Name</th>
                  <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider text-neutral-400">Service</th>
                  <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider text-neutral-400">Key</th>
                  <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider text-neutral-400">Created</th>
                  <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider text-neutral-400">Actions</th>
                </tr>
              </thead>
              <tbody>
                {keys.map(key => (
                  <tr key={key.id} className="border-b border-neutral-50 hover:bg-neutral-50/50 transition-colors">
                    <td className="px-8 py-6 font-bold">{key.name}</td>
                    <td className="px-8 py-6 text-neutral-500">{key.service}</td>
                    <td className="px-8 py-6 font-mono text-xs text-neutral-400">••••••••••••••••</td>
                    <td className="px-8 py-6 text-neutral-400 text-sm">{new Date(key.createdAt).toLocaleDateString()}</td>
                    <td className="px-8 py-6">
                      <button onClick={() => handleDeleteKey(key.id)} className="text-red-500 hover:text-red-700">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Websites Tab */}
        {activeTab === "websites" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {websites.map(site => (
              <div key={site.id} className="bg-white border border-neutral-200 rounded-[32px] overflow-hidden">
                <div className="aspect-video bg-neutral-100 relative">
                  <img 
                    src={`https://picsum.photos/seed/${site.id}/800/600`} 
                    alt={site.name} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur rounded-full text-[10px] font-bold uppercase tracking-wider">
                    {site.businessType}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="font-bold text-lg mb-1">{site.name}</h3>
                  <p className="text-xs text-neutral-400 mb-4">User ID: {site.userId.substring(0, 8)}...</p>
                  <Link to={`/preview/${site.id}`} className="text-sm font-bold text-neutral-900 hover:underline flex items-center gap-2">
                    View Site <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Template Editor Modal */}
      <AnimatePresence>
        {isEditingTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-12"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[40px] w-full max-w-6xl h-full flex flex-col overflow-hidden shadow-2xl"
            >
              <header className="px-12 py-8 border-b border-neutral-100 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{currentTemplate.id ? "Edit Template" : "New Template"}</h2>
                  <p className="text-sm text-neutral-500">Configure the base code for AI generation.</p>
                </div>
                <button onClick={() => setIsEditingTemplate(false)} className="p-3 hover:bg-neutral-100 rounded-full transition-all">
                  <X className="w-6 h-6" />
                </button>
              </header>

              <div className="flex-1 overflow-y-auto p-12 grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Template Name</label>
                    <input
                      type="text"
                      value={currentTemplate.name}
                      onChange={e => setCurrentTemplate(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-6 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Description</label>
                    <textarea
                      rows={3}
                      value={currentTemplate.description}
                      onChange={e => setCurrentTemplate(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-6 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-neutral-900 resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Category</label>
                      <input
                        type="text"
                        value={currentTemplate.category}
                        onChange={e => setCurrentTemplate(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-6 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-neutral-900"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                      <Code className="w-4 h-4" /> HTML Structure
                    </label>
                    <textarea
                      rows={6}
                      value={currentTemplate.html}
                      onChange={e => setCurrentTemplate(prev => ({ ...prev, html: e.target.value }))}
                      className="w-full px-6 py-4 bg-neutral-900 text-green-400 font-mono text-xs rounded-2xl focus:outline-none resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                        <Palette className="w-4 h-4" /> CSS
                      </label>
                      <textarea
                        rows={6}
                        value={currentTemplate.css}
                        onChange={e => setCurrentTemplate(prev => ({ ...prev, css: e.target.value }))}
                        className="w-full px-6 py-4 bg-neutral-900 text-blue-400 font-mono text-xs rounded-2xl focus:outline-none resize-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-neutral-400 flex items-center gap-2">
                        <FileText className="w-4 h-4" /> JS
                      </label>
                      <textarea
                        rows={6}
                        value={currentTemplate.js}
                        onChange={e => setCurrentTemplate(prev => ({ ...prev, js: e.target.value }))}
                        className="w-full px-6 py-4 bg-neutral-900 text-yellow-400 font-mono text-xs rounded-2xl focus:outline-none resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <footer className="px-12 py-8 border-t border-neutral-100 flex justify-end gap-4">
                <button
                  onClick={() => setIsEditingTemplate(false)}
                  className="px-8 py-4 bg-white border border-neutral-200 text-neutral-900 rounded-2xl font-bold hover:bg-neutral-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveTemplate}
                  className="px-8 py-4 bg-neutral-900 text-white rounded-2xl font-bold hover:bg-neutral-800 transition-all flex items-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  Save Template
                </button>
              </footer>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* API Key Modal */}
      <AnimatePresence>
        {isAddingKey && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[40px] w-full max-w-md p-10 shadow-2xl"
            >
              <h2 className="text-2xl font-bold mb-8">Add API Key</h2>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Key Name</label>
                  <input
                    type="text"
                    value={newKey.name}
                    onChange={e => setNewKey(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Gemini Production"
                    className="w-full px-6 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Service</label>
                  <select
                    value={newKey.service}
                    onChange={e => setNewKey(prev => ({ ...prev, service: e.target.value }))}
                    className="w-full px-6 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none"
                  >
                    <option>Gemini</option>
                    <option>OpenAI</option>
                    <option>Stripe</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">API Key</label>
                  <input
                    type="password"
                    value={newKey.key}
                    onChange={e => setNewKey(prev => ({ ...prev, key: e.target.value }))}
                    className="w-full px-6 py-4 bg-neutral-50 border border-neutral-200 rounded-2xl focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-4 mt-10">
                <button
                  onClick={() => setIsAddingKey(false)}
                  className="flex-1 py-4 bg-white border border-neutral-200 text-neutral-900 rounded-2xl font-bold hover:bg-neutral-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddKey}
                  className="flex-1 py-4 bg-neutral-900 text-white rounded-2xl font-bold hover:bg-neutral-800 transition-all"
                >
                  Add Key
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
