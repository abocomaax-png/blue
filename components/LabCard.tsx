import Link from 'next/link';
import { Lab, LabDifficulty, LabType } from '@/lib/firestore';
import { Award, Users, CheckCircle, Lock, Clock, FileText } from 'lucide-react';
import Image from 'next/image';

interface LabCardProps {
  lab: Lab;
  isSolved?: boolean;
}

const DIFFICULTY_CONFIG: Record<LabDifficulty, { text: string; className: string }> = {
  beginner: { 
    text: 'Beginner', 
    className: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20' 
  },
  intermediate: { 
    text: 'Intermediate', 
    className: 'text-blue-400 bg-blue-400/10 border-blue-400/20' 
  },
  advanced: { 
    text: 'Advanced', 
    className: 'text-amber-400 bg-amber-400/10 border-amber-400/20' 
  },
  expert: { 
    text: 'Expert', 
    className: 'text-red-400 bg-red-400/10 border-red-400/20' 
  },
};

const LAB_TYPE_IMAGES: Record<string, string> = {
  'evtx-analysis': '/lab-evtx.jpg',
  'memory-forensics': '/lab-memory.jpg',
  'network-pcap': '/lab-pcap.jpg',
  'splunk-hunt': '/lab-splunk.jpg',
};

const LAB_TYPE_LABELS: Record<string, string> = {
  'evtx-analysis': 'EVTX',
  'memory-forensics': 'Memory',
  'network-pcap': 'PCAP',
  'splunk-hunt': 'SIEM',
  'malware-analysis': 'Malware',
  'disk-forensics': 'Disk',
};

export default function LabCard({ lab, isSolved = false }: LabCardProps) {
  const difficulty = DIFFICULTY_CONFIG[lab.difficulty] || DIFFICULTY_CONFIG.beginner;
  const typeImage = LAB_TYPE_IMAGES[lab.labType] || '/lab-evtx.jpg';
  const typeLabel = LAB_TYPE_LABELS[lab.labType] || lab.labType;

  return (
    <Link href={`/labs/${lab.id}`}>
      <div className="group relative bg-cyber-panel border border-cyber-border rounded-xl overflow-hidden hover:border-cyber-blue/30 transition-all duration-300 card-hover">
        {/* Image Header */}
        <div className="relative h-40 overflow-hidden">
          <Image
            src={typeImage}
            alt={lab.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cyber-panel via-cyber-panel/60 to-transparent" />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-2">
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${difficulty.className}`}>
              {difficulty.text}
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-cyber-blue/20 border border-cyber-blue/30 text-cyber-blue font-medium">
              {typeLabel}
            </span>
          </div>

          {/* Solved Badge */}
          {isSolved && (
            <div className="absolute top-3 right-3">
              <div className="flex items-center gap-1 bg-emerald-500/20 border border-emerald-500/30 rounded-full px-2.5 py-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-xs text-emerald-400 font-medium">Solved</span>
              </div>
            </div>
          )}

          {/* Locked Badge */}
          {lab.isLocked && (
            <div className="absolute top-3 right-3">
              <div className="flex items-center gap-1 bg-slate-500/20 border border-slate-500/30 rounded-full px-2.5 py-1">
                <Lock className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-xs text-slate-400 font-medium">Locked</span>
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5">
          {/* Category */}
          <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-2">
            {lab.category}
          </p>

          {/* Title */}
          <h3 className="text-lg font-bold text-white mb-2 group-hover:text-cyber-blue transition-colors line-clamp-1">
            {lab.title}
          </h3>

          {/* Description */}
          <p className="text-slate-400 text-sm mb-4 line-clamp-2 leading-relaxed">
            {lab.description}
          </p>

          {/* Meta */}
          <div className="flex items-center justify-between pt-4 border-t border-cyber-border">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 text-slate-400 text-sm">
                <Award className="w-4 h-4 text-cyber-blue" />
                <span>{lab.points} pts</span>
              </div>
              {lab.estimatedTime && (
                <div className="flex items-center gap-1 text-slate-500 text-sm">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{lab.estimatedTime}</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 text-slate-500 text-sm">
              <Users className="w-3.5 h-3.5" />
              <span>{lab.solveCount || 0}</span>
            </div>
          </div>

          {/* Tags */}
          {lab.tags && lab.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {lab.tags.slice(0, 3).map((tag) => (
                <span key={tag} className="text-xs px-2 py-0.5 rounded bg-cyber-darker text-slate-500 border border-cyber-border">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
