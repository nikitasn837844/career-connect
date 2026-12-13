import { Link } from 'react-router-dom';
import {
  Trophy,
  Filter,
  BookOpen,
  Handshake,
  ArrowRight,
  Play,
  Star,
  Briefcase,
  UserPlus,
  Search,
  Send,
  SendHorizontal,
  Sparkles,
} from 'lucide-react';

// ── User-Uploaded Assets ──────────────────────────────────────────────────────
import heroLandingImg from '../assets/landing page hero image.png';
import cardStudentImg from '../assets/card-student.png';
import cardCompanyImg from '../assets/card-company.png';
import cardAlumniImg from '../assets/card-alumni.png';
import avatarPriyaImg from '../assets/avatar-priya.png';
import avatarRohitImg from '../assets/avatar-rohit.png';
import avatarSnehaImg from '../assets/avatar-sneha.png';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-800 overflow-x-hidden">

      {/* =====================================================================
          SECTION 1 — HERO
          Responsive, elegant hero with fixed-size hero image container.
          ===================================================================== */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sky-50/70 via-white to-orange-50/30 pt-6 sm:pt-10 lg:pt-14 pb-0">

        {/* Soft Ambient Background Glows */}
        <div className="absolute top-0 -left-20 w-72 sm:w-96 h-72 sm:h-96 rounded-full bg-orange-100/50 blur-3xl pointer-events-none" />
        <div className="absolute top-10 -right-20 w-80 sm:w-[450px] h-80 sm:h-[450px] rounded-full bg-sky-100/60 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">

            {/* ── Left Column: Headline, Value Prop & CTAs ───────────────── */}
            <div className="lg:col-span-6 space-y-4 sm:space-y-5 pb-8 sm:pb-12 lg:pb-16 text-left">

              {/* Pill: Connect • Learn • Grow */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-50 border border-orange-200/90 text-orange-600 text-xs sm:text-sm font-bold tracking-wide shadow-xs">
                <span>Connect</span>
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                <span>Learn</span>
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                <span>Grow</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.12]">
                Career <span className="text-orange-500">Connect</span>
              </h1>

              {/* Sub-heading */}
              <h2 className="text-base sm:text-xl lg:text-2xl font-bold text-slate-800 leading-snug">
                Bridging the Gap Between Talent and Opportunities
              </h2>

              {/* Description */}
              <p className="text-xs sm:text-sm lg:text-base text-slate-600 max-w-lg leading-relaxed">
                A smart platform that connects students with top recruiters, helps companies
                find the right talent, and keeps alumni engaged with their alma mater.
              </p>

              {/* Action Buttons — Responsive on mobile */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-1 w-full sm:w-auto">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full text-white font-bold text-xs sm:text-sm bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-md shadow-orange-500/25 hover:scale-[1.02] active:scale-95 transition-all duration-150"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full text-slate-800 font-bold text-xs sm:text-sm bg-white border border-slate-300 hover:bg-slate-50 hover:border-slate-400 shadow-xs transition-all duration-150"
                >
                  <span>Learn More</span>
                  <Play className="w-3.5 h-3.5 fill-slate-800" />
                </a>
              </div>

            </div>

            {/* ── Right Column: Fixed-size Responsive Hero Image ──────────── */}
            <div className="lg:col-span-6 relative flex justify-center lg:justify-end items-end w-full">

              {/* Handwritten Calligraphy Accent */}
              <div className="absolute top-0 right-2 sm:right-6 lg:right-10 text-blue-900/85 font-serif italic text-xs sm:text-base lg:text-xl font-bold -rotate-6 select-none pointer-events-none z-10 drop-shadow-xs">
                Build a<br />
                <span className="text-sky-700">Better Future</span>
              </div>

              {/* Hero Image Container — Fixed proportions and bounded heights */}
              <div className="relative w-full max-w-[340px] sm:max-w-[460px] lg:max-w-[540px] xl:max-w-[580px] flex items-end justify-center">
                <img
                  src={heroLandingImg}
                  alt="Career Connect — Students, Companies, Alumni Ecosystem"
                  className="w-full h-auto max-h-[280px] sm:max-h-[380px] lg:max-h-[460px] xl:max-h-[500px] object-contain object-bottom drop-shadow-2xl"
                  loading="eager"
                />
              </div>

            </div>

          </div>
        </div>

        {/* Seamless Soft Wave Divider */}
        <div className="w-full overflow-hidden leading-[0] mt-[-2px]">
          <svg viewBox="0 0 1440 48" className="w-full h-8 sm:h-12 fill-white" preserveAspectRatio="none">
            <path d="M0,48 C360,0 1080,0 1440,48 L1440,48 L0,48 Z" />
          </svg>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2 — CHOOSE YOUR ROLE TO CONTINUE
          Single Heading + Exact Fixed-Sized Responsive Role Cards.
          ===================================================================== */}
      <section id="portals" className="py-8 sm:py-12 lg:py-14 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* ── Single Section Header (No Duplication) ──────────────────── */}
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Choose Your <span className="text-orange-500">Role</span> to Continue
            </h2>
            <p className="text-slate-600 text-xs sm:text-base max-w-xl mx-auto mt-2 leading-relaxed">
              Select your specialized role below to enter your dedicated portal or sign in.
            </p>
          </div>

          {/* ── 3 Exact Fixed-Size Cards Grid ───────────────────────────── */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto items-stretch">

            {/* 1. Student Card */}
            <Link
              to="/student/dashboard"
              title="Enter Student Portal"
              className="group block w-full max-w-[280px] sm:max-w-[320px] md:max-w-none mx-auto rounded-3xl overflow-hidden border-2 border-slate-200/90 hover:border-blue-500 bg-white shadow-md hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-2 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-500/20"
            >
              <div className="relative w-full aspect-[682/768] overflow-hidden bg-slate-50 flex items-center justify-center">
                <img
                  src={cardStudentImg}
                  alt="Login as Student"
                  className="w-full h-full object-cover transform group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
            </Link>

            {/* 2. Company Card — Fixed exact aspect ratio & orange accent */}
            <Link
              to="/company/dashboard"
              title="Enter Company Portal"
              className="group block w-full max-w-[280px] sm:max-w-[320px] md:max-w-none mx-auto rounded-3xl overflow-hidden border-2 border-orange-400 hover:border-orange-500 bg-white shadow-md hover:shadow-xl hover:shadow-orange-500/15 hover:-translate-y-2 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-orange-500/20"
            >
              <div className="relative w-full aspect-[682/768] overflow-hidden bg-slate-50 flex items-center justify-center">
                <img
                  src={cardCompanyImg}
                  alt="Login as Company"
                  className="w-full h-full object-cover transform group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
            </Link>

            {/* 3. Alumni Card */}
            <Link
              to="/alumni/dashboard"
              title="Enter Alumni Portal"
              className="group block w-full max-w-[280px] sm:max-w-[320px] md:max-w-none mx-auto rounded-3xl overflow-hidden border-2 border-slate-200/90 hover:border-sky-500 bg-white shadow-md hover:shadow-xl hover:shadow-sky-500/10 hover:-translate-y-2 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-blue-900/20"
            >
              <div className="relative w-full aspect-[682/768] overflow-hidden bg-slate-50 flex items-center justify-center">
                <img
                  src={cardAlumniImg}
                  alt="Login as Alumni"
                  className="w-full h-full object-cover transform group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
            </Link>

          </div>

        </div>
      </section>

      {/* =====================================================================
          SECTION 3 — ABOUT CAREER CONNECT & KEY FEATURES
          ===================================================================== */}
      <section id="about" className="py-12 sm:py-16 bg-slate-50/70 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

            {/* Left: About Text */}
            <div className="lg:col-span-5 space-y-4 text-left">
              <span className="inline-block text-xs font-bold text-orange-600 uppercase tracking-wider">
                ✦ About Career Connect
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight">
                More Than a Platform — <br />
                <span className="text-slate-800">A Career Ecosystem</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Career Connect is designed to empower students with verified opportunities,
                enable companies to discover pre-assessed talent, and bring alumni back to
                guide the next generation.
              </p>
              <div className="pt-2">
                <a
                  href="#features"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 shadow-xs transition"
                >
                  <span>Explore More</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Right: 4 Key Features in 2x2 Grid */}
            <div id="features" className="lg:col-span-7">
              <div className="mb-4">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600 uppercase tracking-wider">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  Key Features
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">

                {/* 1. Student Ranking */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-start gap-3.5 card-hover">
                  <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center flex-shrink-0">
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">Student Ranking</h4>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Discover top performers via weighted skill assessment tests (60-20-20 rule).
                    </p>
                  </div>
                </div>

                {/* 2. Smart Filters */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-start gap-3.5 card-hover">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center flex-shrink-0">
                    <Filter className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">Smart Filters</h4>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Find relevant candidates or courses with targeted skill-matching criteria.
                    </p>
                  </div>
                </div>

                {/* 3. Curated Courses */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-start gap-3.5 card-hover">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">Curated Courses</h4>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Get personalized company-provided courses mapped to real job openings.
                    </p>
                  </div>
                </div>

                {/* 4. Alumni Network */}
                <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-start gap-3.5 card-hover">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center flex-shrink-0">
                    <Handshake className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">Alumni Network</h4>
                    <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-relaxed">
                      Connect with alumni for career guidance, interview prep &amp; internal referrals.
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4 — METRICS / STATS STRIP
          ===================================================================== */}
      <section className="py-6 sm:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-r from-sky-50 via-blue-50/70 to-sky-50 border border-sky-200/80 p-5 sm:p-7 shadow-xs">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">

              {/* 10K+ Students */}
              <div className="flex items-center justify-center gap-3 p-2">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                  <UserPlus className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">10K+</div>
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-500">Students</div>
                </div>
              </div>

              {/* 500+ Companies */}
              <div className="flex items-center justify-center gap-3 p-2">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-sky-600 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                  <Briefcase className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">500+</div>
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-500">Companies</div>
                </div>
              </div>

              {/* 5K+ Alumni */}
              <div className="flex items-center justify-center gap-3 p-2">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-amber-500 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                  <Star className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">5K+</div>
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-500">Alumni</div>
                </div>
              </div>

              {/* 1000+ Opportunities */}
              <div className="flex items-center justify-center gap-3 p-2">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-blue-900 text-white flex items-center justify-center flex-shrink-0 shadow-xs">
                  <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">1000+</div>
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-500">Opportunities</div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 5 — HOW IT WORKS (4-Step Pipeline with Dark Blue & Orange Rings)
          ===================================================================== */}
      <section id="how-it-works" className="relative py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-white via-slate-50/60 to-white overflow-hidden">
        
        {/* ── Multi-Layered Dark Blue & Orange Concentric Rings ───────────── */}
        
        {/* 1. Outermost Deep Navy Subtle Ring */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] sm:w-[600px] md:w-[820px] lg:w-[1040px] h-[380px] sm:h-[600px] md:h-[820px] lg:h-[1040px] rounded-full border border-blue-900/15 pointer-events-none" 
          aria-hidden="true"
        />

        {/* 2. Primary Vibrant Blue Ring with Soft Glow */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[480px] md:w-[660px] lg:w-[840px] h-[300px] sm:h-[480px] md:h-[660px] lg:h-[840px] rounded-full border-2 border-blue-600/30 pointer-events-none" 
          aria-hidden="true"
        />

        {/* 3. Middle Dashed Orange Orbit Ring */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] sm:w-[360px] md:w-[500px] lg:w-[640px] h-[220px] sm:h-[360px] md:h-[500px] lg:h-[640px] rounded-full border-2 border-dashed border-orange-400/45 pointer-events-none" 
          aria-hidden="true"
        />

        {/* 4. Inner Dual-Tone Gradient Ring (Dark Blue to Orange) */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[160px] sm:w-[260px] md:w-[360px] lg:w-[460px] h-[160px] sm:h-[260px] md:h-[360px] lg:h-[460px] rounded-full p-[2px] bg-gradient-to-tr from-blue-900 via-indigo-600 to-orange-500 opacity-40 pointer-events-none"
          aria-hidden="true"
        >
          <div className="w-full h-full rounded-full bg-white/80" />
        </div>

        {/* 5. Ambient Glowing Halos: Deep Blue (Left) + Radiant Orange (Right) */}
        <div 
          className="absolute top-1/2 left-[30%] -translate-x-1/2 -translate-y-1/2 w-64 sm:w-96 h-64 sm:h-96 rounded-full bg-blue-700/10 blur-3xl pointer-events-none" 
          aria-hidden="true"
        />
        <div 
          className="absolute top-1/2 left-[70%] -translate-x-1/2 -translate-y-1/2 w-64 sm:w-96 h-64 sm:h-96 rounded-full bg-orange-500/15 blur-3xl pointer-events-none" 
          aria-hidden="true"
        />

        {/* 6. Orbital Satellite Nodes (Navy Blue, Sky Blue & Orange) */}
        <div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[480px] md:w-[660px] lg:w-[840px] h-[300px] sm:h-[480px] md:h-[660px] lg:h-[840px] rounded-full pointer-events-none"
          aria-hidden="true"
        >
          {/* Top Orange Node */}
          <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-orange-500 shadow-md shadow-orange-500/50" />
          {/* Left Deep Navy Node */}
          <span className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-3 h-3 rounded-full bg-blue-900 shadow-md shadow-blue-900/40" />
          {/* Right Sky Blue Node */}
          <span className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-3 h-3 rounded-full bg-sky-500 shadow-md shadow-sky-500/50" />
          {/* Bottom Amber Node */}
          <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-amber-400 shadow-xs" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

          {/* Section Header */}
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider">
              <span className="text-orange-500">✦</span>
              How It Works
              <span className="text-orange-500">✦</span>
            </span>
          </div>

          {/* 4 Pipeline Steps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-stretch">

            {/* Step 1 */}
            <div className="rounded-2xl p-5 bg-white/95 backdrop-blur-xs bg-gradient-to-b from-orange-50/50 to-white border border-orange-100 shadow-xs flex flex-col items-center text-center card-hover">
              <div className="w-7 h-7 rounded-full bg-orange-500 text-white font-extrabold text-xs flex items-center justify-center mb-3 shadow-xs">
                1
              </div>
              <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center mb-2">
                <UserPlus className="w-5 h-5" />
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 mb-1">Sign Up</h4>
              <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                Create your account in just a few clicks as Student, Company, or Alumni.
              </p>
            </div>

            {/* Step 2 */}
            <div className="rounded-2xl p-5 bg-white/95 backdrop-blur-xs bg-gradient-to-b from-sky-50/50 to-white border border-sky-100 shadow-xs flex flex-col items-center text-center card-hover">
              <div className="w-7 h-7 rounded-full bg-sky-600 text-white font-extrabold text-xs flex items-center justify-center mb-3 shadow-xs">
                2
              </div>
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center mb-2">
                <Search className="w-5 h-5" />
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 mb-1">Explore</h4>
              <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                Find jobs, courses, assessments or talent according to your exact needs.
              </p>
            </div>

            {/* Step 3 */}
            <div className="rounded-2xl p-5 bg-white/95 backdrop-blur-xs bg-gradient-to-b from-blue-50/50 to-white border border-blue-100 shadow-xs flex flex-col items-center text-center card-hover">
              <div className="w-7 h-7 rounded-full bg-blue-600 text-white font-extrabold text-xs flex items-center justify-center mb-3 shadow-xs">
                3
              </div>
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-2">
                <Send className="w-5 h-5" />
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 mb-1">Connect</h4>
              <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                Build connections with mentors and recruiters to unlock career opportunities.
              </p>
            </div>

            {/* Step 4 */}
            <div className="rounded-2xl p-5 bg-white/95 backdrop-blur-xs bg-gradient-to-b from-emerald-50/50 to-white border border-emerald-100 shadow-xs flex flex-col items-center text-center card-hover">
              <div className="w-7 h-7 rounded-full bg-emerald-600 text-white font-extrabold text-xs flex items-center justify-center mb-3 shadow-xs">
                4
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-2">
                <Handshake className="w-5 h-5" />
              </div>
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 mb-1">Grow</h4>
              <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                Achieve your career milestones and campus placement goals together.
              </p>
            </div>

          </div>

          {/* Slogan Accent: Your Career Our Priority */}
          <div className="mt-6 sm:mt-8 text-center sm:text-right pr-0 sm:pr-4">
            <span className="font-serif italic text-base sm:text-lg lg:text-xl font-bold text-blue-900 select-none">
              Your Career <span className="text-orange-500 underline decoration-orange-400 decoration-wavy">Our Priority</span>
            </span>
          </div>

        </div>
      </section>

      {/* =====================================================================
          SECTION 6 — WHAT OUR COMMUNITY SAYS (Testimonials)
          ===================================================================== */}
      <section id="testimonials" className="py-12 sm:py-16 bg-slate-50/70 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wider">
              <span className="text-orange-500">✦</span>
              What Our Community Says
              <span className="text-orange-500">✦</span>
            </span>
          </div>

          {/* Testimonial Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">

            {/* 1. Priya Sharma */}
            <div className="rounded-2xl p-5 sm:p-6 bg-white border border-sky-100 shadow-xs flex flex-col justify-between card-hover">
              <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed mb-6">
                &ldquo;Career Connect helped me get placed with my dream company. The verified
                assessment leaderboard made all the difference. Highly recommended!&rdquo;
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <img
                    src={avatarPriyaImg}
                    alt="Priya Sharma"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-orange-200"
                  />
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">Priya Sharma</h5>
                    <p className="text-[11px] text-slate-400">B.Tech Student</p>
                  </div>
                </div>
                <div className="flex text-orange-400 text-xs sm:text-sm">{'★'.repeat(5)}</div>
              </div>
            </div>

            {/* 2. Rohit Verma */}
            <div className="rounded-2xl p-5 sm:p-6 bg-white border border-sky-100 shadow-xs flex flex-col justify-between card-hover">
              <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed mb-6">
                &ldquo;An amazing platform to find talented candidates. Filtering students by verified
                skills saved our technical recruiting team weeks of work!&rdquo;
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <img
                    src={avatarRohitImg}
                    alt="Rohit Verma"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-sky-200"
                  />
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">Rohit Verma</h5>
                    <p className="text-[11px] text-slate-400">HR Manager</p>
                  </div>
                </div>
                <div className="flex text-orange-400 text-xs sm:text-sm">{'★'.repeat(5)}</div>
              </div>
            </div>

            {/* 3. Sneha Mehta */}
            <div className="rounded-2xl p-5 sm:p-6 bg-white border border-sky-100 shadow-xs flex flex-col justify-between card-hover">
              <p className="text-xs sm:text-sm text-slate-600 italic leading-relaxed mb-6">
                &ldquo;Being an alumnus, I love how I can mentor and give back to my college
                juniors! Sharing referrals directly has been deeply rewarding.&rdquo;
              </p>
              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <div className="flex items-center gap-3">
                  <img
                    src={avatarSnehaImg}
                    alt="Sneha Mehta"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border border-amber-200"
                  />
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">Sneha Mehta</h5>
                    <p className="text-[11px] text-slate-400">College Alumni</p>
                  </div>
                </div>
                <div className="flex text-orange-400 text-xs sm:text-sm">{'★'.repeat(5)}</div>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* =====================================================================
          SECTION 7 — ROYAL BLUE CTA BANNER (From Reference Mockup)
          "Let's Build a Stronger Career Together!"
          ===================================================================== */}
      <section className="py-8 sm:py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-900 via-blue-800 to-indigo-900 text-white p-6 sm:p-10 shadow-xl border border-blue-700/50">

            {/* Ambient Lighting Orbs */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-10 w-60 h-60 bg-orange-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">

              {/* Left Side: Paper Airplane Icon + Headline */}
              <div className="flex items-center gap-4 text-center sm:text-left">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-amber-300 shadow-md flex-shrink-0">
                  <SendHorizontal className="w-6 h-6 sm:w-7 sm:h-7 -rotate-12" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                    Let&apos;s Build a Stronger <span className="text-amber-400">Career Together!</span>
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-100/90 mt-1">
                    Join Career Connect today and be a part of a growing professional campus community.
                  </p>
                </div>
              </div>

              {/* Right Side: CTA Button */}
              <div className="flex-shrink-0 w-full sm:w-auto">
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3.5 rounded-full text-white font-bold text-sm bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 hover:from-orange-600 hover:to-amber-600 shadow-lg shadow-orange-500/30 hover:scale-105 active:scale-95 transition-all duration-150"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
