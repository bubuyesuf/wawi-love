import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { auth, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Toaster } from 'sonner';
import { Loader2 } from 'lucide-react';

// Components
import Layout from '@/src/components/Layout';
import Auth from '@/src/components/Auth';
import AdminLogin from '@/src/components/AdminLogin';
import Dashboard from '@/src/components/Dashboard';
import AdminDashboard from '@/src/components/AdminDashboard';
import AppBuilder from '@/src/components/AppBuilder';
import Home from '@/src/components/Home';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // Check if user is admin
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          const userSnap = await getDoc(userRef);
          if ((userSnap.exists() && userSnap.data().role === 'admin') || 
              currentUser.email === 'web2apkpro@gmail.com' || 
              currentUser.email === 'bubuyesuf@gmail.com') {
            setIsAdmin(true);
          } else {
            setIsAdmin(false);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${currentUser.uid}`);
          setIsAdmin(false);
        }
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-neutral-50 gap-4">
        <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 animate-pulse">
          <span className="text-white font-bold text-3xl">W</span>
        </div>
        <div className="flex items-center gap-2 text-neutral-500 font-medium">
          <Loader2 className="w-4 h-4 animate-spin" />
          Initializing Web2APK Pro...
        </div>
      </div>
    );
  }

  return (
    <Router>
      <Toaster position="top-right" richColors />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <Auth />} />
        <Route path="/admin/login" element={user && isAdmin ? <Navigate to="/admin" /> : <AdminLogin />} />

        {/* Protected User Routes */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute user={user}>
              <Layout user={user} isAdmin={isAdmin}>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/builder" 
          element={
            <ProtectedRoute user={user}>
              <Layout user={user} isAdmin={isAdmin}>
                <AppBuilder />
              </Layout>
            </ProtectedRoute>
          } 
        />

        {/* Protected Admin Routes */}
        <Route 
          path="/admin" 
          element={
            <AdminRoute user={user} isAdmin={isAdmin}>
              <Layout user={user} isAdmin={isAdmin}>
                <AdminDashboard />
              </Layout>
            </AdminRoute>
          } 
        />

        {/* Default Redirects */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

function ProtectedRoute({ user, children }: { user: any; children: React.ReactNode }) {
  const location = useLocation();
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
}

function AdminRoute({ user, isAdmin, children }: { user: any; isAdmin: boolean; children: React.ReactNode }) {
  const location = useLocation();
  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}
