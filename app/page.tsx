import Link from 'next/link';
import Image from 'next/image';
import { 
  Shield, 
  Search, 
  FileSearch, 
  Activity, 
  ArrowRight, 
  BookOpen, 
  Trophy, 
  Users, 
  Terminal,
  Lock,
  Radio,
  Cpu,
  Network,
  Zap,
  Target,
  CheckCircle2
} from 'lucide-react';

const LAB_TYPES = [
  {
    icon: FileSearch,
    title: 'EVTX Log Analysis',
    description: 'Analyze Windows Event Logs to detect malicious activity, persistence mechanisms, and lateral movement.',
    labs: 12,
    color: 'from-blue-500 to-blue-600',
    image: '/lab-evtx.jpg',
  },
  {
    icon: Cpu,
    title: 'Memory Forensics',
    description: 'Investigate memory dumps to uncover hidden processes, injected code, and malware artifacts.',
    labs: 8,
    color: 'from-violet-500 to-violet-600',
    image: '/lab-memory.jpg',
  },
  {
    icon: Network,
    title: 'Network PCAP Analysis',
    description: 'Inspect network traffic captures to identify C2 communications, data exfiltration, and intrusion patterns.',
    labs: 10,
    color: 'from-emerald-500 to-emerald-600',
    image: '/lab-pcap.jpg',
  },
  {
    icon: Terminal,
    title: 'SIEM Threat Hunting',
    description: 'Build and execute Splunk queries to hunt for advanced persistent threats across enterprise environments.',
    labs: 6,
    color: 'from-amber-500 to-amber-600',
    image: '/lab-splunk.jpg',
  },
];

const LEARNING_PATHS = [
  {
    title: 'Blue Team Fundamentals',
    description: 'Build a solid foundation in defensive security concepts, Windows internals, and log analysis basics.',
    labs: 8,
    hours: 24,
    level: 'Beginner',
    image: '/path-blue-team.jpg',
    icon: Shield,
    color: 'blue',
  },
  {
    title: 'Windows Forensics',
    description: 'Master artifact analysis across Windows systems - registry, event logs, prefetch, and file system forensics.',
    labs: 10,
    hours: 36,
    level: 'Intermediate',
    image: '/path-forensics.jpg',
    icon: Search,
    color: 'violet',
  },
  {
    title: 'Threat Hunting',
    description: 'Learn proactive threat detection techniques, IOC creation, behavioral analysis, and hypothesis-driven hunting.',
    labs: 12,
    hours: 42,
    level: 'Advanced',
    image: '/path-hunting.jpg',
    icon: Target,
    color: 'emerald',
  },
  {
    title: 'Incident Response',
    description: 'Develop comprehensive IR skills from detection through containment, eradication, and recovery.',
    labs: 10,
    hours: 40,
    level: 'Expert',
    image: '/path-ir.jpg',
    icon: Zap,
    color: 'amber',
  },
];

const FEATURES = [
  {
    icon: Lock,
    title: 'Real-World Scenarios',
    description: 'Every lab is built on actual attack techniques mapped to MITRE ATT&CK framework.',
  },
  {
    icon: Activity,
    title: 'EVTX Attack Samples',
    description: 'Labs powered by the renowned EVTX-ATTACK-SAMPLES repository for authentic forensic data.',
  },
  {
    icon: Trophy,
    title: 'Skill-Based Progression',
    description: 'Progress through Beginner to Expert tiers with points, ranks, and verified achievements.',
  },
  {
    icon: Users,
    title: 'Community Write-ups',
    description: 'Learn from official and community-submitted write-ups after completing each challenge.',
  },
];

const STATS = [
  { value: '50+', label: 'Blue Team Labs' },
  { value: '4', label: 'Learning Paths' },
  { value: '150+', label: 'Challenges' },
  { value: '10K+', label: 'Defenders' },
];

