'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Shield, LayoutDashboard, MessageSquare, FileText, Bell } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navLinks = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Q&A Assistant', href: '/qa', icon: MessageSquare },
  { name: 'GSTR-3B Generator', href: '/generator', icon: FileText },
  { name: 'Reminders', href: '/reminders', icon: Bell },
];

const Navbar = () => {
  const pathname = usePathname();

  return (
    <nav className="bg-[#0f172a] text-white h-16 flex items-center justify-between px-6 sticky top-0 z-50 shadow-md">
      <div className="flex items-center gap-2">
        <Shield className="text-blue-500 w-8 h-8" />
        <span className="text-xl font-bold tracking-tight">Mehta & Associates</span>
      </div>

      <div className="hidden md:flex items-center gap-8">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.name}
              href={link.href}
              className={cn(
                "flex items-center gap-2 text-sm font-medium transition-colors hover:text-blue-400",
                isActive ? "text-blue-400 border-b-2 border-blue-400 pb-1" : "text-slate-300"
              )}
            >
              <Icon size={18} />
              {link.name}
            </Link>
          );
        })}
      </div>

      <div className="flex items-center gap-4">
        <div className="bg-slate-800 p-2 rounded-full cursor-pointer hover:bg-slate-700 transition-colors">
          <Bell size={20} className="text-slate-300" />
        </div>
        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-lg">
          MA
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
