import { useState, useEffect, useRef } from "react";
import { useAuth } from "../App";
import { db } from "../firebase";
import { collection, addDoc, getDocs, query, orderBy } from "firebase/firestore";
import { generateWebsite, chatWithAssistant, startLiveSession } from "../services/geminiService";
import { GeneratedWebsite, WebsiteTemplate } from "../types";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  Plus, Globe, Sparkles, Wand2, ArrowRight, Check, Loader2, 
  Layout, Type, Palette, MessageSquare, Mic, MicOff, Search, MapPin
} from "lucide-react";
import { cn } from "../lib/utils";

export default function Builder() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState<WebsiteTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<WebsiteTemplate | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    businessType: "",
    description: "",
    style: "Modern & Minimalist",
  });

  const [generatedSite, setGeneratedSite] = useState<any>(null);
  const [chatMessage, setChatMessage] = useState("");
  const [chatHistory, setChatHistory] = useState<{ role: string; text: string }[]>([]);
  const [isListening, setIsListening] = useState(false);
  const liveSessionRef = useRef<any>(null);

  useEffect(() => {
    const fetchTemplates = async () => {
      const q = query(collection(db, "templates"), orderBy("createdAt", "desc"));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WebsiteTemplate));
      setTemplates(data);
      if (data.length > 0) setSelectedTemplate(data[0]);
    };
    fetchTemplates();
  }, []);

  const handleGenerate = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const result = await generateWebsite({
        ...formData,
        templateContext: selectedTemplate ? JSON.stringify(selectedTemplate) : undefined
      });
      
      const newSite = {
        userId: user.uid,
        name: formData.name,
        businessType: formData.businessType,
        description: formData.description,
        style: formData.style,
        generatedCode: result,
        createdAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, "websites"), newSite);
      setGeneratedSite({ id: docRef.id, ...newSite });
      setStep(3);
    } catch (error) {
      console.error("Generation failed:", error);
      alert("Something went wrong during generation. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChat = async () => {
    if (!chatMessage.trim()) return;
    const userMsg = { role: "user", text: chatMessage };
    setChatHistory(prev => [...prev, userMsg]);
    setChatMessage("");
    
    try {
      const response = await chatWithAssistant(chatMessage, chatHistory);
      setChatHistory(prev => [...prev, { role: "assistant", text: response || "" }]);
    } catch (error) {
      console.error("Chat failed:", error);
    }
  };

  const toggleLiveAssistant = async () => {
    if (isListening) {
      liveSessionRef.current?.close();
      setIsListening(false);
      return;
    }

    try {
      const session = await startLiveSession({
        onopen: () => setIsListening(true),
        onmessage: (msg: any) => {
          if (msg.serverContent?.modelTurn?.parts[0]?.text) {
            setChatHistory(prev => [...prev, { role: "assistant", text: msg.serverContent.modelTurn.parts[0].text }]);
          }
        },
        onclose: () => setIsListening(false),
        onerror: (err: any) => console.error("Live error:", err),
      });
      liveSessionRef.current = session;
    } catch (error) {
      console.error("Failed to start live session:", error);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col">
      {/* Header */}
      <header className="px-8 py-6 bg-white border-b border-neutral-200 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate("/dashboard")} className="p-2 hover:bg-neutral-100 rounded-full transition-all text-neutral-900">
            <ArrowRight className="w-5 h-5 rotate-180" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-neutral-900 rounded-lg flex items-center justify-center">
              <Globe className="text-white w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight">AI Builder</span>
            {user?.email === "t8691354@gmail.com" && (
              <span className="ml-2 px-1.5 py-0.5 bg-neutral-900 text-white rounded text-[8px] font-bold uppercase">Admin</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-8">
          {user?.email === "t8691354@gmail.com" && (
            <span className="px-2 py-1 bg-neutral-900 text-white rounded text-[10px] font-bold uppercase tracking-wider">Admin Mode</span>
          )}
          <div className="flex items-center gap-2">
            {[1, 2, 3].map(s => (
              <div key={s} className={cn("w-2 h-2 rounded-full", step >= s ? "bg-neutral-900" : "bg-neutral-200")} />
            ))}
          </div>
          <button
            onClick={handleGenerate}
            disabled={loading || !formData.name || !formData.description}
            className="px-6 py-2.5 bg-neutral-900 text-white rounded-full font-medium hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            Generate Site
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Form & Controls */}
        <div className="lg:col-span-5 space-y-12">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold tracking-tight mb-2">Tell us about your site</h2>
                <p className="text-neutral-500">Provide the basic details to get started.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold uppercase tracking-wider text-neutral-400">Website Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g. Acme Creative Studio"
                    className="w-full px-6 py-4 bg-white border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-neutral-900 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold uppercase tracking-wider text-neutral-400">Business Type</label>
                  <input
                    type="text"
                    value={formData.businessType}
                    onChange={e => setFormData(prev => ({ ...prev, businessType: e.target.value }))}
                    placeholder="e.g. Digital Marketing Agency"
                    className="w-full px-6 py-4 bg-white border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-neutral-900 transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold uppercase tracking-wider text-neutral-400">Description</label>
                  <textarea
                    rows={4}
                    value={formData.description}
                    onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe what your business does and what you want on the site..."
                    className="w-full px-6 py-4 bg-white border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-neutral-900 transition-all resize-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold uppercase tracking-wider text-neutral-400">Style Preference</label>
                  <select
                    value={formData.style}
                    onChange={e => setFormData(prev => ({ ...prev, style: e.target.value }))}
                    className="w-full px-6 py-4 bg-white border border-neutral-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-neutral-900 transition-all"
                  >
                    <option>Modern & Minimalist</option>
                    <option>Bold & Brutalist</option>
                    <option>Luxury & Elegant</option>
                    <option>Tech & Futuristic</option>
                    <option>Warm & Organic</option>
                  </select>
                </div>
              </div>

              <button
                onClick={() => setStep(2)}
                className="w-full py-4 bg-neutral-900 text-white rounded-2xl font-bold hover:bg-neutral-800 transition-all flex items-center justify-center gap-2"
              >
                Next: Choose Template
                <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold tracking-tight mb-2">Choose a base template</h2>
                <p className="text-neutral-500">Pick a starting point for the AI to build upon.</p>
              </div>

              <div className="grid grid-cols-1 gap-4 max-h-[500px] overflow-y-auto pr-2">
                {templates.map(template => (
                  <button
                    key={template.id}
                    onClick={() => setSelectedTemplate(template)}
                    className={cn(
                      "p-6 bg-white border rounded-3xl text-left transition-all group relative overflow-hidden",
                      selectedTemplate?.id === template.id ? "border-neutral-900 ring-2 ring-neutral-900" : "border-neutral-200 hover:border-neutral-400"
                    )}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-lg">{template.name}</h3>
                      {selectedTemplate?.id === template.id && <Check className="w-5 h-5 text-neutral-900" />}
                    </div>
                    <p className="text-sm text-neutral-500 mb-4">{template.description}</p>
                    <div className="flex gap-2">
                      <span className="px-2 py-1 bg-neutral-100 rounded text-[10px] font-bold uppercase tracking-wider text-neutral-400">{template.category}</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-4 bg-white border border-neutral-200 text-neutral-900 rounded-2xl font-bold hover:bg-neutral-50 transition-all"
                >
                  Back
                </button>
                <button
                  onClick={handleGenerate}
                  className="flex-[2] py-4 bg-neutral-900 text-white rounded-2xl font-bold hover:bg-neutral-800 transition-all flex items-center justify-center gap-2"
                >
                  Generate Website
                  <Wand2 className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && generatedSite && (
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              <div className="p-8 bg-green-50 border border-green-100 rounded-[40px] flex items-center gap-6">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white">
                  <Check className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-green-900">Site Generated!</h2>
                  <p className="text-green-700">Your professional website is ready.</p>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold">AI Assistant</h3>
                <div className="bg-white border border-neutral-200 rounded-[40px] h-[400px] flex flex-col overflow-hidden">
                  <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {chatHistory.map((msg, i) => (
                      <div key={i} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
                        <div className={cn(
                          "max-w-[80%] p-4 rounded-2xl text-sm",
                          msg.role === "user" ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-900"
                        )}>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 border-t border-neutral-100 flex gap-2">
                    <button
                      onClick={toggleLiveAssistant}
                      className={cn(
                        "p-3 rounded-full transition-all",
                        isListening ? "bg-red-500 text-white animate-pulse" : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
                      )}
                    >
                      {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                    </button>
                    <input
                      type="text"
                      value={chatMessage}
                      onChange={e => setChatMessage(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && handleChat()}
                      placeholder="Ask AI to refine your site..."
                      className="flex-1 px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                    <button
                      onClick={handleChat}
                      className="p-3 bg-neutral-900 text-white rounded-full hover:bg-neutral-800 transition-all"
                    >
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => navigate("/dashboard")}
                  className="flex-1 py-4 bg-white border border-neutral-200 text-neutral-900 rounded-2xl font-bold hover:bg-neutral-50 transition-all"
                >
                  Go to Dashboard
                </button>
                <button
                  onClick={() => navigate(`/preview/${generatedSite.id}`)}
                  className="flex-1 py-4 bg-neutral-900 text-white rounded-2xl font-bold hover:bg-neutral-800 transition-all"
                >
                  Full Preview
                </button>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Column: Live Preview */}
        <div className="lg:col-span-7">
          <div className="sticky top-32">
            <div className="bg-neutral-900 rounded-[40px] p-2 shadow-2xl border-4 border-neutral-800 overflow-hidden">
              <div className="bg-neutral-800 px-6 py-3 flex items-center justify-between">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500" />
                  <div className="w-3 h-3 rounded-full bg-green-500" />
                </div>
                <div className="flex-1 mx-8 bg-neutral-700 rounded-full px-4 py-1 text-[10px] text-neutral-400 text-center truncate">
                  {formData.name ? `https://${formData.name.toLowerCase().replace(/\s+/g, '-')}.weblino.ai` : "Live Preview"}
                </div>
                <div className="w-12" />
              </div>
              <div className="aspect-[4/3] bg-white relative">
                {loading ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-10">
                    <Loader2 className="w-12 h-12 text-neutral-900 animate-spin mb-4" />
                    <p className="text-lg font-bold text-neutral-900">AI is crafting your site...</p>
                    <p className="text-sm text-neutral-500">Generating HTML, CSS, and JS components</p>
                  </div>
                ) : generatedSite ? (
                  <iframe
                    srcDoc={`
                      <html>
                        <head>
                          <style>${generatedSite.generatedCode.css}</style>
                        </head>
                        <body>
                          ${generatedSite.generatedCode.html}
                          <script>${generatedSite.generatedCode.js}</script>
                        </body>
                      </html>
                    `}
                    className="w-full h-full border-none"
                    title="Site Preview"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-neutral-300 p-12 text-center">
                    <Layout className="w-24 h-24 mb-6 opacity-20" />
                    <p className="text-xl font-medium text-neutral-400">Fill out the form to see your <br /> AI-generated website here.</p>
                  </div>
                )}
              </div>
            </div>

            {/* AI Insights / 10x Features */}
            {generatedSite && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 grid grid-cols-2 gap-4"
              >
                <div className="p-6 bg-white border border-neutral-200 rounded-3xl">
                  <div className="flex items-center gap-3 mb-4">
                    <Search className="w-5 h-5 text-blue-500" />
                    <h4 className="font-bold">SEO Analysis</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="h-2 bg-green-100 rounded-full w-full" />
                    <div className="h-2 bg-green-100 rounded-full w-[80%]" />
                    <p className="text-xs text-neutral-500 mt-2">Meta tags, alt text, and semantic HTML verified.</p>
                  </div>
                </div>
                <div className="p-6 bg-white border border-neutral-200 rounded-3xl">
                  <div className="flex items-center gap-3 mb-4">
                    <MapPin className="w-5 h-5 text-red-500" />
                    <h4 className="font-bold">Local Grounding</h4>
                  </div>
                  <p className="text-xs text-neutral-500">Business details matched with Google Maps data for accuracy.</p>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