export default function Home() {
  return (
    <div className="min-h-screen">

      {/* ── Hero Section ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <Image
            src="/hero-bg.jpg"
            alt=""
            fill
            className="object-cover opacity-30"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-cyber-darker/50 via-cyber-darker/80 to-cyber-darker" />
        </div>

        {/* Animated grid overlay */}
        <div className="absolute inset-0 cyber-grid opacity-50" />

        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-cyber-blue rounded-full animate-float opacity-40"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 4}s`,
                animationDuration: `${4 + Math.random() * 4}s`,
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center pt-20">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyber-blue/10 border border-cyber-blue/20 mb-8 animate-slide-up">
            <Shield className="w-4 h-4 text-cyber-blue" />
            <span className="text-sm font-medium text-cyber-blue">Blue Team Training Platform</span>
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <span className="text-white">Defend Against</span>
            <br />
            <span className="gradient-text">Real-World Threats</span>
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-slide-up" style={{ animationDelay: '0.2s' }}>
            Master defensive cybersecurity through hands-on labs in digital forensics, 
            threat hunting, and incident response. No theory — just real detections.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <Link href="/labs" className="btn-primary inline-flex items-center justify-center gap-2 px-8 py-4 text-base">
              Start Training
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/learning-paths" className="btn-outline inline-flex items-center justify-center gap-2 px-8 py-4 text-base">
              Explore Paths
              <BookOpen className="w-5 h-5" />
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto animate-slide-up" style={{ animationDelay: '0.4s' }}>
            {STATS.map((stat, i) => (
              <div key={i} className="glass-panel rounded-xl p-4">
                <p className="text-2xl md:text-3xl font-bold gradient-text-blue">{stat.value}</p>
                <p className="text-xs text-slate-400 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 animate-bounce">
          <span className="text-xs text-slate-500">Scroll to explore</span>
          <div className="w-5 h-8 border-2 border-slate-600 rounded-full flex justify-center pt-1.5">
            <div className="w-1 h-2 bg-cyber-blue rounded-full" />
          </div>
        </div>
      </section>

      {/* ── Lab Types Section ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-cyber-dark/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-cyber-blue text-sm font-semibold uppercase tracking-wider">Training Labs</span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mt-3 mb-4">
              Hands-On Blue Team Labs
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Practice with real forensic data and security tools. Each lab is crafted around 
              actual attack techniques to build your defensive skills.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {LAB_TYPES.map((type, i) => {
              const Icon = type.icon;
              return (
                <div
                  key={i}
                  className="group relative overflow-hidden rounded-2xl border border-cyber-border bg-cyber-panel hover:border-cyber-blue/30 transition-all duration-500"
                >
                  <div className="absolute inset-0">
                    <Image
                      src={type.image}
                      alt={type.title}
                      fill
                      className="object-cover opacity-20 group-hover:opacity-30 group-hover:scale-105 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-cyber-panel via-cyber-panel/95 to-cyber-panel/80" />
                  </div>
                  
                  <div className="relative p-8">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${type.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyber-blue transition-colors">
                      {type.title}
                    </h3>
                    <p className="text-slate-400 text-sm leading-relaxed mb-4">
                      {type.description}
                    </p>
                    
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-cyber-blue font-medium">{type.labs} Labs</span>
                      <Link 
                        href="/labs" 
                        className="flex items-center gap-1 text-slate-400 hover:text-cyber-blue transition-colors group/link"
                      >
                        Explore
                        <ArrowRight className="w-3.5 h-3.5 group-hover/link:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Learning Paths Section ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-cyber-cyan text-sm font-semibold uppercase tracking-wider">Structured Learning</span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mt-3 mb-4">
              Learning Paths
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Follow curated learning paths that take you from fundamentals to mastery 
              in specialized Blue Team disciplines.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {LEARNING_PATHS.map((path, i) => {
              const Icon = path.icon;
              const levelColors: Record<string, string> = {
                'Beginner': 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
                'Intermediate': 'text-blue-400 bg-blue-400/10 border-blue-400/20',
                'Advanced': 'text-amber-400 bg-amber-400/10 border-amber-400/20',
                'Expert': 'text-red-400 bg-red-400/10 border-red-400/20',
              };
              
              return (
                <Link 
                  href="/learning-paths" 
                  key={i}
                  className="group relative overflow-hidden rounded-2xl border border-cyber-border bg-cyber-panel hover:border-cyber-blue/30 transition-all duration-500"
                >
                  <div className="absolute inset-0">
                    <Image
                      src={path.image}
                      alt={path.title}
                      fill
                      className="object-cover opacity-30 group-hover:opacity-40 group-hover:scale-105 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-cyber-panel via-cyber-panel/90 to-cyber-panel/70" />
                  </div>
                  
                  <div className="relative p-8">
                    <div className="flex items-start justify-between mb-5">
                      <div className={`w-12 h-12 rounded-xl bg-${path.color}-500/20 flex items-center justify-center`}>
                        <Icon className={`w-6 h-6 text-${path.color}-400`} />
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${levelColors[path.level]}`}>
                        {path.level}
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-cyber-blue transition-colors">
                      {path.title}
                    </h3>
                    <p className="text-slate-400 text-sm leading-relaxed mb-5">
                      {path.description}
                    </p>
                    
                    <div className="flex items-center gap-4 text-sm text-slate-500">
                      <span className="flex items-center gap-1">
                        <BookOpen className="w-4 h-4" />
                        {path.labs} Labs
                      </span>
                      <span className="flex items-center gap-1">
                        <Radio className="w-4 h-4" />
                        {path.hours}h
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Features Section ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-cyber-dark/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-cyber-blue text-sm font-semibold uppercase tracking-wider">Why BlueGuard</span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mt-3 mb-4">
              Built for Defenders
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Every aspect of our platform is designed to help you build practical 
              defensive cybersecurity skills.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={i}
                  className="p-6 rounded-2xl border border-cyber-border bg-cyber-panel/50 hover:border-cyber-blue/20 hover:bg-cyber-panel transition-all group"
                >
                  <div className="w-10 h-10 rounded-lg bg-cyber-blue/10 flex items-center justify-center mb-4 group-hover:bg-cyber-blue/20 transition-colors">
                    <Icon className="w-5 h-5 text-cyber-blue" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── How It Works ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-cyber-cyan text-sm font-semibold uppercase tracking-wider">Getting Started</span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mt-3 mb-4">
              How It Works
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Choose a Lab',
                description: 'Browse our collection of Blue Team labs across forensic analysis, threat hunting, and incident response categories.',
              },
              {
                step: '02',
                title: 'Analyze the Evidence',
                description: 'Download forensic artifacts, logs, or memory dumps. Use your tools and skills to investigate the incident.',
              },
              {
                step: '03',
                title: 'Submit Your Findings',
                description: 'Answer challenge questions to demonstrate your understanding. Earn points and climb the leaderboard.',
              },
            ].map((item, i) => (
              <div key={i} className="relative text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyber-blue to-cyber-blue/50 flex items-center justify-center mx-auto mb-6">
                  <span className="text-2xl font-bold text-white">{item.step}</span>
                </div>
                <h3 className="text-lg font-semibold text-white mb-3">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.description}</p>
                
                {i < 2 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-full">
                    <div className="h-px bg-gradient-to-r from-cyber-blue/50 to-transparent" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ── */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyber-blue/10 via-cyber-blue/5 to-cyber-cyan/10" />
        <div className="absolute inset-0 cyber-grid opacity-30" />
        
        <div className="relative max-w-3xl mx-auto text-center">
          <Shield className="w-12 h-12 text-cyber-blue mx-auto mb-6" />
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
            Ready to <span className="gradient-text">Defend</span>?
          </h2>
          <p className="text-lg text-slate-400 mb-10">
            Join thousands of cybersecurity professionals honing their Blue Team skills. 
            Start with beginner-friendly labs and work your way up to expert-level challenges.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup" className="btn-primary inline-flex items-center justify-center gap-2 px-8 py-4 text-base">
              Create Free Account
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link href="/labs" className="btn-outline inline-flex items-center justify-center gap-2 px-8 py-4 text-base">
              Browse Labs
            </Link>
          </div>
          
          <div className="flex flex-wrap justify-center gap-6 mt-10 text-sm text-slate-500">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyber-cyan" />
              Free to start
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyber-cyan" />
              No credit card
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyber-cyan" />
              Community-driven
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
