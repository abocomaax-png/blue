'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getAllLabs, getAllCategories, getUserProfile, Lab, User, Category } from '@/lib/firestore';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import LabCard from '@/components/LabCard';
import { 
  Search, 
  Filter, 
  SlidersHorizontal, 
  Lock, 
  CheckCircle, 
  Shield,
  FileSearch,
  Cpu,
  Network,
  Terminal,
  Bug,
  HardDrive,
  Loader2,
  X
} from 'lucide-react';

const LAB_TYPE_FILTERS = [
  { id: 'all', label: 'All Types', icon: Shield },
  { id: 'evtx-analysis', label: 'EVTX Analysis', icon: FileSearch },
  { id: 'memory-forensics', label: 'Memory Forensics', icon: Cpu },
  { id: 'network-pcap', label: 'Network PCAP', icon: Network },
  { id: 'splunk-hunt', label: 'SIEM Hunting', icon: Terminal },
  { id: 'malware-analysis', label: 'Malware Analysis', icon: Bug },
  { id: 'disk-forensics', label: 'Disk Forensics', icon: HardDrive },
];

const DIFFICULTY_FILTERS = [
  { id: 'all', label: 'All Levels' },
  { id: 'beginner', label: 'Beginner', color: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' },
  { id: 'intermediate', label: 'Intermediate', color: 'text-blue-400 bg-blue-400/10 border-blue-400/20' },
  { id: 'advanced', label: 'Advanced', color: 'text-amber-400 bg-amber-400/10 border-amber-400/20' },
  { id: 'expert', label: 'Expert', color: 'text-red-400 bg-red-400/10 border-red-400/20' },
];

export default function LabsPage() {
  const router = useRouter();
  const [labs, setLabs] = useState<Lab[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) { router.push('/auth/signin'); return; }
      try {
        const [profile, allLabs, allCats] = await Promise.all([
          getUserProfile(currentUser.uid),
          getAllLabs(),
          getAllCategories(),
        ]);
        setUserProfile(profile);
        setLabs(allLabs.sort((a, b) => (a.order || 0) - (b.order || 0)));
        setCategories(allCats);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    });
    return () => unsub();
  }, [router]);

  // Filter labs
  const filteredLabs = labs.filter(lab => {
    const matchesSearch = !searchQuery || 
      lab.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lab.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lab.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lab.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesType = selectedType === 'all' || lab.labType === selectedType;
    const matchesDifficulty = selectedDifficulty === 'all' || lab.difficulty === selectedDifficulty;
    
    return matchesSearch && matchesType && matchesDifficulty;
  });

  const solvedCount = userProfile?.solvedLabs.length || 0;
  const totalPoints = filteredLabs.reduce((sum, lab) => {
    if (userProfile?.solvedLabs.includes(lab.id)) return sum + lab.points;
    return sum;
  }, 0);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-cyber-darker">
      <Loader2 className="animate-spin h-10 w-10 text-cyber-blue" />
    </div>
  );

  return (
    <div className="min-h-screen py-12 pt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-cyber-blue text-sm font-semibold uppercase tracking-wider">Training Ground</span>
              <h1 className="text-3xl md:text-4xl font-bold text-white mt-2">Blue Team Labs</h1>
              <p className="text-slate-400 mt-2">
                Practice defensive cybersecurity with hands-on forensic challenges
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="glass-panel rounded-lg px-4 py-2 text-center">
                <p className="text-xl font-bold text-cyber-blue">{solvedCount}</p>
                <p className="text-xs text-slate-400">Completed</p>
              </div>
              <div className="glass-panel rounded-lg px-4 py-2 text-center">
                <p className="text-xl font-bold text-cyber-cyan">{totalPoints}</p>
                <p className="text-xs text-slate-400">Points</p>
              </div>
            </div>
          </div>

          {/* Search and Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search labs by name, category, or tags..."
                className="w-full bg-cyber-panel border border-cyber-border rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-cyber-blue focus:ring-2 focus:ring-cyber-blue/20 transition-all"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all ${
                showFilters 
                  ? 'bg-cyber-blue/10 border-cyber-blue/30 text-cyber-blue' 
                  : 'bg-cyber-panel border-cyber-border text-slate-400 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-5 h-5" />
              <span className="hidden sm:inline">Filters</span>
            </button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="mt-4 p-4 glass-panel rounded-xl space-y-4 animate-slide-up">
              {/* Lab Type Filter */}
              <div>
                <p className="text-sm font-medium text-slate-300 mb-2">Lab Type</p>
                <div className="flex flex-wrap gap-2">
                  {LAB_TYPE_FILTERS.map((type) => {
                    const Icon = type.icon;
                    return (
                      <button
                        key={type.id}
                        onClick={() => setSelectedType(type.id)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          selectedType === type.id
                            ? 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue/30'
                            : 'bg-cyber-darker text-slate-400 border border-cyber-border hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {type.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Difficulty Filter */}
              <div>
                <p className="text-sm font-medium text-slate-300 mb-2">Difficulty</p>
                <div className="flex flex-wrap gap-2">
                  {DIFFICULTY_FILTERS.map((diff) => (
                    <button
                      key={diff.id}
                      onClick={() => setSelectedDifficulty(diff.id)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                        selectedDifficulty === diff.id && diff.color
                          ? diff.color
                          : selectedDifficulty === diff.id && diff.id === 'all'
                          ? 'bg-cyber-blue/20 text-cyber-blue border-cyber-blue/30'
                          : 'bg-cyber-darker text-slate-400 border-cyber-border hover:text-white'
                      }`}
                    >
                      {diff.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-slate-400">
            Showing <span className="text-white font-medium">{filteredLabs.length}</span> of {labs.length} labs
          </p>
          {(selectedType !== 'all' || selectedDifficulty !== 'all') && (
            <button 
              onClick={() => { setSelectedType('all'); setSelectedDifficulty('all'); }}
              className="text-sm text-cyber-blue hover:text-cyber-cyan transition-colors"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Labs Grid */}
        {filteredLabs.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLabs.map((lab) => (
              <LabCard 
                key={lab.id} 
                lab={lab} 
                isSolved={userProfile?.solvedLabs.includes(lab.id)} 
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="relative w-24 h-24 mx-auto mb-6 opacity-50">
              <Image src="/empty-state.jpg" alt="No labs found" fill className="object-contain rounded-xl" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Labs Found</h3>
            <p className="text-slate-400 mb-4">
              {searchQuery 
                ? 'Try adjusting your search or filters' 
                : 'No labs available in this category yet'}
            </p>
            {(searchQuery || selectedType !== 'all' || selectedDifficulty !== 'all') && (
              <button 
                onClick={() => { setSearchQuery(''); setSelectedType('all'); setSelectedDifficulty('all'); }}
                className="btn-primary px-6 py-2 rounded-lg text-sm"
              >
                Reset Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
