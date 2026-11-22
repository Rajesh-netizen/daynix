import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BrandLogo } from '../components/ui/BrandLogo'
import AuthModal from '../components/ui/AuthModal' // <-- NEW IMPORT
import { 
  ArrowRight, BarChart3, Calendar, CheckCircle2, Shield, 
  Sparkles, ListTodo, Library, Target, ChevronDown, Flame, Check, Plus
} from 'lucide-react'

export default function LandingPage() {
  const [, setSearchParams] = useSearchParams() // Hook to update URL for modal

  // Animation Variants
  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  }
  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
  }

  // FAQ State
  const [openFaq, setOpenFaq] = useState(null)
  const faqs = [
    { q: "What is DAYNIX?", a: "DAYNIX is a premium personal consistency tracker designed to help you build habits, visualize streaks, and organize your life through interactive calendars." },
    { q: "Is DAYNIX free to use?", a: "Yes, you can create an account and start tracking your habits entirely for free." },
    { q: "Can I create multiple trackers?", a: "Absolutely. You can create unlimited trackers for different habits like fitness, coding, reading, or avoiding bad habits." },
    { q: "Can I organize trackers into collections?", a: "Yes, our Library feature allows you to group similar trackers into custom collections for better organization." },
    { q: "How is my personal data handled?", a: "Your data is securely stored using Supabase authentication and row-level security. Only you can access your trackers and completion history." }
  ]

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-[#0a0104]">
      
      {/* THE NEW AUTH MODAL */}
      <AuthModal />

      {/* Background Ambient Glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[#ff5c7c]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-[40%] right-0 w-[600px] h-[600px] bg-[#e8264a]/5 rounded-full blur-[100px] pointer-events-none" />

      {/* 1. STICKY NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0104]/80 backdrop-blur-xl border-b border-white/5 transition-all">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo className="w-8 h-8" />
            <span className="font-display text-xl font-bold text-white tracking-wide">DAYNIX</span>
          </div>
          <div className="flex items-center gap-6">
            <button 
              onClick={() => setSearchParams({ auth: 'login' })}
              className="text-sm font-medium text-white/70 hover:text-white transition-colors"
            >
              Log In
            </button>
            <button 
              onClick={() => setSearchParams({ auth: 'register' })}
              className="px-5 py-2.5 bg-[#ff5c7c] hover:bg-[#ff8ca5] text-white text-sm font-medium rounded-xl transition-all shadow-[0_0_20px_rgba(255,92,124,0.3)]"
            >
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Wrapper */}
      <main className="flex-1 relative z-10 pt-32 pb-24 space-y-32">
        
        {/* 2. HERO SECTION */}
        <section className="max-w-6xl mx-auto px-6 flex flex-col items-center text-center">
          <motion.div
            initial="hidden" animate="visible" variants={fadeUp}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mb-8"
          >
            <Sparkles className="w-4 h-4 text-[#ff5c7c]" />
            <span className="text-xs font-medium text-white/80">The ultimate consistency tracker</span>
          </motion.div>

          <motion.h1 
            initial="hidden" animate="visible" variants={fadeUp}
            className="text-5xl md:text-7xl font-display font-bold text-white tracking-tight leading-tight max-w-4xl"
          >
            Build better habits.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff5c7c] to-[#ff8ca5]">
              Track your consistency.
            </span>
          </motion.h1>

          <motion.p 
            initial="hidden" animate="visible" variants={fadeUp}
            className="text-lg md:text-xl text-white/50 max-w-2xl mt-6 mb-10 font-light"
          >
            DAYNIX is a premium habit tracking system that helps you stay disciplined, visualize your streaks, and organize your life.
          </motion.p>

          <motion.div 
            initial="hidden" animate="visible" variants={fadeUp}
            className="flex flex-col sm:flex-row items-center gap-4"
          >
            <button 
              onClick={() => setSearchParams({ auth: 'register' })}
              className="flex items-center gap-2 px-8 py-4 bg-[#ff5c7c] hover:bg-[#ff8ca5] text-white font-semibold rounded-2xl transition-all shadow-[0_0_30px_rgba(255,92,124,0.4)] hover:scale-105"
            >
              Start Tracking for Free <ArrowRight className="w-5 h-5" />
            </button>
            <a 
              href="#features"
              className="flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-medium rounded-2xl transition-all border border-white/10"
            >
              Explore Features
            </a>
          </motion.div>
        </section>

        {/* 3. PRODUCT PREVIEW SECTION (REAL UI MOCKUP) */}
        <section className="max-w-6xl mx-auto px-6">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">Your progress, beautifully organized.</h2>
            <p className="text-white/50 max-w-2xl mx-auto">A clean, distraction-free interface designed to keep you focused on what matters most.</p>
          </motion.div>

          {/* Browser Frame Mockup */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
            className="relative rounded-3xl border border-white/10 bg-[#050001] shadow-[0_20px_80px_-20px_rgba(255,92,124,0.15)] overflow-hidden"
          >
            {/* Mock Browser Header */}
            <div className="h-10 bg-[#120308] border-b border-white/10 flex items-center px-4 gap-2">
              <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
              <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
              <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
              <div className="ml-4 h-4 w-48 bg-white/5 rounded text-[10px] flex items-center px-2 text-white/30 font-mono">daynix.app/dashboard</div>
            </div>

            {/* Mock Dashboard UI */}
            <div className="p-6 md:p-8 relative">
              
              {/* Fake Floating Nav */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white/10 backdrop-blur-md rounded-full p-1 border border-white/10 z-20">
                <div className="px-4 py-2 bg-white text-black rounded-full flex items-center gap-2 text-xs font-bold shadow-lg">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                  Home
                </div>
                <div className="p-2 text-white/50"><ListTodo className="w-4 h-4" /></div>
                <div className="p-2 text-white/50"><Library className="w-4 h-4" /></div>
                <div className="p-2 text-white/50"><Calendar className="w-4 h-4" /></div>
                <div className="p-2 bg-[#ff5c7c] text-white rounded-full"><Plus className="w-4 h-4" /></div>
              </div>

              {/* Top Row: Greeting & Stats */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <div className="text-[10px] text-white/50 uppercase tracking-widest mb-1">Good Afternoon</div>
                  <div className="text-xl font-display font-bold text-white">Welcome back, Raj</div>
                </div>
                <div className="h-8 px-4 bg-black border border-white/10 rounded-full flex items-center gap-2 text-xs font-mono text-white">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#ff5c7c] animate-pulse"></span> 13:10:04
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {[
                  { label: 'Total Trackers', val: '6' },
                  { label: 'Active', val: '4' },
                  { label: 'Completed Today', val: '3', highlight: true },
                  { label: 'All-Time', val: '128' }
                ].map((s, i) => (
                  <div key={i} className={`p-3 rounded-xl border ${s.highlight ? 'bg-[#ff5c7c]/10 border-[#ff5c7c]/30' : 'bg-white/5 border-white/10'}`}>
                    <div className="text-[9px] text-white/50 uppercase tracking-wider mb-1">{s.label}</div>
                    <div className={`text-lg font-display font-bold ${s.highlight ? 'text-[#ff5c7c]' : 'text-white'}`}>{s.val}</div>
                  </div>
                ))}
              </div>

              {/* Main Content Area: Chart & Tracker Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left: Fake Chart */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="text-xs font-medium text-white">Activity Overview</div>
                    <div className="flex gap-1">
                      <div className="px-2 py-0.5 bg-white/10 rounded text-[9px] text-white">7 Days</div>
                      <div className="px-2 py-0.5 text-[9px] text-white/40">30 Days</div>
                    </div>
                  </div>
                  <div className="flex items-end gap-2 h-32 pt-4">
                    {[40, 60, 30, 80, 50, 90, 100].map((h, i) => (
                      <div key={i} className="flex-1 bg-[#ff5c7c]/40 rounded-t-sm" style={{ height: `${h}%` }}></div>
                    ))}
                  </div>
                </div>

                {/* Right: Fake Tracker Card */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col justify-between relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4">
                    <div className="w-8 h-8 rounded-full bg-[#ff5c7c] flex items-center justify-center text-white shadow-[0_0_15px_rgba(255,92,124,0.5)]">
                      <Check className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <div className="text-sm font-display font-semibold text-white mb-1">Daily Coding</div>
                    <div className="text-[10px] text-white/50 mb-4">Build better software</div>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <div>
                      <div className="text-[9px] text-white/40 uppercase mb-0.5">Streak</div>
                      <div className="font-medium text-white flex items-center gap-1"><Flame className="w-3 h-3 text-[#ff5c7c]"/> 12 days</div>
                    </div>
                    <div>
                      <div className="text-[9px] text-white/40 uppercase mb-0.5">This Month</div>
                      <div className="font-medium text-white">18 days</div>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-[9px] text-white/40 mb-1">
                      <span>Progress</span>
                      <span className="text-[#ff5c7c]">60%</span>
                    </div>
                    <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-[#ff5c7c] w-[60%] rounded-full shadow-[0_0_8px_rgba(255,92,124,0.6)]"></div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </motion.div>
        </section>

        {/* 4. HOW IT WORKS SECTION */}
        <section className="max-w-6xl mx-auto px-6">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">Your consistency journey starts here.</h2>
            <p className="text-white/50">Three simple steps to a better routine.</p>
          </motion.div>

          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {[
              { step: "01", title: "Create Your Tracks", desc: "Create personalized trackers for the habits and routines you want to build.", icon: ListTodo },
              { step: "02", title: "Stay Consistent", desc: "Record daily progress, mark your calendar, and maintain your streaks.", icon: CheckCircle2 },
              { step: "03", title: "Understand Your Progress", desc: "Use calendars and analytics to understand your consistency over time.", icon: BarChart3 }
            ].map((item, i) => (
              <motion.div key={i} variants={fadeUp} className="card p-8 bg-white/5 backdrop-blur-md border border-white/10 relative overflow-hidden group hover:border-[#ff5c7c]/30 transition-colors">
                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                  <span className="text-8xl font-display font-bold">{item.step}</span>
                </div>
                <div className="w-12 h-12 bg-[#ff5c7c]/10 rounded-xl flex items-center justify-center mb-6 text-[#ff5c7c]">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-display font-semibold text-white mb-3">{item.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed relative z-10">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* 5. FEATURE CARDS SECTION */}
        <section id="features" className="max-w-6xl mx-auto px-6 scroll-mt-24">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">Everything you need to stay on track.</h2>
          </motion.div>

          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {[
              { title: "Interactive Calendars", desc: "Mark your days with a satisfying cross and watch your streak grow day by day.", icon: CheckCircle2 },
              { title: "Advanced Analytics", desc: "Beautiful real-time charts that show your total progress and daily consistency.", icon: BarChart3 },
              { title: "Custom Collections", desc: "Group your habits into libraries like 'Fitness' or 'Learning' to stay organized.", icon: Library }
            ].map((feature, i) => (
              <motion.div key={i} variants={fadeUp} className="card p-8 bg-white/5 backdrop-blur-md border border-white/10 hover:border-[#ff5c7c]/50 transition-all duration-300 group">
                <div className="w-14 h-14 bg-[#ff5c7c]/10 rounded-2xl flex items-center justify-center mb-6 text-[#ff5c7c] group-hover:scale-110 transition-transform">
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-display font-semibold text-white mb-3">{feature.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* 6. BENEFITS & PRIVACY (Split Layout) */}
        <section className="max-w-6xl mx-auto px-6">
          <motion.div 
            initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center"
          >
            <motion.div variants={fadeUp} className="space-y-6">
              <h2 className="text-3xl md:text-4xl font-display font-bold text-white leading-tight">Why thousands choose DAYNIX.</h2>
              <p className="text-white/50 text-lg">We focus on what actually works: simplicity, consistency, and visual progress.</p>
              
              <div className="space-y-4 pt-4">
                {[
                  "Build consistent daily routines",
                  "Track multiple habits in one place",
                  "Organize similar trackers into collections",
                  "Monitor streaks and progress",
                  "Understand your consistency through analytics"
                ].map((benefit, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-[#ff5c7c]/20 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#ff5c7c]" />
                    </div>
                    <span className="text-white/80 font-medium">{benefit}</span>
                  </div>
                ))}
              </div>
            </motion.div>
            
            <motion.div variants={fadeUp} className="relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#ff5c7c]/20 to-transparent rounded-3xl blur-2xl pointer-events-none" />
              <div className="card p-8 bg-white/5 backdrop-blur-xl border border-white/10 relative z-10">
                <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/10">
                  <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium">Privacy First</h4>
                    <p className="text-xs text-white/50">Your data is yours.</p>
                  </div>
                </div>
                <p className="text-sm text-white/60 leading-relaxed">
                  DAYNIX is built with privacy at its core. We use secure authentication to ensure that your trackers, completion history, and personal progress are strictly accessible only to you. We do not sell your data.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* 7. FAQ SECTION */}
        <section className="max-w-3xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">Frequently Asked Questions</h2>
          </motion.div>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div 
                key={i} 
                initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
                className="card bg-white/5 border border-white/10 overflow-hidden"
              >
                <button 
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between p-5 text-left transition-colors hover:bg-white/[0.02]"
                >
                  <span className="font-medium text-white">{faq.q}</span>
                  <ChevronDown className={`w-5 h-5 text-white/40 transition-transform duration-300 ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                <motion.div 
                  initial={false}
                  animate={{ height: openFaq === i ? 'auto' : 0, opacity: openFaq === i ? 1 : 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-5 pt-0 text-sm text-white/50 leading-relaxed border-t border-white/5">
                    {faq.a}
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 8. FINAL CTA */}
        <section className="max-w-4xl mx-auto px-6 text-center pt-12">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="card p-12 bg-gradient-to-b from-[#ff5c7c]/10 to-transparent border border-[#ff5c7c]/20">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-6">Ready to build better habits?</h2>
            <button 
              onClick={() => setSearchParams({ auth: 'register' })}
              className="inline-flex items-center gap-2 px-8 py-4 bg-[#ff5c7c] hover:bg-[#ff8ca5] text-white font-semibold rounded-2xl transition-all shadow-[0_0_30px_rgba(255,92,124,0.4)] hover:scale-105"
            >
              Create Your Free Account <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        </section>

      </main>

      {/* 9. FOOTER */}
      <footer className="border-t border-white/10 bg-[#050001] pt-16 pb-8 relative z-10">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <BrandLogo className="w-6 h-6" />
              <span className="font-display text-lg font-bold text-white">DAYNIX</span>
            </div>
            <p className="text-sm text-white/40 leading-relaxed">
              The premium personal consistency tracker. Build habits, visualize progress, and organize your life.
            </p>
          </div>

          <div>
            <h4 className="text-white font-medium mb-4">Product</h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><a href="#features" className="hover:text-[#ff5c7c] transition-colors">Features</a></li>
              <li><Link to="/calendar" className="hover:text-[#ff5c7c] transition-colors">Interactive Calendar</Link></li>
              <li><Link to="/tracks" className="hover:text-[#ff5c7c] transition-colors">My Tracks</Link></li>
              <li><Link to="/library" className="hover:text-[#ff5c7c] transition-colors">Library</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-medium mb-4">Account</h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><button onClick={() => setSearchParams({ auth: 'login' })} className="hover:text-[#ff5c7c] transition-colors">Log In</button></li>
              <li><button onClick={() => setSearchParams({ auth: 'register' })} className="hover:text-[#ff5c7c] transition-colors">Get Started</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-medium mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><a href="#" className="hover:text-[#ff5c7c] transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-[#ff5c7c] transition-colors">Terms and Conditions</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-6 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/30">© {new Date().getFullYear()} DAYNIX. All rights reserved.</p>
        </div>
      </footer>

    </div>
  )
}