import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PixelStarsBackground } from '../auth/PixelStarsBackground';
import { 
  Activity, 
  Search, 
  Brain, 
  BookOpen, 
  Wrench, 
  TrendingUp, 
  Link, 
  BarChart,
  FileText, 
  ArrowRight
} from 'lucide-react';

interface LandingPageProps {
  onLaunch: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLaunch }) => {
  const [isExiting, setIsExiting] = useState(false);

  const handleLaunch = () => {
    setIsExiting(true);
    setTimeout(() => {
      onLaunch();
    }, 800); // Wait for fade out
  };

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          key="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.95, filter: "blur(10px)" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="min-h-screen bg-[#030712] text-slate-100 flex flex-col font-sans overflow-x-hidden relative selection:bg-cyan-500/30 selection:text-cyan-200"
        >
          {/* Reusing PixelStarsBackground */}
          <div className="fixed inset-0 z-0 pointer-events-none">
             <PixelStarsBackground />
             <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/40 via-transparent to-[#030712]/80"></div>
          </div>
          
          <div className="relative z-10 container mx-auto px-6 py-20 flex flex-col space-y-32">
            
            {/* HERO SECTION */}
            <section className="flex flex-col items-center justify-center min-h-[70vh] text-center space-y-8 mt-10">
              <motion.div
                initial={{ scale: 0.8, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-24 h-24 rounded-3xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center shadow-[0_0_50px_rgba(6,182,212,0.3)] backdrop-blur-xl"
              >
                <Activity className="w-12 h-12 text-cyan-400" />
              </motion.div>
              
              <div className="space-y-4">
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-b from-white via-cyan-100 to-cyan-600/80 drop-shadow-[0_0_30px_rgba(6,182,212,0.5)]"
                >
                  LOG FILE <br /> ANOMALY EXPLAINER
                </motion.h1>
                <motion.h2
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                  className="text-lg md:text-xl text-slate-400 font-mono tracking-widest uppercase"
                >
                  Enterprise AI-Powered Observability Platform
                </motion.h2>
              </div>

              <div className="flex items-center space-x-4 md:space-x-8 text-sm md:text-base font-bold font-mono tracking-widest text-cyan-400 pt-8">
                {['Detect', 'Analyze', 'Explain', 'Resolve'].map((word, i) => (
                  <motion.span
                    key={word}
                    initial={{ opacity: 0, filter: 'blur(10px)', y: 10 }}
                    animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
                    transition={{ duration: 0.5, delay: 0.8 + i * 0.3 }}
                  >
                    {word}
                  </motion.span>
                ))}
              </div>
            </section>

            {/* DESCRIPTION */}
            <motion.section
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8 }}
              className="max-w-4xl mx-auto"
            >
              <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-10 md:p-16 text-center shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                <h3 className="text-3xl font-bold text-slate-100 mb-6 relative z-10">
                  Transform Raw Logs Into Intelligent Insights
                </h3>
                <p className="text-lg text-slate-400 leading-relaxed relative z-10">
                  Log File Anomaly Explainer is an AI-powered observability platform that continuously monitors application logs, detects anomalies, identifies root causes, retrieves similar historical incidents, and generates intelligent remediation recommendations to accelerate incident resolution and improve system reliability.
                </p>
              </div>
            </motion.section>

            {/* PLATFORM CAPABILITIES */}
            <section className="space-y-16">
              <div className="text-center">
                <h3 className="text-3xl md:text-4xl font-bold text-slate-100">Platform Capabilities</h3>
                <div className="w-24 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto mt-6 rounded-full"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { icon: Activity, title: "AI-Powered Anomaly Detection", desc: "Automatically identifies abnormal log patterns using intelligent anomaly detection, enabling faster incident discovery before failures impact production." },
                  { icon: Brain, title: "AI Root Cause Analysis", desc: "Generates detailed, human-readable explanations that help engineers understand exactly why an anomaly occurred." },
                  { icon: BookOpen, title: "Historical Incident Retrieval", desc: "Retrieves semantically similar historical incidents from the knowledge base to accelerate troubleshooting." },
                  { icon: Search, title: "Semantic Log Search", desc: "Uses vector similarity search to understand relationships between logs beyond traditional keyword matching." },
                  { icon: Wrench, title: "Automated Remediation", desc: "Provides intelligent recommendations and suggested recovery actions generated from historical knowledge and AI reasoning." },
                  { icon: TrendingUp, title: "Real-Time Log Monitoring", desc: "Continuously monitors distributed application logs and detects anomalies as they occur." },
                  { icon: Link, title: "Dependency Correlation", desc: "Correlates events across multiple microservices to identify the actual source of failures." },
                  { icon: BarChart, title: "Interactive Analytics", desc: "Visualizes anomalies, incidents, trends, and AI explanations through enterprise dashboards." }
                ].map((cap, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="group bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-6 hover:border-cyan-500/50 hover:shadow-[0_0_30px_rgba(6,182,212,0.15)] transition-all duration-500 relative overflow-hidden cursor-default"
                  >
                    <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/0 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    <div className="w-12 h-12 bg-slate-800/80 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 border border-slate-700 group-hover:border-cyan-500/50 group-hover:text-cyan-400 relative z-10 text-slate-400">
                      <cap.icon className="w-6 h-6" />
                    </div>
                    <h4 className="text-lg font-bold text-slate-200 mb-3 relative z-10">{cap.title}</h4>
                    <p className="text-sm text-slate-400 leading-relaxed relative z-10">{cap.desc}</p>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="space-y-16 overflow-hidden">
              <div className="text-center">
                <h3 className="text-3xl md:text-4xl font-bold text-slate-100">How It Works</h3>
                <div className="w-24 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto mt-6 rounded-full"></div>
              </div>

              <div className="relative max-w-6xl mx-auto py-10">
                {/* Horizontal line connector */}
                <div className="absolute top-[4.5rem] left-8 right-8 h-0.5 bg-slate-800 hidden lg:block z-0"></div>
                <motion.div 
                  initial={{ scaleX: 0, originX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                  className="absolute top-[4.5rem] left-8 right-8 h-0.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-500 hidden lg:block z-0 opacity-50 blur-[2px]"
                ></motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 relative z-10">
                  {[
                    { step: "1", title: "Upload Logs", icon: FileText },
                    { step: "2", title: "Template Mining", icon: Wrench },
                    { step: "3", title: "Anomaly Detection", icon: Activity },
                    { step: "4", title: "Historical Retrieval", icon: BookOpen },
                    { step: "5", title: "Google Gemini AI", icon: Brain },
                    { step: "6", title: "Interactive Dashboard", icon: BarChart }
                  ].map((block, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: i * 0.15 }}
                      className="bg-slate-900 border border-slate-700 rounded-2xl p-5 text-center hover:border-cyan-500 hover:shadow-[0_0_20px_rgba(6,182,212,0.2)] transition-all cursor-default relative group"
                    >
                      <div className="w-16 h-16 bg-slate-950 border border-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 relative z-10 group-hover:scale-110 transition-transform">
                        <block.icon className="w-7 h-7 text-cyan-400" />
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-cyan-900 border border-cyan-500 rounded-full flex items-center justify-center text-[10px] font-bold text-cyan-300 font-mono shadow-[0_0_10px_rgba(6,182,212,0.5)]">
                          {block.step}
                        </div>
                      </div>
                      <h4 className="text-xs font-bold text-slate-200">{block.title}</h4>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>

            {/* WHY CHOOSE THIS PLATFORM */}
            <section className="space-y-16 max-w-5xl mx-auto">
              <div className="text-center">
                <h3 className="text-3xl md:text-4xl font-bold text-slate-100">Why Choose This Platform</h3>
                <div className="w-24 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto mt-6 rounded-full"></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {[
                  { title: "AI Intelligence", desc: "Transforms complex system logs into understandable explanations." },
                  { title: "Rapid Incident Resolution", desc: "Reduces Mean Time To Resolution by combining anomaly detection with AI-powered reasoning." },
                  { title: "Enterprise Scalability", desc: "Designed for distributed cloud-native architectures and microservices." },
                  { title: "Continuous Improvement", desc: "Learns from historical incidents and engineer feedback to improve future recommendations." }
                ].map((card, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: i * 0.1 }}
                    className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-2xl p-8 hover:border-cyan-800 transition-colors"
                  >
                    <h4 className="text-xl font-bold text-cyan-400 mb-4">{card.title}</h4>
                    <p className="text-slate-400 leading-relaxed">{card.desc}</p>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* PLATFORM METRICS */}
            <section className="py-20 border-y border-slate-800/50 bg-slate-950/30 backdrop-blur-sm -mx-6 px-6">
              <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                {[
                  { value: "99.8%", label: "Detection Accuracy" },
                  { value: "500+", label: "Historical Incidents" },
                  { value: "24×7", label: "Continuous Monitoring" },
                  { value: "<2 sec", label: "AI Analysis" }
                ].map((metric, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="space-y-2"
                  >
                    <div className="text-4xl md:text-5xl font-mono font-bold text-slate-100 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
                      {metric.value}
                    </div>
                    <div className="text-sm md:text-base font-semibold text-cyan-500 uppercase tracking-wider">
                      {metric.label}
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* TECHNOLOGY STACK */}
            <section className="space-y-16 pb-20">
              <div className="text-center">
                <h3 className="text-3xl md:text-4xl font-bold text-slate-100">Powered By</h3>
                <div className="w-24 h-1 bg-gradient-to-r from-cyan-500 to-blue-600 mx-auto mt-6 rounded-full"></div>
              </div>

              <div className="flex flex-wrap justify-center gap-4 max-w-4xl mx-auto">
                {["React", "FastAPI", "Google Gemini", "LangChain", "ChromaDB", "PostgreSQL", "Isolation Forest", "Drain3", "Tailwind CSS", "TypeScript"].map((tech, i) => (
                  <motion.div
                    key={tech}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="bg-slate-900/60 backdrop-blur-md border border-slate-700/60 rounded-xl px-6 py-3 font-mono text-sm font-semibold text-slate-300 hover:text-cyan-300 hover:border-cyan-500/50 hover:shadow-[0_0_20px_rgba(6,182,212,0.2)] transition-all cursor-default"
                  >
                    {tech}
                  </motion.div>
                ))}
              </div>
            </section>

            {/* CALL TO ACTION */}
            <section className="text-center pb-32">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleLaunch}
                className="group relative inline-flex items-center justify-center space-x-3 bg-gradient-to-r from-cyan-600 to-blue-600 px-10 py-5 rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(6,182,212,0.4)] hover:shadow-[0_0_60px_rgba(6,182,212,0.6)] transition-all duration-300 cursor-pointer"
              >
                <div className="absolute inset-0 bg-white/20 group-hover:bg-transparent transition-colors duration-300"></div>
                <span className="relative z-10 text-xl font-bold text-white tracking-wide">🚀 Launch Platform</span>
                <ArrowRight className="relative z-10 w-6 h-6 text-white group-hover:translate-x-1 transition-transform" />
              </motion.button>
            </section>
            
          </div>

          {/* FOOTER */}
          <footer className="relative z-10 border-t border-slate-800/80 bg-[#030712] py-8 text-center text-xs font-mono text-slate-500 flex flex-col md:flex-row items-center justify-center space-y-2 md:space-y-0 md:space-x-8">
            <span>Enterprise AI Observability Platform</span>
            <span className="hidden md:inline">•</span>
            <span>Version 2.4 Enterprise</span>
            <span className="hidden md:inline">•</span>
            <span>AI-Powered Log Intelligence</span>
          </footer>
          
        </motion.div>
      )}
    </AnimatePresence>
  );
};
