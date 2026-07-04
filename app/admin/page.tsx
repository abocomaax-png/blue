'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth, db } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, getDocs } from 'firebase/firestore';
import { Lab } from '@/lib/firestore';
import { 
  Plus, 
  List, 
  Users as UsersIcon, 
  Award, 
  TrendingUp, 
  Loader2, 
  ArrowRight, 
  Shield, 
  Tag,
  Swords,
  BarChart3
} from 'lucide-react';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [labs, setLabs] = useState<Lab[]>([]);
  const [userStats, setUserStats] = useState({ totalUsers: 0, totalSolved: 0 });

  const checkAdminStatus = async (email: string) => {
    try {
      const res = await fetch('/api/check-admin', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }) });
      return (await res.json()).isAdmin;
    } catch { return false; }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const isUserAdmin = await checkAdminStatus(currentUser.email || '');
        setIsAdmin(isUserAdmin);
        if (!isUserAdmin) { router.push('/labs'); return; }
        await fetchData();
      } else { router.push('/auth/signin'); }
      setLoading(false);
    });
    return () => unsub();
  }, [router]);

  const fetchData = async () => {
    try {
      const [labsSnap, usersSnap] = await Promise.all([
        getDocs(collection(db, 'labs')),
        getDocs(collection(db, 'users')),
      ]);
      setLabs(labsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Lab)));
      let totalSolved = 0;
      usersSnap.docs.forEach(d => { totalSolved += (d.data().solvedLabs || []).length; });
      setUserStats({ totalUsers: usersSnap.size, totalSolved });
    } catch (e) { console.error(e); }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-cyber-darker">
      <Loader2 className="animate-spin h-10 w-10 text-cyber-blue" />
    </div>
  );
  if (!isAdmin) return null;

  const labStats = {
    total: labs.length,
    unlocked: labs.filter(l => !l.isLocked).length,
    locked: labs.filter(l => l.isLocked).length,
    totalSolves: labs.reduce((s, l) => s + (l.solveCount || 0), 0),
    beginner: labs.filter(l => l.difficulty === 'beginner').length,
    intermediate: labs.filter(l => l.difficulty === 'intermediate').length,
    advanced: labs.filter(l => l.difficulty === 'advanced').length,
    expert: labs.filter(l => l.difficulty === 'expert').length,
  };

  const topLabs = [...labs].sort((a, b) => (b.solveCount || 0) - (a.solveCount || 0)).slice(0, 5);

  const NavCard = ({ label, desc, color, icon: Icon, to }: any) => (
    <button onClick={() => router.push(to)}
      className="group flex items-center justify-between p-5 border rounded-xl transition-all hover:border-cyber-blue/30 text-left bg-cyber-panel border-cyber-border hover:bg-cyber-blue/5">
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="font-semibold text-white text-sm">{label}</p>
          <p className="text-slate-500 text-xs mt-0.5">{desc}</p>
        </div>
      </div>
      <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-cyber-blue group-hover:translate-x-0.5 transition-all" />
    </button>
  );

  return (
    <div className="min-h-screen py-12 pt-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="mb-10">
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 rounded-lg bg-cyber-blue/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-cyber-blue" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
              <p className="text-slate-500 text-sm">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          <NavCard label="Add Lab" desc="Create new Blue Team lab" color="bg-cyber-blue" icon={Plus} to="/admin/labs/add" />
          <NavCard label="Manage Labs" desc="Lock/unlock labs" color="bg-blue-600" icon={List} to="/admin/labs/manage" />
          <NavCard label="Users" desc="View platform users" color="bg-emerald-600" icon={UsersIcon} to="/admin/users" />
          <NavCard label="Categories" desc="Manage categories" color="bg-violet-600" icon={Tag} to="/admin/categories" />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          {[
            { label: 'Total Labs', value: labStats.total, icon: Swords, color: 'text-cyber-blue' },
            { label: 'Users', value: userStats.totalUsers, icon: UsersIcon, color: 'text-emerald-400' },
            { label: 'Total Solves', value: labStats.totalSolves, icon: Award, color: 'text-amber-400' },
            { label: 'Unlocked', value: labStats.unlocked, icon: TrendingUp, color: 'text-cyber-cyan' },
          ].map(s => (
            <div key={s.label} className="glass-panel rounded-xl p-4">
              <s.icon className={`w-5 h-5 ${s.color} mb-3`} />
              <p className="text-slate-500 text-xs mb-1">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          {/* Difficulty distribution */}
          <div className="glass-panel rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyber-blue" />
              Lab Distribution
            </h3>
            {[
              { label: 'Beginner', value: labStats.beginner, color: 'bg-emerald-500', textColor: 'text-emerald-400' },
              { label: 'Intermediate', value: labStats.intermediate, color: 'bg-blue-500', textColor: 'text-blue-400' },
              { label: 'Advanced', value: labStats.advanced, color: 'bg-amber-500', textColor: 'text-amber-400' },
              { label: 'Expert', value: labStats.expert, color: 'bg-red-500', textColor: 'text-red-400' },
            ].map(d => (
              <div key={d.label} className="mb-3">
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-xs font-medium ${d.textColor}`}>{d.label}</span>
                  <span className="text-xs text-slate-500">{d.value} labs</span>
                </div>
                <div className="w-full bg-cyber-darker rounded-full h-2">
                  <div className={`${d.color} h-2 rounded-full transition-all`}
                    style={{ width: labStats.total > 0 ? `${(d.value / labStats.total) * 100}%` : '0%' }} />
                </div>
              </div>
            ))}
          </div>

          {/* Most solved */}
          <div className="glass-panel rounded-xl p-5">
            <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyber-blue" />
              Most Solved Labs
            </h3>
            {topLabs.length === 0 ? (
              <p className="text-slate-500 text-sm py-6 text-center">No solves yet</p>
            ) : (
              <div className="space-y-2">
                {topLabs.map((lab, i) => (
                  <div key={lab.id} className="flex items-center justify-between py-2.5 border-b border-cyber-border/50 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-600 w-5">{i + 1}</span>
                      <div>
                        <p className="text-sm text-white font-medium">{lab.title}</p>
                        <p className="text-xs text-slate-500">{lab.category} · {lab.labType}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <UsersIcon className="w-3.5 h-3.5" />
                      {lab.solveCount || 0}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
