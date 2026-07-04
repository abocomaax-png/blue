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
  Calendar, 
  Trophy, 
  Mail, 
  TrendingUp,
  CheckCircle,
  Zap,
  Medal,
  Star,
  Crown,
  Shield,
  Activity,
  BarChart3,
  Lock,
  FileSearch,
  Cpu,
  Network,
  Terminal
} from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [solvedLabs, setSolvedLabs] = useState<Lab[]>([]);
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

          const allLabs = await getAllLabs();
          setLabs(allLabs);

          const solved = allLabs.filter((lab) =>
            userProfile.solvedLabs.includes(lab.id)
          );
          setSolvedLabs(solved);

          const leaderboard = await getLeaderboard(1000);
          const rank = leaderboard.findIndex(u => u.uid === currentUser.uid) + 1;
          setUserRank(rank);
        }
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
          <p className="text-slate-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const formatDate = (timestamp: any) => {
    const date = timestamp.toDate();
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  };

  const completionRate = labs.length > 0 ? (user.solvedLabs.length / labs.length) * 100 : 0;
  const avgPointsPerLab = solvedLabs.length > 0 ? Math.round(user.points / solvedLabs.length) : 0;
  const rankTier = getRankTier(user.points);

  const typeBreakdown = {
    'evtx-analysis': solvedLabs.filter(l => l.labType === 'evtx-analysis').length,
    'memory-forensics': solvedLabs.filter(l => l.labType === 'memory-forensics').length,
    'network-pcap': solvedLabs.filter(l => l.labType === 'network-pcap').length,
    'splunk-hunt': solvedLabs.filter(l => l.labType === 'splunk-hunt').length,
  };

  const achievements = [
    { 
      unlocked: user.solvedLabs.length >= 1, 
      icon: Target, 
      label: 'First Detection', 
      desc: 'Solved your first lab',
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20'
    },
    { 
      unlocked: user.solvedLabs.length >= 10, 
      icon: Zap, 
      label: 'Rising Defender', 
      desc: '10 labs solved',
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-400/10',
      borderColor: 'border-cyan-400/20'
    },
    { 
      unlocked: user.points >= 500, 
      icon: Star, 
      label: 'Point Guardian', 
      desc: '500 points earned',
      color: 'text-violet-400',
      bgColor: 'bg-violet-400/10',
      borderColor: 'border-violet-400/20'
    },
    { 
      unlocked: user.solvedLabs.length >= 25, 
      icon: Medal, 
      label: 'Dedicated Hunter', 
      desc: '25 labs solved',
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-400/10',
      borderColor: 'border-emerald-400/20'
    },
    { 
      unlocked: user.points >= 2500, 
      icon: Trophy, 
      label: 'Elite Defender', 
      desc: '2,500 points earned',
      color: 'text-amber-400',
      bgColor: 'bg-amber-400/10',
      borderColor: 'border-amber-400/20'
    },
    { 
      unlocked: user.solvedLabs.length >= 50, 
      icon: Crown, 
      label: 'Blue Team Master', 
      desc: '50 labs solved',
      color: 'text-red-400',
      bgColor: 'bg-red-400/10',
      borderColor: 'border-red-400/20'
    }
  ];

  return (
    <div className="min-h-screen py-12 pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Profile Header */}
        <div className="glass-panel rounded-2xl p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            {/* Avatar */}
            <div className="relative">
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyber-blue to-cyber-cyan flex items-center justify-center text-3xl font-bold text-white shadow-lg shadow-cyber-blue/20">
                {user.displayName.charAt(0).toUpperCase()}
              </div>
              {userRank > 0 && userRank <= 10 && (
                <div className="absolute -bottom-2 -right-2 bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                  <Trophy className="w-3 h-3" />
                  #{userRank}
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="flex-1 text-center md:text-left">
              <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4">
                <h1 className="text-3xl font-bold text-white">{user.displayName}</h1>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-cyber-blue/10 border border-cyber-blue/20 text-cyber-blue text-sm font-medium">
                  <Shield className="w-3.5 h-3.5" />
                  {rankTier}
                </span>
              </div>
              
              <div className="flex flex-col md:flex-row gap-4 text-slate-400 mb-6 text-sm">
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <Mail className="w-4 h-4" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center justify-center md:justify-start gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {formatDate(user.createdAt)}</span>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-cyber-darker border border-cyber-blue/20 rounded-xl p-4">
                  <Award className="w-5 h-5 text-cyber-blue mb-2" />
                  <p className="text-xl font-bold">{user.points.toLocaleString()}</p>
                  <p className="text-xs text-slate-400">Points</p>
                </div>

                <div className="bg-cyber-darker border border-emerald-500/20 rounded-xl p-4">
                  <CheckCircle className="w-5 h-5 text-emerald-400 mb-2" />
                  <p className="text-xl font-bold">{user.solvedLabs.length}</p>
                  <p className="text-xs text-slate-400">Solved</p>
                </div>

                <div 
                  className="bg-cyber-darker border border-amber-500/20 rounded-xl p-4 cursor-pointer hover:border-amber-400 transition-colors"
                  onClick={() => router.push('/leaderboard')}
                >
                  <Trophy className="w-5 h-5 text-amber-400 mb-2" />
                  <p className="text-xl font-bold">#{userRank > 0 ? userRank : '-'}</p>
                  <p className="text-xs text-slate-400">Rank</p>
                </div>

                <div className="bg-cyber-darker border border-violet-500/20 rounded-xl p-4">
                  <BarChart3 className="w-5 h-5 text-violet-400 mb-2" />
                  <p className="text-xl font-bold">{completionRate.toFixed(0)}%</p>
                  <p className="text-xs text-slate-400">Completion</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Progress Card */}
            <div className="glass-panel rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-white">Overall Progress</h3>
                <Activity className="w-5 h-5 text-cyber-blue" />
              </div>
              
              <div className="text-center mb-6">
                <div className="relative inline-flex items-center justify-center w-36 h-36">
                  <svg className="transform -rotate-90 w-36 h-36">
                    <circle cx="72" cy="72" r="64" stroke="currentColor" strokeWidth="8" fill="none" className="text-cyber-darker" />
                    <circle
                      cx="72" cy="72" r="64"
                      stroke="currentColor" strokeWidth="8" fill="none"
                      strokeDasharray={`${2 * Math.PI * 64}`}
                      strokeDashoffset={`${2 * Math.PI * 64 * (1 - completionRate / 100)}`}
                      className="text-cyber-blue"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute">
                    <p className="text-3xl font-bold">{completionRate.toFixed(0)}%</p>
                  </div>
                </div>
              </div>
              
              <p className="text-center text-slate-400 text-sm mb-6">
                {user.solvedLabs.length} of {labs.length} labs completed
              </p>

              {/* Type Breakdown */}
              <div className="space-y-3">
                {[
                  { label: 'EVTX Analysis', count: typeBreakdown['evtx-analysis'], icon: '/lab-evtx.jpg', total: labs.filter(l => l.labType === 'evtx-analysis').length },
                  { label: 'Memory Forensics', count: typeBreakdown['memory-forensics'], icon: '/lab-memory.jpg', total: labs.filter(l => l.labType === 'memory-forensics').length },
                  { label: 'Network PCAP', count: typeBreakdown['network-pcap'], icon: '/lab-pcap.jpg', total: labs.filter(l => l.labType === 'network-pcap').length },
                  { label: 'SIEM Hunting', count: typeBreakdown['splunk-hunt'], icon: '/lab-splunk.jpg', total: labs.filter(l => l.labType === 'splunk-hunt').length },
                ].map((type) => (
                  <div key={type.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="relative w-5 h-5 rounded overflow-hidden">
                        <Image src={type.icon} alt={type.label} fill className="object-cover" />
                      </div>
                      <span className="text-sm text-slate-400">{type.label}</span>
                    </div>
                    <span className="text-sm font-medium">{type.count}/{type.total}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats Card */}
            <div className="glass-panel rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Statistics</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-cyber-darker rounded-lg">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-5 h-5 text-cyber-blue" />
                    <span className="text-sm text-slate-400">Avg Points/Lab</span>
                  </div>
                  <span className="font-semibold">{avgPointsPerLab}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-cyber-darker rounded-lg">
                  <div className="flex items-center gap-3">
                    <Target className="w-5 h-5 text-cyber-cyan" />
                    <span className="text-sm text-slate-400">Remaining</span>
                  </div>
                  <span className="font-semibold">{labs.length - user.solvedLabs.length}</span>
                </div>
              </div>
            </div>

            {/* Achievements */}
            <div className="glass-panel rounded-xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">Achievements</h3>
                <Shield className="w-5 h-5 text-cyber-blue" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {achievements.map((achievement, index) => (
                  <div
                    key={index}
                    className={`rounded-xl p-4 text-center transition-all border ${
                      achievement.unlocked 
                        ? `${achievement.bgColor} ${achievement.borderColor}` 
                        : 'bg-cyber-darker border-cyber-border opacity-40'
                    } ${achievement.unlocked ? 'hover:scale-105' : ''}`}
                  >
                    <achievement.icon className={`w-6 h-6 mx-auto mb-2 ${achievement.unlocked ? achievement.color : 'text-slate-600'}`} />
                    <p className="text-xs font-bold mb-0.5">{achievement.label}</p>
                    <p className="text-xs text-slate-500">{achievement.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Solved Labs */}
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">Completed Labs</h2>
                <span className="text-slate-400 text-sm">{solvedLabs.length} total</span>
              </div>
              
              {solvedLabs.length === 0 ? (
                <div className="glass-panel rounded-xl p-12 text-center">
                  <Target className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-white mb-2">No Labs Completed Yet</h3>
                  <p className="text-slate-400 mb-6">Start solving your first lab to earn points and badges</p>
                  <button
                    onClick={() => router.push('/labs')}
                    className="btn-primary px-8 py-3 rounded-lg text-sm"
                  >
                    Browse Labs
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  {solvedLabs.map((lab) => (
                    <LabCard key={lab.id} lab={lab} isSolved={true} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
