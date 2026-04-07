import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { collection, query, onSnapshot, orderBy, limit, getDocs, doc, deleteDoc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { AppConfig, UserProfile } from '@/src/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Users, 
  Smartphone, 
  Zap, 
  TrendingUp, 
  Search, 
  Trash2, 
  MoreVertical, 
  ExternalLink, 
  ShieldCheck,
  Loader2,
  Calendar,
  Mail,
  Activity,
  Plus,
  Edit2
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminDashboard() {
  const [apps, setApps] = useState<AppConfig[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalApps: 0,
    activeBuilds: 0,
    completedBuilds: 0
  });
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPlan, setNewUserPlan] = useState<'free' | 'pro' | 'enterprise'>('free');
  const [isSubmittingUser, setIsSubmittingUser] = useState(false);

  useEffect(() => {
    // Fetch all apps
    const appsQuery = query(collection(db, 'apps'), orderBy('createdAt', 'desc'));
    const unsubscribeApps = onSnapshot(appsQuery, (snapshot) => {
      const appsData = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as AppConfig[];
      setApps(appsData);
      
      // Update stats
      setStats(prev => ({
        ...prev,
        totalApps: appsData.length,
        activeBuilds: appsData.filter(a => a.status === 'building').length,
        completedBuilds: appsData.filter(a => a.status === 'completed').length
      }));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'apps');
    });

    // Fetch all users
    const usersQuery = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribeUsers = onSnapshot(usersQuery, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({
        ...doc.data(),
        uid: doc.id
      })) as UserProfile[];
      setUsers(usersData);
      
      setStats(prev => ({
        ...prev,
        totalUsers: usersData.length
      }));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
    });

    return () => {
      unsubscribeApps();
      unsubscribeUsers();
    };
  }, []);

  const handleDeleteApp = async () => {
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

  const handleUpdatePlan = async (userId: string, newPlan: string) => {
    try {
      await updateDoc(doc(db, 'users', userId), { plan: newPlan });
      toast.success('User plan updated');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
      toast.error('Failed to update plan');
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserEmail) return;
    setIsSubmittingUser(true);
    try {
      // We use the email as a temporary UID if they haven't signed up yet
      // Or we can just use a random ID. Let's use a random ID.
      const tempUid = `temp_${Date.now()}`;
      await setDoc(doc(db, 'users', tempUid), {
        uid: tempUid,
        email: newUserEmail,
        role: 'user',
        plan: newUserPlan,
        createdAt: serverTimestamp()
      });
      toast.success('User profile created! They will inherit this plan when they sign up.');
      setIsAddingUser(false);
      setNewUserEmail('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'users');
      toast.error('Failed to add user');
    } finally {
      setIsSubmittingUser(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        <p className="text-neutral-500 font-medium">Loading admin console...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-indigo-600" />
            Platform Overview
          </h1>
          <p className="text-neutral-500 mt-1">Monitor system-wide activity and manage platform resources</p>
        </div>
        <Button onClick={() => setIsAddingUser(true)} className="bg-indigo-600 hover:bg-indigo-700 h-11">
          <Plus className="w-4 h-4 mr-2" />
          Add User
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-neutral-200 shadow-sm bg-white hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-neutral-500">Total Users</CardTitle>
            <Users className="w-4 h-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
            <p className="text-xs text-emerald-600 flex items-center gap-1 mt-1">
              <TrendingUp className="w-3 h-3" />
              +12% from last month
            </p>
          </CardContent>
        </Card>
        <Card className="border-neutral-200 shadow-sm bg-white hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-neutral-500">Total Apps</CardTitle>
            <Smartphone className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalApps}</div>
            <p className="text-xs text-neutral-500 mt-1">Across all platforms</p>
          </CardContent>
        </Card>
        <Card className="border-neutral-200 shadow-sm bg-white hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-neutral-500">Active Builds</CardTitle>
            <Zap className="w-4 h-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeBuilds}</div>
            <p className="text-xs text-amber-600 mt-1">Currently in queue</p>
          </CardContent>
        </Card>
        <Card className="border-neutral-200 shadow-sm bg-white hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-neutral-500">Completed</CardTitle>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completedBuilds}</div>
            <p className="text-xs text-emerald-600 mt-1">Successful conversions</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-neutral-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between border-b border-neutral-100 pb-4">
            <div>
              <CardTitle className="text-xl font-bold">Recent Applications</CardTitle>
              <CardDescription>View all apps created on the platform</CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-400" />
              <Input placeholder="Search apps..." className="pl-10 h-9 border-neutral-200" />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-neutral-50/50">
                <TableRow>
                  <TableHead className="w-[200px]">App Name</TableHead>
                  <TableHead>Platform</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created At</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {apps.map((app) => (
                  <TableRow key={app.id} className="hover:bg-neutral-50/50">
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-neutral-100 flex items-center justify-center overflow-hidden border border-neutral-200 shrink-0">
                          {app.iconUrl ? <img src={app.iconUrl} alt="" className="w-full h-full object-cover" /> : <Smartphone className="w-4 h-4 text-neutral-400" />}
                        </div>
                        <div className="truncate max-w-[150px]">
                          <div className="font-bold text-neutral-900">{app.name}</div>
                          <div className="text-[10px] text-neutral-500 truncate">{app.url}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="uppercase text-[10px] font-bold tracking-wider border-neutral-200">
                        {app.platform}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${
                          app.status === 'completed' ? 'bg-emerald-500' : 
                          app.status === 'building' ? 'bg-blue-500 animate-pulse' : 
                          app.status === 'failed' ? 'bg-rose-500' : 'bg-neutral-300'
                        }`} />
                        <span className="text-xs font-medium capitalize text-neutral-600">{app.status}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-neutral-500">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400 hover:text-indigo-600" asChild>
                          <a href={app.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-4 h-4" /></a>
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-neutral-400 hover:text-rose-600"
                          onClick={() => setDeleteId(app.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-neutral-200 shadow-sm">
          <CardHeader className="border-b border-neutral-100 pb-4">
            <CardTitle className="text-xl font-bold">Recent Users</CardTitle>
            <CardDescription>Latest platform registrations</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-neutral-100">
              {users.map((user) => (
                <div key={user.uid} className="p-4 flex items-center justify-between hover:bg-neutral-50/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center border border-indigo-200">
                      <Mail className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-neutral-900 truncate max-w-[150px]">{user.email}</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Badge className={`${user.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-neutral-100 text-neutral-700'} text-[9px] h-4 px-1.5`}>
                          {user.role}
                        </Badge>
                        <Select 
                          defaultValue={user.plan || 'free'} 
                          onValueChange={(val) => handleUpdatePlan(user.uid, val)}
                        >
                          <SelectTrigger className="h-5 text-[9px] px-1.5 py-0 border-neutral-200 bg-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="free">Free</SelectItem>
                            <SelectItem value="pro">Pro</SelectItem>
                            <SelectItem value="enterprise">Enterprise</SelectItem>
                          </SelectContent>
                        </Select>
                        <span className="text-[10px] text-neutral-400 flex items-center gap-1">
                          <Calendar className="w-2.5 h-2.5" />
                          {new Date(user.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-neutral-400">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
          <div className="p-4 border-t border-neutral-100 bg-neutral-50/50">
            <Button variant="outline" className="w-full text-xs h-9 border-neutral-200">View All Users</Button>
          </div>
        </Card>
      </div>

      <Dialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-neutral-900">Admin: Delete App</DialogTitle>
            <DialogDescription className="text-neutral-500 pt-2">
              You are about to delete an application as an administrator. This will permanently remove the app from the user's dashboard and the database.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6 flex gap-3 sm:justify-end">
            <Button variant="outline" onClick={() => setDeleteId(null)} disabled={isDeleting} className="border-neutral-200">
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteApp} disabled={isDeleting} className="bg-rose-600 hover:bg-rose-700">
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Confirm Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddingUser} onOpenChange={setIsAddingUser}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-neutral-900">Add New User</DialogTitle>
            <DialogDescription className="text-neutral-500 pt-2">
              Create a pre-registered user profile. The user will inherit this plan when they sign up with this email.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddUser} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="user-email">Email Address</Label>
              <Input 
                id="user-email" 
                type="email" 
                placeholder="user@example.com" 
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="user-plan">Assigned Plan</Label>
              <Select 
                value={newUserPlan} 
                onValueChange={(val: any) => setNewUserPlan(val)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select plan" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="pro">Pro</SelectItem>
                  <SelectItem value="enterprise">Enterprise</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <DialogFooter className="mt-6 flex gap-3 sm:justify-end">
              <Button type="button" variant="outline" onClick={() => setIsAddingUser(false)} disabled={isSubmittingUser}>
                Cancel
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700" disabled={isSubmittingUser}>
                {isSubmittingUser ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adding...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-2" />
                    Add User
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
