import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";
import { GeneratedWebsite } from "../types";
import { ArrowLeft, Monitor, Smartphone, Tablet, Download, Share2, Globe } from "lucide-react";
import { cn } from "../lib/utils";

export default function SitePreview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [site, setSite] = useState<GeneratedWebsite | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"desktop" | "tablet" | "mobile">("desktop");

  useEffect(() => {
    const fetchSite = async () => {
      if (!id) return;
      const docSnap = await getDoc(doc(db, "websites", id));
      if (docSnap.exists()) {
        setSite({ id: docSnap.id, ...docSnap.data() } as GeneratedWebsite);
      }
      setLoading(false);
    };
    fetchSite();
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-screen">Loading Preview...</div>;
  if (!site) return <div className="flex items-center justify-center h-screen">Site not found.</div>;

  return (
    <div className="h-screen flex flex-col bg-neutral-900 overflow-hidden">
      {/* Toolbar */}
      <header className="px-8 py-4 bg-neutral-800 border-b border-neutral-700 flex items-center justify-between z-50">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-neutral-700 rounded-full transition-all text-white">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <Globe className="text-neutral-900 w-5 h-5" />
            </div>
            <span className="text-white font-bold tracking-tight">{site.name}</span>
            {user?.email === "t8691354@gmail.com" && (
              <span className="ml-2 px-1.5 py-0.5 bg-white text-neutral-900 rounded text-[8px] font-bold uppercase">Admin</span>
            )}
          </div>
        </div>

        {/* View Mode Toggles */}
        <div className="flex items-center bg-neutral-700 rounded-full p-1">
          <button
            onClick={() => setViewMode("desktop")}
            className={cn("p-2 rounded-full transition-all", viewMode === "desktop" ? "bg-white text-neutral-900" : "text-neutral-400 hover:text-white")}
          >
            <Monitor className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode("tablet")}
            className={cn("p-2 rounded-full transition-all", viewMode === "tablet" ? "bg-white text-neutral-900" : "text-neutral-400 hover:text-white")}
          >
            <Tablet className="w-5 h-5" />
          </button>
          <button
            onClick={() => setViewMode("mobile")}
            className={cn("p-2 rounded-full transition-all", viewMode === "mobile" ? "bg-white text-neutral-900" : "text-neutral-400 hover:text-white")}
          >
            <Smartphone className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button className="px-5 py-2 bg-neutral-700 text-white rounded-full text-sm font-medium hover:bg-neutral-600 transition-all flex items-center gap-2">
            <Share2 className="w-4 h-4" />
            Share
          </button>
          <button className="px-5 py-2 bg-white text-neutral-900 rounded-full text-sm font-bold hover:bg-neutral-100 transition-all flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Code
          </button>
        </div>
      </header>

      {/* Preview Area */}
      <main className="flex-1 bg-neutral-900 p-8 flex items-center justify-center overflow-hidden">
        <div
          className={cn(
            "bg-white shadow-2xl transition-all duration-500 overflow-hidden rounded-lg",
            viewMode === "desktop" ? "w-full h-full" : viewMode === "tablet" ? "w-[768px] h-[1024px] max-h-full" : "w-[375px] h-[667px] max-h-full"
          )}
        >
          <iframe
            srcDoc={`
              <!DOCTYPE html>
              <html>
                <head>
                  <meta charset="UTF-8">
                  <meta name="viewport" content="width=device-width, initial-scale=1.0">
                  <style>${site.generatedCode.css}</style>
                </head>
                <body>
                  ${site.generatedCode.html}
                  <script>${site.generatedCode.js}</script>
                </body>
              </html>
            `}
            className="w-full h-full border-none"
            title="Site Preview"
          />
        </div>
      </main>
    </div>
  );
}
