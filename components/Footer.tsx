'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Github, Twitter, Linkedin, Mail, Shield, BookOpen, Swords, Trophy, BookMarked } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  const platformLinks = [
    { name: 'Labs', href: '/labs', icon: Swords },
    { name: 'Learning Paths', href: '/learning-paths', icon: BookOpen },
    { name: 'Write-ups', href: '/writeups', icon: BookMarked },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy },
  ];

  const resourceLinks = [
    { name: 'EVTX-ATTACK-SAMPLES', href: 'https://github.com/sbousseaden/EVTX-ATTACK-SAMPLES', external: true },
    { name: 'CyberDefenders', href: 'https://cyberdefenders.org', external: true },
    { name: 'BlueTeamLabs', href: 'https://blueteamlabs.online', external: true },
  ];

  const legalLinks = [
    { name: 'Terms of Service', href: '/legal/terms' },
    { name: 'Privacy Policy', href: '/legal/privacy' },
  ];

  const socialLinks = [
    { name: 'GitHub', icon: Github, href: '#' },
    { name: 'Twitter', icon: Twitter, href: '#' },
    { name: 'LinkedIn', icon: Linkedin, href: '#' },
  ];

  return (
    <footer className="bg-cyber-darker border-t border-cyber-blue/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative w-10 h-10 transition-transform group-hover:scale-110">
                <Image src="/logo-blue.png" alt="BlueGuard Logo" fill className="object-contain" />
              </div>
              <span className="text-xl font-bold gradient-text-blue">BlueGuard</span>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed">
              Master defensive cybersecurity through hands-on Blue Team labs. Digital forensics, threat hunting, and incident response training.
            </p>
            <div className="flex items-center gap-2 text-cyber-blue">
              <Shield className="w-4 h-4" />
              <span className="text-sm font-medium">Defend. Detect. Respond.</span>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Platform</h3>
            <ul className="space-y-2.5">
              {platformLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.name}>
                    <Link href={link.href} className="flex items-center gap-2 text-slate-400 hover:text-cyber-blue transition-colors text-sm">
                      <Icon className="w-3.5 h-3.5" />
                      {link.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Resources</h3>
            <ul className="space-y-2.5">
              {resourceLinks.map((link) => (
                <li key={link.name}>
                  <a 
                    href={link.href} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-slate-400 hover:text-cyber-blue transition-colors text-sm"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
              {legalLinks.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} className="text-slate-400 hover:text-cyber-blue transition-colors text-sm">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Connect</h3>
            <div className="space-y-3 mb-4">
              <a 
                href="mailto:support@blueguard.io" 
                className="flex items-center gap-2 text-slate-400 hover:text-cyber-blue transition-colors text-sm"
              >
                <Mail className="w-4 h-4" />
                <span>support@blueguard.io</span>
              </a>
            </div>
            
            <div className="flex gap-2">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a 
                    key={social.name} 
                    href={social.href} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="w-9 h-9 bg-cyber-panel hover:bg-cyber-blue/20 rounded-lg flex items-center justify-center transition-all group border border-cyber-border"
                    aria-label={social.name}
                  >
                    <Icon className="w-4 h-4 text-slate-400 group-hover:text-cyber-blue transition-colors" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-cyber-border">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-500 text-sm">
              &copy; {currentYear} BlueGuard. All rights reserved.
            </p>
            <p className="text-slate-600 text-xs">
              Built for the cybersecurity community
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
