import { useAuth } from "../App";
import { motion } from "motion/react";
import { ArrowRight, Globe, Zap, Shield, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  const { user, signIn } = useAuth();

  return (
    <div className="relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] opacity-50" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-100 rounded-full blur-[120px] opacity-50" />
      </div>

      {/* Navbar */}
      <nav className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-neutral-900 rounded-xl flex items-center justify-center">
            <Globe className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight">Weblino AI</span>
          {user?.email === "t8691354@gmail.com" && (
            <span className="ml-2 px-1.5 py-0.5 bg-neutral-900 text-white rounded text-[8px] font-bold uppercase">Admin</span>
          )}
        </div>
        <div className="flex items-center gap-8">
          <a href="#features" className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors">Features</a>
          <a href="#pricing" className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors">Pricing</a>
          {user && (user.email === "t8691354@gmail.com") && (
            <div className="flex items-center gap-4">
              <Link to="/admin" className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors">Admin</Link>
              <span className="px-2 py-0.5 bg-neutral-900 text-white rounded text-[8px] font-bold uppercase">Admin Mode</span>
            </div>
          )}
          {user ? (
            <Link to="/dashboard" className="px-5 py-2.5 bg-neutral-900 text-white rounded-full text-sm font-medium hover:bg-neutral-800 transition-all">
              Dashboard
            </Link>
          ) : (
            <button onClick={signIn} className="px-5 py-2.5 bg-neutral-900 text-white rounded-full text-sm font-medium hover:bg-neutral-800 transition-all">
              Get Started
            </button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-24 pb-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-xs font-semibold uppercase tracking-wider text-neutral-600 mb-8">
            <Sparkles className="w-3 h-3 text-yellow-500" />
            <span>Powered by Gemini 3.1 Pro</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-bold tracking-tight mb-8 leading-[0.9]">
            Build your dream <br />
            <span className="text-neutral-400 italic">website in seconds.</span>
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-neutral-500 mb-12">
            The world's most powerful AI website builder. Just describe your business, pick a style, and let Weblino handle the rest.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={user ? undefined : signIn}
              className="w-full sm:w-auto px-8 py-4 bg-neutral-900 text-white rounded-full text-lg font-medium hover:bg-neutral-800 transition-all flex items-center justify-center gap-2 group"
            >
              {user ? <Link to="/builder">Start Building Now</Link> : "Start Building Now"}
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button className="w-full sm:w-auto px-8 py-4 bg-white border border-neutral-200 text-neutral-900 rounded-full text-lg font-medium hover:bg-neutral-50 transition-all">
              View Templates
            </button>
          </div>
        </motion.div>

        {/* Hero Image / Mockup */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mt-24 relative"
        >
          <div className="aspect-video bg-white rounded-3xl border border-neutral-200 shadow-2xl overflow-hidden p-2">
            <div className="w-full h-full bg-neutral-50 rounded-2xl border border-neutral-100 flex items-center justify-center text-neutral-300">
              <img 
                src="https://picsum.photos/seed/web-builder/1920/1080" 
                alt="Weblino Interface" 
                className="w-full h-full object-cover rounded-2xl"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-32 border-t border-neutral-200">
        <div className="grid md:grid-rows-2 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 p-12 bg-white rounded-[40px] border border-neutral-200 flex flex-col justify-between">
            <div>
              <Zap className="w-12 h-12 text-blue-500 mb-8" />
              <h3 className="text-3xl font-bold mb-4">1-Click Generation</h3>
              <p className="text-lg text-neutral-500">Our AI engine produces production-ready HTML, CSS, and JS in seconds. No more dragging and dropping.</p>
            </div>
            <div className="mt-12 flex gap-4">
              <div className="w-12 h-12 bg-neutral-100 rounded-full" />
              <div className="w-12 h-12 bg-neutral-100 rounded-full" />
              <div className="w-12 h-12 bg-neutral-100 rounded-full" />
            </div>
          </div>
          <div className="p-12 bg-neutral-900 text-white rounded-[40px] flex flex-col justify-between">
            <div>
              <Shield className="w-12 h-12 text-green-400 mb-8" />
              <h3 className="text-3xl font-bold mb-4">Secure & Scalable</h3>
              <p className="text-lg text-neutral-400">Built on Firebase and Google Cloud, your sites are secure and ready for millions of visitors.</p>
            </div>
          </div>
          <div className="p-12 bg-white rounded-[40px] border border-neutral-200">
            <Globe className="w-12 h-12 text-purple-500 mb-8" />
            <h3 className="text-2xl font-bold mb-4">SEO Optimized</h3>
            <p className="text-neutral-500">Every site is generated with SEO best practices baked in from the start.</p>
          </div>
          <div className="md:col-span-2 p-12 bg-neutral-100 rounded-[40px] border border-neutral-200">
            <Sparkles className="w-12 h-12 text-yellow-500 mb-8" />
            <h3 className="text-3xl font-bold mb-4">AI Customization</h3>
            <p className="text-lg text-neutral-500">Refine your site using our AI chat assistant. Just tell it what to change, and it happens instantly.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-24 border-t border-neutral-200 flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-neutral-900 rounded-lg flex items-center justify-center">
            <Globe className="text-white w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-tight">Weblino AI</span>
        </div>
        <p className="text-neutral-400 text-sm">© 2026 Weblino AI. All rights reserved.</p>
        <div className="flex gap-8">
          <a href="#" className="text-sm text-neutral-500 hover:text-neutral-900">Twitter</a>
          <a href="#" className="text-sm text-neutral-500 hover:text-neutral-900">GitHub</a>
          <a href="#" className="text-sm text-neutral-500 hover:text-neutral-900">Privacy</a>
        </div>
      </footer>
    </div>
  );
}
