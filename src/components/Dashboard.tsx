import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { db, auth, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { collection, query, where, onSnapshot, deleteDoc, doc, orderBy, getDoc } from 'firebase/firestore';
import { AppConfig, UserProfile } from '@/src/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  ExternalLink, 
  Trash2, 
  Edit, 
  Download, 
  Smartphone, 
  Globe, 
  Apple, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Search,
  Filter
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Dashboard() {
  const [apps, setApps] = useState<AppConfig[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [downloadUrls, setDownloadUrls] = useState<Record<string, string>>({});
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'apps'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const appsData = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as AppConfig[];
      setApps(appsData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'apps');
      toast.error("Failed to load your apps");
    });

    // Fetch user profile
    const fetchProfile = async () => {
      try {
        const snap = await getDoc(doc(db, 'users', auth.currentUser!.uid));
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfile);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${auth.currentUser!.uid}`);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();

    return () => unsubscribe();
  }, []);

  // Poll for build status for apps that are not completed or failed
  useEffect(() => {
    const activeApps = apps.filter(app => app.status === 'pending' || app.status === 'building');
    if (activeApps.length === 0) return;

    const pollInterval = setInterval(async () => {
      for (const app of activeApps) {
        try {
          const response = await fetch(`/api/build-status/${app.id}`);
          if (response.ok) {
            const data = await response.json();
            if (data.status === 'completed') {
              // Update Firestore status
              const { updateDoc, doc } = await import('firebase/firestore');
              try {
                await updateDoc(doc(db, 'apps', app.id), { status: 'completed' });
              } catch (error) {
                handleFirestoreError(error, OperationType.UPDATE, `apps/${app.id}`);
              }
              setDownloadUrls(prev => ({ ...prev, [app.id]: data.downloadUrl }));
              toast.success(`Build completed for ${app.name}!`);
            }
          }
        } catch (error) {
          console.error(`Error polling status for ${app.id}:`, error);
        }
      }
    }, 10000); // Poll every 10 seconds

    return () => clearInterval(pollInterval);
  }, [apps]);

  const handleDownload = async (app: AppConfig) => {
    if (downloadUrls[app.id]) {
      window.open(downloadUrls[app.id], '_blank');
      return;
    }

    try {
      const response = await fetch(`/api/build-status/${app.id}`);
      if (response.ok) {
        const data = await response.json();
        if (data.status === 'completed' && data.downloadUrl) {
          window.open(data.downloadUrl, '_blank');
          setDownloadUrls(prev => ({ ...prev, [app.id]: data.downloadUrl }));
        } else {
          toast.info("Build is still in progress. Please wait.");
        }
      }
    } catch (error) {
      console.error("Download error:", error);
      toast.error("Failed to retrieve download link");
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await deleteDoc(doc(db, 'apps', deleteId));
      toast.success('App deleted successfully');
      setDeleteId(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `apps/${deleteId}`);
      toast.error('Failed to delete app');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredApps = apps.filter(app => 
    app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    app.url.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200"><CheckCircle2 className="w-3 h-3 mr-1" /> Ready</Badge>;
      case 'building':
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200"><Loader2 className="w-3 h-3 mr-1 animate-spin" /> Building</Badge>;
      case 'failed':
        return <Badge className="bg-rose-100 text-rose-700 hover:bg-rose-100 border-rose-200"><AlertCircle className="w-3 h-3 mr-1" /> Failed</Badge>;
      default:
        return <Badge className="bg-neutral-100 text-neutral-700 hover:bg-neutral-100 border-neutral-200"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>;
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'android': return <Smartphone className="w-4 h-4" />;
      case 'ios': return <Apple className="w-4 h-4" />;
      case 'pwa': return <Globe className="w-4 h-4" />;
      default: return <Smartphone className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 flex items-center gap-3">
            My Applications
            {userProfile?.plan && (
              <Badge className={`${
                userProfile.plan === 'enterprise' ? 'bg-indigo-600' : 
                userProfile.plan === 'pro' ? 'bg-amber-600' : 'bg-neutral-600'
              } text-white uppercase text-[10px] h-5`}>
                {userProfile.plan} Plan
              </Badge>
            )}
          </h1>
          <p className="text-neutral-500 mt-1">Manage and monitor your converted web applications</p>
        </div>
        <Link to="/builder">
          <Button className="bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200">
            <Plus className="w-4 h-4 mr-2" />
            Create New App
          </Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center bg-white p-4 rounded-xl border border-neutral-200 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-3 h-4 w-4 text-neutral-400" />
          <Input 
            placeholder="Search apps by name or URL..." 
            className="pl-10 border-neutral-200 h-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button variant="outline" className="w-full sm:w-auto border-neutral-200">
          <Filter className="w-4 h-4 mr-2" />
          Filter
        </Button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          <p className="text-neutral-500 font-medium">Loading your applications...</p>
        </div>
      ) : filteredApps.length === 0 ? (
        <Card className="border-dashed border-2 border-neutral-200 bg-neutral-50/50 py-20">
          <CardContent className="flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center">
              <Smartphone className="w-8 h-8 text-neutral-400" />
            </div>
            <div className="max-w-xs">
              <h3 className="text-lg font-semibold text-neutral-900">No applications found</h3>
              <p className="text-neutral-500 mt-1">
                {searchTerm ? "No apps match your search criteria." : "You haven't created any applications yet. Start by converting your first website!"}
              </p>
            </div>
            {!searchTerm && (
              <Link to="/builder">
                <Button variant="outline" className="mt-4">
                  Get Started
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredApps.map((app) => (
            <Card key={app.id} className="group overflow-hidden border-neutral-200 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-neutral-100 flex items-center justify-center overflow-hidden border border-neutral-200">
                      {app.iconUrl ? (
                        <img src={app.iconUrl} alt={app.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <Smartphone className="w-6 h-6 text-neutral-400" />
                      )}
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold truncate max-w-[150px]">{app.name}</CardTitle>
                      <div className="flex items-center gap-2 text-xs text-neutral-500 mt-0.5">
                        {getPlatformIcon(app.platform)}
                        <span className="uppercase font-semibold tracking-wider">{app.platform}</span>
                      </div>
                    </div>
                  </div>
                  {getStatusBadge(app.status)}
                </div>
              </CardHeader>
              <CardContent className="pb-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-neutral-600 bg-neutral-50 p-2 rounded-lg border border-neutral-100">
                    <Globe className="w-4 h-4 text-neutral-400 shrink-0" />
                    <span className="truncate">{app.url}</span>
                  </div>
                  <div className="text-xs text-neutral-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Created on {new Date(app.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="bg-neutral-50/50 border-t border-neutral-100 p-4 flex justify-between items-center">
                <div className="flex gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-9 w-9 text-neutral-500 hover:text-indigo-600 hover:bg-indigo-50"
                    onClick={() => navigate(`/builder?id=${app.id}`)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-9 w-9 text-neutral-500 hover:text-rose-600 hover:bg-rose-50"
                    onClick={() => setDeleteId(app.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="h-9 border-neutral-200" asChild>
                    <a href={app.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Visit
                    </a>
                  </Button>
                  {app.status === 'completed' && (
                    <Button size="sm" className="h-9 bg-indigo-600 hover:bg-indigo-700" onClick={() => handleDownload(app)}>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  )}
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-neutral-900">Delete Application</DialogTitle>
            <DialogDescription className="text-neutral-500 pt-2">
              Are you sure you want to delete this app? This action cannot be undone and all build files will be permanently removed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex gap-3 sm:justify-end">
            <Button variant="outline" onClick={() => setDeleteId(null)} disabled={isDeleting} className="border-neutral-200">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={isDeleting} className="bg-rose-600 hover:bg-rose-700">
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete App
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
