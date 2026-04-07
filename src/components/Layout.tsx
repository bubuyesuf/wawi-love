import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth } from '@/src/lib/firebase';
import { signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, PlusCircle, Settings, LogOut, ShieldCheck } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  user: any;
  isAdmin?: boolean;
}

export default function Layout({ children, user, isAdmin }: LayoutProps) {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex flex-col">
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">W</span>
              </div>
              <span className="font-bold text-xl tracking-tight text-neutral-900">Web2APK Pro</span>
            </Link>
            
            <nav className="hidden md:flex items-center gap-1">
              <Link to="/dashboard">
                <Button variant="ghost" className="flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Button>
              </Link>
              <Link to="/builder">
                <Button variant="ghost" className="flex items-center gap-2">
                  <PlusCircle className="w-4 h-4" />
                  New App
                </Button>
              </Link>
              {isAdmin && (
                <Link to="/admin">
                  <Button variant="ghost" className="flex items-center gap-2 text-indigo-600">
                    <ShieldCheck className="w-4 h-4" />
                    Admin
                  </Button>
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end mr-2">
              <span className="text-sm font-medium text-neutral-900">{user?.email}</span>
              <span className="text-xs text-neutral-500">{isAdmin ? 'Administrator' : 'User'}</span>
            </div>
            <Button variant="outline" size="icon" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {children}
      </main>

      <footer className="bg-white border-t border-neutral-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-neutral-500 text-sm">© 2026 Web2APK Pro. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="#" className="text-neutral-400 hover:text-neutral-600 text-sm">Terms</Link>
            <Link to="#" className="text-neutral-400 hover:text-neutral-600 text-sm">Privacy</Link>
            <Link to="#" className="text-neutral-400 hover:text-neutral-600 text-sm">Support</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
