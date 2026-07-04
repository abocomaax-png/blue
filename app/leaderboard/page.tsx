'use client';

import { useState, useEffect } from 'react';
import { getLeaderboard, User, getRankTier } from '@/lib/firestore';
import Image from 'next/image';
import { Trophy, Award, Target, Crown, Medal, Shield, TrendingUp, Zap } from 'lucide-react';

const RANK_CONFIG: Record<string, { color: string; bgColor: string; icon: typeof Trophy }> = {
  'Diamond': { color: 'text-cyber-blue', bgColor: 'bg-cyber-blue/10 border-cyber-blue/20', icon: Crown },
  'Platinum': { color: 'text-cyber-cyan', bgColor: 'bg-cyber-cyan/10 border-cyber-cyan/20', icon: Trophy },
  'Gold': { color: 'text-amber-400', bgColor: 'bg-amber-400/10 border-amber-400/20', icon: Medal },
  'Silver': { color: 'text-slate-300', bgColor: 'bg-slate-300/10 border-slate-300/20', icon: Award },
  'Bronze': { color: 'text-orange-600', bgColor: 'bg-orange-600/10 border-orange-600/20', icon: Shield },
};

export default function LeaderboardPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const data = await getLeaderboard(100);
        setUsers(data);
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="w-6 h-6 text-amber-400" />;
      case 2: return <Medal className="w-6 h-6 text-slate-300" />;
      case 3: return <Medal className="w-6 h-6 text-amber-700" />;
      default: return null;
    }
  };

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1: return 'bg-amber-500/10 border-amber-500 text-amber-400';
      case 2: return 'bg-slate-400/10 border-slate-400 text-slate-300';
      case 3: return 'bg-amber-700/10 border-amber-700 text-amber-600';
      default: return 'bg-cyber-panel border-cyber-border text-slate-400';
    }
  };

  const maskEmail = (email: string) => {
    const [username, domain] = email.split('@');
    if (username.length <= 3) return `${username[0]}***@${domain}`;
    return `${username.substring(0, 3)}***@${domain}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cyber-darker">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-cyber-blue mx-auto mb-4" />
          <p className="text-slate-400">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 pt-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-cyber-blue/10 rounded-2xl mb-6 border border-cyber-blue/20">
            <Trophy className="w-8 h-8 text-cyber-blue" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text">Leaderboard</span>
          </h1>
          <p className="text-slate-400 text-lg">
            Top defenders ranked by points earned
          </p>
        </div>

        {/* Rank Tiers Legend */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {Object.entries(RANK_CONFIG).map(([tier, config]) => {
            const Icon = config.icon;
            return (
              <div key={tier} className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${config.bgColor}`}>
                <Icon className={`w-4 h-4 ${config.color}`} />
                <span className={`text-sm font-medium ${config.color}`}>{tier}</span>
              </div>
            );
          })}
        </div>

        {/* Top 3 Podium */}
        {users.length >= 3 && (
          <div className="grid md:grid-cols-3 gap-4 mb-12">
            {/* Second Place */}
            <div className="md:order-1 order-2 md:mt-8">
              <div className="glass-panel rounded-2xl p-6 text-center border-t-2 border-slate-400 hover:scale-105 transition-transform">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <Medal className="w-6 h-6 text-slate-400" />
                  <span className="text-3xl font-bold text-slate-400">2</span>
                </div>
                <div className="w-16 h-16 bg-gradient-to-br from-slate-400 to-slate-600 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4 text-white">
                  {users[1].displayName.charAt(0).toUpperCase()}
                </div>
                <h3 className="text-lg font-bold text-white mb-1">{users[1].displayName}</h3>
                <p className="text-xs text-slate-500 mb-4">{maskEmail(users[1].email)}</p>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Award className="w-4 h-4 text-cyber-blue" />
                  <span className="font-bold text-lg">{users[1].points.toLocaleString()}</span>
                  <span className="text-slate-400 text-sm">pts</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <Target className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-slate-400">{users[1].solvedLabs.length} solved</span>
                </div>
              </div>
            </div>

            {/* First Place */}
            <div className="md:order-2 order-1">
              <div className="glass-panel rounded-2xl p-6 text-center border-t-2 border-amber-400 hover:scale-105 transition-transform relative">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <div className="bg-amber-400 text-black text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                    <Crown className="w-3 h-3" />
                    CHAMPION
                  </div>
                </div>
                <div className="flex items-center justify-center gap-2 mb-4 mt-2">
                  <Crown className="w-7 h-7 text-amber-400" />
                  <span className="text-4xl font-bold text-amber-400">1</span>
                </div>
                <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4 text-white shadow-lg shadow-amber-400/30">
                  {users[0].displayName.charAt(0).toUpperCase()}
                </div>
                <h3 className="text-xl font-bold text-white mb-1">{users[0].displayName}</h3>
                <p className="text-xs text-slate-500 mb-4">{maskEmail(users[0].email)}</p>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Award className="w-5 h-5 text-cyber-blue" />
                  <span className="text-2xl font-bold">{users[0].points.toLocaleString()}</span>
                  <span className="text-slate-400">pts</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <Target className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-slate-400">{users[0].solvedLabs.length} solved</span>
                </div>
              </div>
            </div>

            {/* Third Place */}
            <div className="md:order-3 order-3 md:mt-12">
              <div className="glass-panel rounded-2xl p-6 text-center border-t-2 border-amber-700 hover:scale-105 transition-transform">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <Medal className="w-5 h-5 text-amber-700" />
                  <span className="text-2xl font-bold text-amber-700">3</span>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-amber-700 to-amber-900 rounded-full flex items-center justify-center text-lg font-bold mx-auto mb-4 text-white">
                  {users[2].displayName.charAt(0).toUpperCase()}
                </div>
                <h3 className="text-base font-bold text-white mb-1">{users[2].displayName}</h3>
                <p className="text-xs text-slate-500 mb-4">{maskEmail(users[2].email)}</p>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Award className="w-4 h-4 text-cyber-blue" />
                  <span className="font-bold">{users[2].points.toLocaleString()}</span>
                  <span className="text-slate-400 text-sm">pts</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <Target className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm text-slate-400">{users[2].solvedLabs.length} solved</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Full Leaderboard Table */}
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-cyber-border">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-cyber-blue" />
              All Rankings
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-cyber-darker/50 border-b border-cyber-border">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Rank</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Defender</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Tier</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Points</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Labs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cyber-border/50">
                {users.map((user, index) => {
                  const rank = index + 1;
                  const tier = getRankTier(user.points);
                  const tierConfig = RANK_CONFIG[tier] || RANK_CONFIG['Bronze'];
                  const TierIcon = tierConfig.icon;
                  
                  return (
                    <tr
                      key={user.uid}
                      className={`hover:bg-cyber-blue/5 transition-colors ${
                        rank <= 3 ? 'bg-cyber-blue/[0.02]' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {getRankIcon(rank)}
                          <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg border text-sm font-bold ${getRankBadgeColor(rank)}`}>
                            {rank}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-cyber-blue to-cyber-cyan rounded-lg flex items-center justify-center text-sm font-bold text-white">
                            {user.displayName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-white">{user.displayName}</p>
                            <p className="text-xs text-slate-500">{maskEmail(user.email)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${tierConfig.bgColor} ${tierConfig.color}`}>
                          <TierIcon className="w-3 h-3" />
                          {tier}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Award className="w-4 h-4 text-cyber-blue" />
                          <span className="font-bold">{user.points.toLocaleString()}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Target className="w-4 h-4 text-emerald-400" />
                          <span className="font-medium">{user.solvedLabs.length}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {users.length === 0 && (
          <div className="text-center py-20">
            <Trophy className="w-16 h-16 text-slate-700 mx-auto mb-4" />
            <p className="text-slate-500 text-lg">No defenders yet. Be the first!</p>
          </div>
        )}
      </div>
    </div>
  );
}
