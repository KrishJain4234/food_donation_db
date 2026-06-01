"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { Button } from "./ui/button";
import { LayoutDashboard, Package, Truck, Users, BarChart3, LogOut, Menu } from "lucide-react";
import { useState } from "react";

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: string;
  userName: string;
  userEmail: string;
}

export function DashboardLayout({ children, role, userName, userEmail }: DashboardLayoutProps) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const getLinks = () => {
    switch(role) {
      case 'ADMIN':
        return [
          { href: '/admin', label: 'Overview', icon: LayoutDashboard },
          { href: '/admin/donations', label: 'All Donations', icon: Package },
          { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
        ];
      case 'DONOR':
        return [
          { href: '/donor', label: 'My Donations', icon: Package },
          { href: '/donor/create', label: 'Donate Food', icon: LayoutDashboard },
        ];
      case 'VOLUNTEER':
        return [
          { href: '/volunteer', label: 'Available Pickups', icon: LayoutDashboard },
          { href: '/volunteer/deliveries', label: 'My Deliveries', icon: Truck },
        ];
      case 'RECEIVER':
        return [
          { href: '/receiver', label: 'Incoming Food', icon: LayoutDashboard },
          { href: '/receiver/history', label: 'History', icon: Package },
        ];
      default: return [];
    }
  };

  const links = getLinks();

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      <div className="md:hidden border-b-4 border-black p-4 flex justify-between items-center bg-primary">
        <span className="text-xl font-black">FoodShare</span>
        <Button variant="ghost" className="border-2 border-black" onClick={() => setIsMobileOpen(!isMobileOpen)}>
          <Menu />
        </Button>
      </div>

      <aside className={`
        ${isMobileOpen ? 'block' : 'hidden'} 
        md:block w-full md:w-64 border-r-4 border-b-4 md:border-b-0 border-black bg-white flex-shrink-0
      `}>
        <div className="h-full flex flex-col">
          <div className="hidden md:flex h-20 items-center px-6 border-b-4 border-black bg-primary">
            <span className="text-2xl font-black">FoodShare</span>
          </div>
          
          <div className="p-6 flex-1 flex flex-col gap-4">
            <div className="mb-6">
              <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">Role</p>
              <div className="inline-block px-3 py-1 bg-accent text-white border-2 border-black font-black mt-1">
                {role}
              </div>
            </div>

            <nav className="flex-1 space-y-2">
              {links.map((link) => {
                const isActive = pathname === link.href;
                const Icon = link.icon;
                return (
                  <Link key={link.href} href={link.href} className={`
                    flex items-center gap-3 px-4 py-3 rounded border-2 border-black font-bold transition-all
                    ${isActive ? 'bg-secondary text-white shadow-[4px_4px_0px_0px_#111] translate-x-[-2px] translate-y-[-2px]' : 'hover:bg-muted bg-white'}
                  `}>
                    <Icon className="w-5 h-5" />
                    {link.label}
                  </Link>
                )
              })}
            </nav>

            <div className="pt-6 border-t-4 border-black mt-auto">
              <div className="mb-4">
                <p className="font-bold truncate">{userName}</p>
                <p className="text-sm font-semibold text-muted-foreground truncate">{userEmail}</p>
              </div>
              <Button 
                variant="outline" 
                className="w-full neo-brutalist flex items-center gap-2 justify-center font-bold bg-white hover:bg-destructive hover:text-white"
                onClick={() => signOut({ callbackUrl: '/' })}
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-4 md:p-8 bg-[#fdfbf7]">
        {children}
      </main>
    </div>
  );
}
