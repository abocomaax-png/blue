'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { getAllLabs, getWriteUpsByLab, Lab, WriteUp, getUserProfile } from '@/lib/firestore';
import Image from 'next/image';
import { 
  BookOpen, 
  Search, 
  Filter, 
  FileText, 
  ThumbsUp, 
  ChevronDown, 
  ChevronRight,
  Lock,
  CheckCircle,
  Clock,
  Award,
  User,
  ArrowRight
} from 'lucide-react';

const LAB_TYPE_IMAGES: Record<string, string> = {
  'evtx-analysis': '/lab-evtx.jpg',
  'memory-forensics': '/lab-memory.jpg',
  'network-pcap': '/lab-pcap.jpg',
  'splunk-hunt': '/lab-splunk.jpg',
};

export default function WriteUpsPage() {
  const router = useRouter();
  const [labs, setLabs] = useState<Lab[]>([]);
  const [writeUpsMap, setWriteUpsMap] = useState<Record<string, WriteUp[]>>({});
  const [solvedLabs, setSolvedLabs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedLab, setExpandedLab] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'solved' | 'unsolved'>('all');

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      try {
        const allLabs = await getAllLabs();
        // Only show labs that have write-ups
        const labsWithWriteups: Lab[] = [];
        const writeUpsData: Record<string, WriteUp[]> = {};
        
        for (const lab of allLabs) {
          const writeUps = await getWriteUpsByLab(lab.id);
          if (writeUps.length > 0) {
            labsWithWriteups.push(lab);
            writeUpsData[lab.id] = writeUps;
          }
        }
        
        setLabs(labsWithWriteups);
        setWriteUpsMap(writeUpsData);
        
        if (currentUser) {
          const profile = await getUserProfile(currentUser.uid);
          if (profile) {
            setSolvedLabs(profile.solvedLabs);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const filteredLabs = labs.filter(lab => {
    const matchesSearch = !searchQuery || 
      lab.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lab.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    const isSolved = solvedLabs.includes(lab.id);
    
    if (filter === 'solved') return matchesSearch && isSolved;
    if (filter === 'unsolved') return matchesSearch && !isSolved;
    return matchesSearch;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cyber-darker">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyber-blue" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 pt-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Hero */}
        <div className="relative h-48 rounded-2xl overflow-hidden mb-10">
          <Image src="/writeups-hero.jpg" alt="Write-ups" fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-cyber-darker via-cyber-darker/70 to-transparent" />
          <div className="absolute bottom-6 left-6">
            <span className="text-cyber-blue text-sm font-semibold uppercase tracking-wider">Knowledge Base</span>
            <h1 className="text-3xl font-bold text-white mt-1">Write-ups</h1>
            <p className="text-slate-400 text-sm mt-1">Learn from official and community solutions</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search labs with write-ups..."
              className="w-full bg-cyber-panel border border-cyber-border rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-cyber-blue transition-all"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'solved', 'unsolved'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-3 rounded-xl text-sm font-medium border transition-all ${
                  filter === f
                    ? 'bg-cyber-blue/10 border-cyber-blue/30 text-cyber-blue'
                    : 'bg-cyber-panel border-cyber-border text-slate-400 hover:text-white'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Write-ups List */}
        {filteredLabs.length === 0 ? (
          <div className="text-center py-20 glass-panel rounded-2xl">
            <BookOpen className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">
              {searchQuery ? 'No Results Found' : 'No Write-ups Yet'}
            </h3>
            <p className="text-slate-400">
              {searchQuery ? 'Try adjusting your search' : 'Write-ups will appear here once they are published'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredLabs.map((lab) => {
              const isSolved = solvedLabs.includes(lab.id);
              const writeUps = writeUpsMap[lab.id] || [];
              const isExpanded = expandedLab === lab.id;
              const typeImage = LAB_TYPE_IMAGES[lab.labType] || '/lab-evtx.jpg';
              
              return (
                <div
                  key={lab.id}
                  className="glass-panel rounded-xl overflow-hidden border border-cyber-border hover:border-cyber-blue/20 transition-all"
                >
                  {/* Lab Header */}
                  <button
                    onClick={() => isSolved && setExpandedLab(isExpanded ? null : lab.id)}
                    className="w-full flex items-center gap-4 p-5 text-left"
                  >
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                      <Image src={typeImage} alt={lab.title} fill className="object-cover" />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`font-semibold truncate ${isSolved ? 'text-white' : 'text-slate-500'}`}>
                          {lab.title}
                        </h3>
                        {!isSolved && (
                          <Lock className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                        )}
                        {isSolved && (
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span>{lab.category}</span>
                        <span>{lab.points} pts</span>
                        <span className="flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          {writeUps.length} write-up{writeUps.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>

                    <div className="flex-shrink-0">
                      {isSolved ? (
                        isExpanded ? (
                          <ChevronDown className="w-5 h-5 text-cyber-blue" />
                        ) : (
                          <ChevronRight className="w-5 h-5 text-slate-500" />
                        )
                      ) : (
                        <span className="text-xs text-slate-500 bg-cyber-darker px-2 py-1 rounded">
                          Solve to unlock
                        </span>
                      )}
                    </div>
                  </button>

                  {/* Write-ups Content */}
                  {isExpanded && isSolved && (
                    <div className="border-t border-cyber-border px-5 pb-5">
                      <div className="space-y-4 mt-4">
                        {writeUps.map((writeUp) => (
                          <article key={writeUp.id} className="bg-cyber-darker rounded-xl p-5">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <h4 className="font-semibold text-white">{writeUp.title}</h4>
                                  {writeUp.isOfficial && (
                                    <span className="px-2 py-0.5 rounded-full bg-cyber-blue/10 text-cyber-blue text-xs border border-cyber-blue/20">
                                      Official
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-3 text-xs text-slate-500">
                                  <span className="flex items-center gap-1">
                                    <User className="w-3 h-3" />
                                    {writeUp.userName}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <ThumbsUp className="w-3 h-3" />
                                    {writeUp.likes || 0}
                                  </span>
                                </div>
                              </div>
                            </div>
                            
                            <div className="prose prose-invert prose-sm max-w-none">
                              <div className="text-slate-300 whitespace-pre-line text-sm leading-relaxed">
                                {writeUp.content}
                              </div>
                            </div>
                          </article>
                        ))}
                      </div>
                      
                      {/* Go to Lab */}
                      <div className="mt-4 pt-4 border-t border-cyber-border">
                        <button
                          onClick={() => router.push(`/labs/${lab.id}`)}
                          className="text-sm text-cyber-blue hover:text-cyber-cyan transition-colors flex items-center gap-1"
                        >
                          Go to Lab
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
