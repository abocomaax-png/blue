'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { getUserProfile, getAllLabs, getLeaderboard, User, Lab, getRankTier } from '@/lib/firestore';
import LabCard from '@/components/LabCard';
import Image from 'next/image';
import { 
  Award, 
  Target, 
  TrendingUp, 
  CheckCircle, 
  Clock,
  Flame,
  Trophy,
  ArrowRight,
  Activity,
  BarChart3,
  Shield,
  Zap,
  Lock
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [recommendedLabs, setRecommendedLabs] = useState<Lab[]>([]);
  const [userRank, setUserRank] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        router.push('/auth/signin');
        return;
      }

      try {
        const userProfile = await getUserProfile(currentUser.uid);
        if (userProfile) {
          setUser(userProfile);
        }

        const allLabs = await getAllLabs();
        setLabs(allLabs);

        // Get recommended labs based on difficulty progression
        const solvedCount = userProfile?.solvedLabs.length || 0;
        let recommendedDifficulty: string = 'beginner';
        
        if (solvedCount > 10) recommendedDifficulty = 'intermediate';
        if (solvedCount > 25) recommendedDifficulty = 'advanced';

        const unsolved = allLabs
          .filter((lab) => !lab.isLocked && !userProfile?.solvedLabs.includes(lab.id))
          .sort((a, b) => {
            if (a.difficulty === recommendedDifficulty && b.difficulty !== recommendedDifficulty) return -1;
            if (a.difficulty !== recommendedDifficulty && b.difficulty === recommendedDifficulty) return 1;
            return (b.solveCount || 0) - (a.solveCount || 0);
          })
          .slice(0, 6);
        
        setRecommendedLabs(unsolved);

        // Get user rank
        const leaderboard = await getLeaderboard(1000);
        const rank = leaderboard.findIndex(u => u.uid === currentUser.uid) + 1;
        setUserRank(rank);

      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cyber-darker">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyber-blue mx-auto mb-4" />
          <p className="text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const solvedCount = user.solvedLabs.length;
  const totalLabs = labs.length;
  const progressPercentage = totalLabs > 0 ? (solvedCount / totalLabs) * 100 : 0;
  const rankTier = getRankTier(user.points);

  const difficultyStats = {
    beginner: labs.filter(l => l.difficulty === 'beginner' && user.solvedLabs.includes(l.id)).length,
    intermediate: labs.filter(l => l.difficulty === 'intermediate' && user.solvedLabs.includes(l.id)).length,
    advanced: labs.filter(l => l.difficulty === 'advanced' && user.solvedLabs.includes(l.id)).length,
    expert: labs.filter(l => l.difficulty === 'expert' && user.solvedLabs.includes(l.id)).length,
  };

  const typeStats = {
    'evtx-analysis': labs.filter(l => l.labType === 'evtx-analysis' && user.solvedLabs.includes(l.id)).length,
    'memory-forensics': labs.filter(l => l.labType === 'memory-forensics' && user.solvedLabs.includes(l.id)).length,
    'network-pcap': labs.filter(l => l.labType === 'network-pcap' && user.solvedLabs.includes(l.id)).length,
    'splunk-hunt': labs.filter(l => l.labType === 'splunk-hunt' && user.solvedLabs.includes(l.id)).length,
  };

  return (
    <div className="min-h-screen py-12 pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyber-blue to-cyber-cyan flex items-center justify-center text-xl font-bold text-white">
              {user.displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">
                Welcome back, <span className="gradient-text">{user.displayName}</span>
              </h1>
              <p className="text-slate-400">{rankTier} Defender • Track your progress</p>
            </div>
          </div>
        </div>

        {/* Main Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="glass-panel rounded-xl p-5 border-l-2 border-cyber-blue">
            <div className="flex items-center justify-between mb-3">
              <Award className="w-5 h-5 text-cyber-blue" />
              <TrendingUp className="w-4 h-4 text-cyber-cyan" />
            </div>
            <p className="text-2xl font-bold text-white">{user.points.toLocaleString()}</p>
            <p className="text-xs text-slate-400 mt-1">Total Points</p>
          </div>

          <div 
            className="glass-panel rounded-xl p-5 border-l-2 border-amber-400 cursor-pointer hover:border-amber-300 transition-colors"
            onClick={() => router.push('/leaderboard')}
          >
            <div className="flex items-center justify-between mb-3">
              <Trophy className="w-5 h-5 text-amber-400" />
              <ArrowRight className="w-4 h-4 text-slate-500" />
            </div>
            <p className="text-2xl font-bold text-white">#{userRank > 0 ? userRank : '-'}</p>
            <p className="text-xs text-slate-400 mt-1">Global Rank</p>
          </div>

          <div className="glass-panel rounded-xl p-5 border-l-2 border-emerald-400">
            <div className="flex items-center justify-between mb-3">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              <Shield className="w-4 h-4 text-emerald-500/50" />
            </div>
            <p className="text-2xl font-bold text-white">{solvedCount}</p>
            <p className="text-xs text-slate-400 mt-1">Labs Completed</p>
          </div>

          <div className="glass-panel rounded-xl p-5 border-l-2 border-violet-400">
            <div className="flex items-center justify-between mb-3">
              <BarChart3 className="w-5 h-5 text-violet-400" />
            </div>
            <p className="text-2xl font-bold text-white">{progressPercentage.toFixed(0)}%</p>
            <p className="text-xs text-slate-400 mt-1">Completion Rate</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {/* Progress Card */}
          <div className="lg:col-span-2 glass-panel rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">Your Progress</h2>
              <Activity className="w-5 h-5 text-cyber-blue" />
            </div>

            <div className="space-y-6">
              {/* Overall Progress */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-slate-400">Overall Completion</span>
                  <span className="text-sm font-semibold text-white">{solvedCount}/{totalLabs} Labs</span>
                </div>
                <div className="w-full bg-cyber-darker h-3 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-cyber-blue to-cyber-cyan transition-all duration-500 rounded-full"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>

              {/* Difficulty Breakdown */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: 'Beginner', count: difficultyStats.beginner, total: labs.filter(l => l.difficulty === 'beginner').length, color: 'bg-emerald-500' },
                  { label: 'Intermediate', count: difficultyStats.intermediate, total: labs.filter(l => l.difficulty === 'intermediate').length, color: 'bg-blue-500' },
                  { label: 'Advanced', count: difficultyStats.advanced, total: labs.filter(l => l.difficulty === 'advanced').length, color: 'bg-amber-500' },
                  { label: 'Expert', count: difficultyStats.expert, total: labs.filter(l => l.difficulty === 'expert').length, color: 'bg-red-500' },
                ].map(d => (
                  <div key={d.label} className="bg-cyber-darker rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <div className={`w-2 h-2 rounded-full ${d.color}`} />
                      <span className="text-xs text-slate-400">{d.label}</span>
                    </div>
                    <p className="text-lg font-bold">{d.count}/{d.total}</p>
                    <div className="w-full bg-cyber-border h-1 rounded-full mt-2">
                      <div 
                        className={`${d.color} h-1 rounded-full transition-all`}
                        style={{ width: `${d.total > 0 ? (d.count / d.total) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {/* Lab Type Breakdown */}
              <div>
                <p className="text-sm text-slate-400 mb-3">By Lab Type</p>
                <div className="flex flex-wrap gap-3">
                  {[
                    { label: 'EVTX', count: typeStats['evtx-analysis'], icon: '/lab-evtx.jpg' },
                    { label: 'Memory', count: typeStats['memory-forensics'], icon: '/lab-memory.jpg' },
                    { label: 'PCAP', count: typeStats['network-pcap'], icon: '/lab-pcap.jpg' },
                    { label: 'SIEM', count: typeStats['splunk-hunt'], icon: '/lab-splunk.jpg' },
                  ].map(t => (
                    <div key={t.label} className="flex items-center gap-2 bg-cyber-darker rounded-lg px-3 py-2">
                      <div className="relative w-6 h-6 rounded overflow-hidden">
                        <Image src={t.icon} alt={t.label} fill className="object-cover" />
                      </div>
                      <span className="text-sm font-medium">{t.count}</span>
                      <span className="text-xs text-slate-500">{t.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="glass-panel rounded-xl p-6">
            <h2 className="text-lg font-semibold text-white mb-6">Quick Stats</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-cyber-darker rounded-lg">
                <div className="flex items-center gap-3">
                  <Target className="w-5 h-5 text-cyber-blue" />
                  <span className="text-sm text-slate-400">Remaining</span>
                </div>
                <span className="font-semibold">{totalLabs - solvedCount}</span>
              </div>

              <div className="flex items-center justify-between p-3 bg-cyber-darker rounded-lg">
                <div className="flex items-center gap-3">
                  <Award className="w-5 h-5 text-amber-400" />
                  <span className="text-sm text-slate-400">Avg Points/Lab</span>
                </div>
                <span className="font-semibold">
                  {solvedCount > 0 ? Math.round(user.points / solvedCount) : 0}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-cyber-darker rounded-lg">
                <div className="flex items-center gap-3">
                  <Zap className="w-5 h-5 text-cyber-cyan" />
                  <span className="text-sm text-slate-400">Current Rank</span>
                </div>
                <span className="font-semibold text-cyber-blue">{rankTier}</span>
              </div>

              <button
                onClick={() => router.push('/leaderboard')}
                className="w-full bg-cyber-blue/10 hover:bg-cyber-blue/20 text-cyber-blue py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 mt-4"
              >
                <Trophy className="w-5 h-5" />
                View Leaderboard
              </button>

              <button
                onClick={() => router.push('/learning-paths')}
                className="w-full bg-cyber-cyan/10 hover:bg-cyber-cyan/20 text-cyber-cyan py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
              >
                <Target className="w-5 h-5" />
                Learning Paths
              </button>
            </div>
          </div>
        </div>

        {/* Recommended Labs */}
        <div className="mb-12">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-bold text-white">Recommended For You</h2>
              <p className="text-slate-400 text-sm">Based on your progress and skill level</p>
            </div>
            <button
              onClick={() => router.push('/labs')}
              className="text-cyber-blue hover:text-cyber-cyan text-sm transition-colors flex items-center gap-1"
            >
              View All
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {recommendedLabs.length === 0 ? (
            <div className="glass-panel rounded-xl p-12 text-center">
              <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">All Labs Completed!</h3>
              <p className="text-slate-400 mb-6">Congratulations! You have completed all available labs.</p>
              <button
                onClick={() => router.push('/leaderboard')}
                className="btn-primary px-6 py-2 rounded-lg text-sm"
              >
                View Leaderboard
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendedLabs.map((lab) => (
                <LabCard
                  key={lab.id}
                  lab={lab}
                  isSolved={user.solvedLabs.includes(lab.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
