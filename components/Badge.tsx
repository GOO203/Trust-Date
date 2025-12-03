import React from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';

export const VerifiedBadge: React.FC = () => (
  <div className="inline-flex items-center gap-1 bg-blue-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
    <UserCheck size={12} />
    <span>VERIFIED</span>
  </div>
);

export const SafeBadge: React.FC = () => (
  <div className="inline-flex items-center gap-1 bg-teal-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
    <ShieldCheck size={12} />
    <span>SAFE</span>
  </div>
);