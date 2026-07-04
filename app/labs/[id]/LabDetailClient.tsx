'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import {
  getLabById, getUserProfile, submitFlag,
  addSolvedLab, updateUserPoints, incrementLabSolveCount, Lab,
  getWriteUpsByLab, WriteUp,
} from '@/lib/firestore';
import Image from 'next/image';
import {
  Award, Users, AlertCircle, CheckCircle, Download,
  Lightbulb, Loader2, ArrowLeft, Lock, Terminal, Flag,
  FileText, ChevronDown, ChevronRight, BookOpen, Clock,
  Shield
} from 'lucide-react';

const DIFFICULTY_CONFIG: Record<string, { text: string; className: string }> = {
  beginner: { text: 'Beginner', className: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' },
  intermediate: { text: 'Intermediate', className: 'text-blue-400 bg-blue-400/10 border-blue-400/20' },
  advanced: { text: 'Advanced', className: 'text-amber-400 bg-amber-400/10 border-amber-400/20' },
  expert: { text: 'Expert', className: 'text-red-400 bg-red-400/10 border-red-400/20' },
};

const LAB_TYPE_IMAGES: Record<string, string> = {
  'evtx-analysis': '/lab-evtx.jpg',
  'memory-forensics': '/lab-memory.jpg',
  'network-pcap': '/lab-pcap.jpg',
  'splunk-hunt': '/lab-splunk.jpg',
};

const LAB_TYPE_LABELS: Record<string, string> = {
  'evtx-analysis': 'EVTX Log Analysis',
  'memory-forensics': 'Memory Forensics',
  'network-pcap': 'Network PCAP Analysis',
  'splunk-hunt': 'SIEM Threat Hunting',
  'malware-analysis': 'Malware Analysis',
  'disk-forensics': 'Disk Forensics',
};

interface LabDetailClientProps {
  labId: string;
}

export default function LabDetailClient({ labId }: LabDetailClientProps) {
  const router = useRouter();
  const [lab, setLab] = useState<Lab | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [flagInput, setFlagInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSolved, setIsSolved] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [writeUps, setWriteUps] = useState<WriteUp[]>([]);
  const [activeTab, setActiveTab] = useState<'challenge' | 'writeups'>('challenge');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const labData = await getLabById(labId);
        if (!labData) { router.push('/labs'); return; }
        setLab(labData);
        
        const writeUpsData = await getWriteUpsByLab(labId);
        setWriteUps(writeUpsData);
        
        const unsub = onAuthStateChanged(auth, async (currentUser) => {
          if (!currentUser) { router.push('/auth/signin'); return; }
          setUser(currentUser);
          const profile = await getUserProfile(currentUser.uid);
          if (profile) {
            setIsSolved(profile.solvedLabs.includes(labId));
          }
        });
        return () => unsub();
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [labId, router]);

  const handleSubmitFlag = async () => {
    if (!flagInput.trim() || !user || !lab) return;
    setSubmitting(true);
    try {
      const correct = await submitFlag(user.uid, labId, flagInput, lab.flag);
      if (correct) {
        const profile = await getUserProfile(user.uid);
        await addSolvedLab(user.uid, labId);
        await updateUserPoints(user.uid, (profile?.points || 0) + lab.points);
        await incrementLabSolveCount(labId);
        setIsSolved(true);
        setMessage({ type: 'success', text: `Correct! You earned ${lab.points} points` });
      } else {
        setMessage({ type: 'error', text: 'Incorrect flag. Try again.' });
      }
    } catch {
      setMessage({ type: 'error', text: 'An error occurred. Please try again.' });
    } finally {
      setSubmitting(false);
      setFlagInput('');
      setTimeout(() => setMessage(null), 5000);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-cyber-darker">
      <Loader2 className="animate-spin h-10 w-10 text-cyber-blue" />
    </div>
  );

  if (!lab) return null;

  const isLocked = lab.isLocked;
  const difficulty = DIFFICULTY_CONFIG[lab.difficulty] || DIFFICULTY_CONFIG.beginner;
  const typeImage = LAB_TYPE_IMAGES[lab.labType] || '/lab-evtx.jpg';
  const typeLabel = LAB_TYPE_LABELS[lab.labType] || lab.labType;
  const setupSteps = lab.setupInstructions
    ? lab.setupInstructions.split('\n').filter((l: string) => l.trim())
    : [];

  return (
    <div className="min-h-screen py-12 pt-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Back Button */}
        <button
          onClick={() => router.push('/labs')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Labs
        </button>

        {/* Hero Image */}
        <div className="relative h-64 md:h-80 rounded-2xl overflow-hidden mb-8">
          <Image src={typeImage} alt={lab.title} fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-cyber-darker via-cyber-darker/60 to-transparent" />
          
          <div className="absolute bottom-6 left-6 right-6">
            <div className="flex flex-wrap gap-2 mb-3">
              <span className={`text-xs px-3 py-1 rounded-full border font-medium ${difficulty.className}`}>
                {difficulty.text}
              </span>
              <span className="text-xs px-3 py-1 rounded-full bg-cyber-blue/20 border border-cyber-blue/30 text-cyber-blue font-medium">
                {typeLabel}
              </span>
              <span className="text-xs px-3 py-1 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/20 text-cyber-cyan font-medium">
                {lab.category}
              </span>
            </div>
            <h1 className="text-2xl md:text-4xl font-bold text-white">{lab.title}</h1>
          </div>

          {isSolved && (
            <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 px-3 py-1.5 rounded-lg text-sm">
              <CheckCircle className="w-4 h-4" />
              Solved
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-cyber-panel rounded-xl mb-8 border border-cyber-border">
          <button
            onClick={() => setActiveTab('challenge')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'challenge'
                ? 'bg-cyber-blue/20 text-cyber-blue'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Shield className="w-4 h-4" />
            Challenge
          </button>
          <button
            onClick={() => setActiveTab('writeups')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'writeups'
                ? 'bg-cyber-blue/20 text-cyber-blue'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Write-ups
            {writeUps.length > 0 && (
              <span className="text-xs bg-cyber-blue/20 px-1.5 py-0.5 rounded-full">{writeUps.length}</span>
            )}
          </button>
        </div>

        {activeTab === 'challenge' ? (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">

              {/* Locked Banner */}
              {isLocked && (
                <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-start gap-3">
                  <Lock className="w-5 h-5 text-amber-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-amber-400 font-medium text-sm">This lab is locked</p>
                    <p className="text-amber-400/60 text-xs mt-0.5">
                      Complete the previous lab in this path to unlock.
                    </p>
                  </div>
                </div>
              )}

              {/* Description */}
              <div className="glass-panel rounded-xl p-6">
                <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-cyber-blue" />
                  Scenario
                </h2>
                <p className="text-slate-300 leading-relaxed whitespace-pre-line">
                  {lab.description}
                </p>
              </div>

              {/* Download */}
              {!isLocked && lab.fileUrl && (
                <div className="glass-panel rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Download className="w-5 h-5 text-cyber-blue" />
                    Lab Files
                  </h2>
                  <p className="text-slate-400 text-sm mb-4">
                    Download the forensic artifacts and analyze them with your tools.
                  </p>
                  <a
                    href={lab.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 btn-primary px-6 py-3 rounded-xl text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Download {lab.fileType?.toUpperCase() || 'Files'}
                  </a>
                </div>
              )}

              {/* Setup Instructions */}
              {!isLocked && setupSteps.length > 0 && (
                <div className="glass-panel rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-cyber-blue" />
                    Setup Instructions
                  </h2>
                  <ol className="space-y-3">
                    {setupSteps.map((step: string, i: number) => {
                      const clean = step.replace(/^\d+\.\s*/, '').replace(/^[-*]\s*/, '');
                      const isCmd = /^(docker|sudo|cd|git|curl|wget|chmod|bash|sh|python|pip|npm|yarn)\b/i.test(clean);
                      return (
                        <li key={i} className="flex items-start gap-3">
                          <span className="flex-shrink-0 w-6 h-6 rounded-full bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue text-xs flex items-center justify-center mt-0.5 font-mono font-bold">
                            {i + 1}
                          </span>
                          {isCmd ? (
                            <code className="flex-1 text-xs bg-cyber-darker border border-cyber-border rounded-lg px-4 py-2.5 text-cyber-blue font-mono leading-relaxed">
                              {clean}
                            </code>
                          ) : (
                            <span className="flex-1 text-sm text-slate-300 leading-relaxed">{clean}</span>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}

              {/* Submit Flag */}
              {!isLocked && !isSolved && (
                <div className="glass-panel rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    <Flag className="w-5 h-5 text-cyber-blue" />
                    Submit Flag
                  </h2>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={flagInput}
                      onChange={e => setFlagInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSubmitFlag()}
                      placeholder="BG{...}"
                      className="flex-1 bg-cyber-darker border border-cyber-border rounded-xl px-4 py-3 text-white placeholder-slate-600 font-mono text-sm focus:outline-none focus:border-cyber-blue transition-colors"
                    />
                    <button
                      onClick={handleSubmitFlag}
                      disabled={submitting || !flagInput.trim()}
                      className="px-6 py-3 bg-cyber-blue hover:bg-cyber-blue/80 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-40 flex items-center gap-2"
                    >
                      {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Submit'}
                    </button>
                  </div>
                  {message && (
                    <div className={`mt-4 p-4 rounded-xl flex items-center gap-3 text-sm ${
                      message.type === 'success'
                        ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                        : 'bg-red-500/10 border border-red-500/20 text-red-400'
                    }`}>
                      {message.type === 'success'
                        ? <CheckCircle className="w-4 h-4 flex-shrink-0" />
                        : <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      }
                      {message.text}
                    </div>
                  )}
                </div>
              )}

              {/* Solved Banner */}
              {isSolved && (
                <div className="p-6 bg-emerald-500/5 border border-emerald-500/20 rounded-xl flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-emerald-400 font-semibold">Challenge Completed</p>
                    <p className="text-emerald-400/60 text-sm">You earned {lab.points} points</p>
                  </div>
                </div>
              )}

              {/* Hints */}
              {!isLocked && lab.hints && lab.hints.length > 0 && (
                <div className="glass-panel rounded-xl p-6">
                  <button
                    onClick={() => setShowHints(!showHints)}
                    className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm font-medium"
                  >
                    <Lightbulb className="w-4 h-4 text-amber-400" />
                    {showHints ? 'Hide Hints' : 'Show Hints'}
                    {showHints ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </button>
                  {showHints && (
                    <div className="mt-4 space-y-3">
                      {lab.hints.map((hint, i) => (
                        <div key={i} className="bg-amber-500/5 border border-amber-500/10 rounded-lg p-4 text-amber-300/80 text-sm">
                          <span className="text-amber-400 font-semibold">Hint {i + 1}:</span>{' '}
                          {hint}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Lab Info Card */}
              <div className="glass-panel rounded-xl p-6">
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Lab Info</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Points</span>
                    <span className="text-sm font-semibold text-cyber-blue">{lab.points} pts</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Difficulty</span>
                    <span className={`text-xs px-2 py-1 rounded-full border ${difficulty.className}`}>
                      {difficulty.text}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Category</span>
                    <span className="text-sm text-white">{lab.category}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Type</span>
                    <span className="text-sm text-white">{typeLabel}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Solves</span>
                    <span className="text-sm text-white flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {lab.solveCount || 0}
                    </span>
                  </div>
                  {lab.estimatedTime && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-slate-400">Est. Time</span>
                      <span className="text-sm text-white flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {lab.estimatedTime}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Tools */}
              {lab.tools && lab.tools.length > 0 && (
                <div className="glass-panel rounded-xl p-6">
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Recommended Tools</h3>
                  <div className="flex flex-wrap gap-2">
                    {lab.tools.map((tool) => (
                      <span key={tool} className="text-xs px-3 py-1.5 rounded-lg bg-cyber-darker text-slate-300 border border-cyber-border">
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Tags */}
              {lab.tags && lab.tags.length > 0 && (
                <div className="glass-panel rounded-xl p-6">
                  <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider mb-4">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {lab.tags.map((tag) => (
                      <span key={tag} className="text-xs px-3 py-1.5 rounded-lg bg-cyber-blue/10 text-cyber-blue border border-cyber-blue/20">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Write-ups Tab */
          <div className="max-w-3xl">
            {!isSolved ? (
              <div className="text-center py-16 glass-panel rounded-xl">
                <Lock className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">Write-ups Locked</h3>
                <p className="text-slate-400 text-sm max-w-md mx-auto">
                  Complete this challenge to unlock official and community write-ups. 
                  This keeps the learning experience fair for everyone.
                </p>
              </div>
            ) : writeUps.length === 0 ? (
              <div className="text-center py-16 glass-panel rounded-xl">
                <BookOpen className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No Write-ups Yet</h3>
                <p className="text-slate-400 text-sm">
                  Check back later for official and community write-ups.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {writeUps.map((writeUp) => (
                  <article key={writeUp.id} className="glass-panel rounded-xl p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-1">{writeUp.title}</h3>
                        <div className="flex items-center gap-3 text-sm text-slate-400">
                          <span>{writeUp.userName}</span>
                          {writeUp.isOfficial && (
                            <span className="px-2 py-0.5 rounded-full bg-cyber-blue/10 text-cyber-blue text-xs border border-cyber-blue/20">
                              Official
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="prose prose-invert prose-sm max-w-none">
                      <div className="text-slate-300 whitespace-pre-line leading-relaxed">
                        {writeUp.content}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
