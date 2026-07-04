'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { getAllLearningPaths, getUserLearningPathProgress, LearningPath } from '@/lib/firestore';
import Image from 'next/image';
import { 
  BookOpen, 
  Clock, 
  Target, 
  TrendingUp, 
  Lock, 
  CheckCircle, 
  ArrowRight,
  Shield,
  Search,
  Cpu,
  Zap,
  AlertTriangle
} from 'lucide-react';

const DIFFICULTY_CONFIG: Record<string, { text: string; className: string }> = {
  beginner: { text: 'Beginner', className: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' },
  intermediate: { text: 'Intermediate', className: 'text-blue-400 bg-blue-400/10 border-blue-400/20' },
  advanced: { text: 'Advanced', className: 'text-amber-400 bg-amber-400/10 border-amber-400/20' },
  expert: { text: 'Expert', className: 'text-red-400 bg-red-400/10 border-red-400/20' },
};

const ICON_MAP: Record<string, typeof Shield> = {
  shield: Shield,
  search: Search,
  target: Target,
  zap: Zap,
  cpu: Cpu,
  alert: AlertTriangle,
};

export default function LearningPathsPage() {
  const router = useRouter();
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUserId(currentUser.uid);
      }
      try {
        const allPaths = await getAllLearningPaths();
        setPaths(allPaths.sort((a, b) => a.order - b.order));
        
        if (currentUser) {
          const progress: Record<string, number> = {};
          for (const path of allPaths) {
            progress[path.id] = await getUserLearningPathProgress(currentUser.uid, path.id);
          }
          setProgressMap(progress);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cyber-darker">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyber-blue" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-cyber-cyan text-sm font-semibold uppercase tracking-wider">Structured Learning</span>
          <h1 className="text-4xl font-bold text-white mt-3 mb-4">
            Learning Paths
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Follow curated learning paths designed to take you from Blue Team fundamentals 
            to advanced incident response mastery.
          </p>
        </div>

        {/* Paths Grid */}
        <div className="space-y-6">
          {paths.length === 0 ? (
            <div className="text-center py-20 glass-panel rounded-2xl">
              <BookOpen className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-white mb-2">Learning Paths Coming Soon</h3>
              <p className="text-slate-400">We're building comprehensive learning paths for you.</p>
            </div>
          ) : (
            paths.map((path, index) => {
              const difficulty = DIFFICULTY_CONFIG[path.difficulty] || DIFFICULTY_CONFIG.beginner;
              const progress = progressMap[path.id] || 0;
              const isFirst = index === 0;
              const isLocked = !isFirst && (progressMap[paths[index - 1]?.id] || 0) < 50;
              
              return (
                <div
                  key={path.id}
                  className={`group relative overflow-hidden rounded-2xl border transition-all duration-300 ${
                    isLocked 
                      ? 'border-cyber-border opacity-60' 
                      : 'border-cyber-border hover:border-cyber-blue/30'
                  }`}
                >
                  {/* Background Image */}
                  <div className="absolute inset-0">
                    <Image
                      src={path.image}
                      alt={path.title}
                      fill
                      className="object-cover opacity-20 group-hover:opacity-30 transition-opacity"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-cyber-darker via-cyber-darker/95 to-cyber-darker/80" />
                  </div>

                  <div className="relative p-8">
                    <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                      {/* Info */}
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 mb-3">
                          <span className={`text-xs px-3 py-1 rounded-full border font-medium ${difficulty.className}`}>
                            {difficulty.text}
                          </span>
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {path.estimatedHours}h
                          </span>
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Target className="w-3 h-3" />
                            {path.labIds.length} Labs
                          </span>
                          {isLocked && (
                            <span className="text-xs px-2 py-1 rounded-full bg-slate-500/10 border border-slate-500/20 text-slate-400 flex items-center gap-1">
                              <Lock className="w-3 h-3" />
                              Locked
                            </span>
                          )}
                        </div>

                        <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-cyber-blue transition-colors">
                          {path.title}
                        </h2>
                        <p className="text-slate-400 text-sm leading-relaxed mb-4 max-w-2xl">
                          {path.description}
                        </p>

                        {/* Skills */}
                        <div className="flex flex-wrap gap-2 mb-4">
                          {path.skills.map((skill) => (
                            <span key={skill} className="text-xs px-2.5 py-1 rounded-md bg-cyber-blue/5 text-cyber-blue border border-cyber-blue/10">
                              {skill}
                            </span>
                          ))}
                        </div>

                        {/* Progress */}
                        {userId && (
                          <div className="max-w-md">
                            <div className="flex justify-between items-center mb-1.5">
                              <span className="text-xs text-slate-400">Progress</span>
                              <span className="text-xs font-semibold text-cyber-blue">{progress}%</span>
                            </div>
                            <div className="w-full bg-cyber-darker h-2 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-cyber-blue to-cyber-cyan transition-all duration-500 rounded-full"
                                style={{ width: `${progress}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* CTA */}
                      <div className="flex-shrink-0">
                        <button
                          onClick={() => !isLocked && router.push('/labs')}
                          disabled={isLocked}
                          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all ${
                            isLocked
                              ? 'bg-cyber-panel text-slate-500 cursor-not-allowed border border-cyber-border'
                              : 'btn-primary'
                          }`}
                        >
                          {isLocked ? (
                            <>
                              <Lock className="w-4 h-4" />
                              Complete Previous
                            </>
                          ) : progress > 0 ? (
                            <>
                              Continue
                              <ArrowRight className="w-4 h-4" />
                            </>
                          ) : (
                            <>
                              Start Path
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Info Section */}
        <div className="mt-16 glass-panel rounded-2xl p-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="w-14 h-14 rounded-2xl bg-cyber-blue/10 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-7 h-7 text-cyber-blue" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">How Learning Paths Work</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Each path contains a curated sequence of labs that build upon each other. 
                Complete labs to earn points and progress through the path. Some advanced paths 
                require completing prerequisite paths first. Your progress is saved automatically.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
