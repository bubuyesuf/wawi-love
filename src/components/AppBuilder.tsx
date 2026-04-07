import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { db, auth, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { collection, addDoc, updateDoc, doc, getDoc, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Globe, 
  Smartphone, 
  Palette, 
  Image as ImageIcon, 
  Bell, 
  DollarSign, 
  Save, 
  ArrowRight, 
  Loader2,
  ChevronLeft,
  Info,
  Layers,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

export default function AppBuilder() {
  const [searchParams] = useSearchParams();
  const appId = searchParams.get('id');
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!appId);
  const [activeTab, setActiveTab] = useState('general');

  const [formData, setFormData] = useState({
    url: '',
    name: '',
    packageName: 'com.web2apk.myapp',
    themeColor: '#4f46e5',
    iconUrl: '',
    splashUrl: '',
    enablePush: false,
    admobAppId: '',
    admobBannerId: '',
    platform: 'android' as 'android' | 'ios' | 'pwa',
  });

  useEffect(() => {
    if (appId) {
      const fetchApp = async () => {
        try {
          const appSnap = await getDoc(doc(db, 'apps', appId));
          if (appSnap.exists()) {
            const data = appSnap.data();
            setFormData({
              url: data.url || '',
              name: data.name || '',
              packageName: data.packageName || '',
              themeColor: data.themeColor || '#4f46e5',
              iconUrl: data.iconUrl || '',
              splashUrl: data.splashUrl || '',
              enablePush: data.enablePush || false,
              admobAppId: data.admobAppId || '',
              admobBannerId: data.admobBannerId || '',
              platform: data.platform || 'android',
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `apps/${appId}`);
          toast.error("Failed to load app data");
        } finally {
          setFetching(false);
        }
      };
      fetchApp();
    }
  }, [appId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    setLoading(true);
    try {
      const appData = {
        ...formData,
        userId: auth.currentUser.uid,
        status: 'pending',
        updatedAt: serverTimestamp(),
      };

      if (appId) {
        try {
          await updateDoc(doc(db, 'apps', appId), appData);
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `apps/${appId}`);
        }
        toast.success('App configuration updated!');
      } else {
        let docRef;
        try {
          docRef = await addDoc(collection(db, 'apps'), {
            ...appData,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, 'apps');
        }
        
        if (docRef) {
          // Trigger the build process via our backend API
          try {
            const response = await fetch('/api/build', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                appId: docRef.id, 
                platform: formData.platform,
                name: formData.name,
                url: formData.url
              }),
            });
            
            if (response.ok) {
              const result = await response.json();
              toast.success(`Build process started! Job ID: ${result.jobId}`);
            } else {
              toast.error('Failed to trigger build process');
            }
          } catch (apiError) {
            console.error("API Error:", apiError);
            toast.error('Error connecting to build server');
          }
        }
      }
      navigate('/dashboard');
    } catch (error: any) {
      if (error.message && error.message.startsWith('{')) {
        // Custom error
      } else {
        console.error(error);
        toast.error(error.message || 'Failed to save app configuration');
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
        <p className="text-neutral-500 font-medium">Loading app configuration...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')} className="rounded-full">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-neutral-900">{appId ? 'Edit Application' : 'Create New App'}</h1>
          <p className="text-neutral-500 mt-1">Configure your website's transformation into a native mobile experience</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-neutral-100 p-1">
                <TabsTrigger value="general" className="data-[state=active]:bg-white">General</TabsTrigger>
                <TabsTrigger value="design" className="data-[state=active]:bg-white">Design</TabsTrigger>
                <TabsTrigger value="features" className="data-[state=active]:bg-white">Features</TabsTrigger>
                <TabsTrigger value="monetization" className="data-[state=active]:bg-white">Ads</TabsTrigger>
              </TabsList>

              <Card className="mt-6 border-neutral-200 shadow-sm">
                <TabsContent value="general" className="p-6 space-y-6 m-0">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="url">Website URL</Label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-3 h-4 w-4 text-neutral-400" />
                        <Input 
                          id="url" 
                          placeholder="https://yourwebsite.com" 
                          className="pl-10 border-neutral-200"
                          value={formData.url}
                          onChange={(e) => setFormData({...formData, url: e.target.value})}
                          required
                        />
                      </div>
                      <p className="text-xs text-neutral-500 flex items-center gap-1">
                        <Info className="w-3 h-3" />
                        Make sure your website is responsive for the best mobile experience.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">App Name</Label>
                        <Input 
                          id="name" 
                          placeholder="My Awesome App" 
                          className="border-neutral-200"
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="packageName">Package Name</Label>
                        <Input 
                          id="packageName" 
                          placeholder="com.example.app" 
                          className="border-neutral-200"
                          value={formData.packageName}
                          onChange={(e) => setFormData({...formData, packageName: e.target.value})}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="platform">Target Platform</Label>
                      <Select 
                        value={formData.platform} 
                        onValueChange={(val: any) => setFormData({...formData, platform: val})}
                      >
                        <SelectTrigger className="border-neutral-200">
                          <SelectValue placeholder="Select platform" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="android">Android (APK & AAB)</SelectItem>
                          <SelectItem value="ios">iOS (IPA)</SelectItem>
                          <SelectItem value="pwa">Progressive Web App (PWA)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex justify-end pt-6 border-t border-neutral-100">
                    <Button 
                      type="button" 
                      onClick={() => setActiveTab('design')}
                      className="bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200"
                    >
                      Next: Design
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="design" className="p-6 space-y-6 m-0">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="themeColor">Theme Color</Label>
                      <div className="flex gap-4 items-center">
                        <Input 
                          id="themeColor" 
                          type="color" 
                          className="w-16 h-10 p-1 border-neutral-200"
                          value={formData.themeColor}
                          onChange={(e) => setFormData({...formData, themeColor: e.target.value})}
                        />
                        <Input 
                          type="text" 
                          className="flex-1 border-neutral-200"
                          value={formData.themeColor}
                          onChange={(e) => setFormData({...formData, themeColor: e.target.value})}
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="iconUrl">App Icon URL (512x512 PNG)</Label>
                        <div className="relative">
                          <ImageIcon className="absolute left-3 top-3 h-4 w-4 text-neutral-400" />
                          <Input 
                            id="iconUrl" 
                            placeholder="https://example.com/icon.png" 
                            className="pl-10 border-neutral-200"
                            value={formData.iconUrl}
                            onChange={(e) => setFormData({...formData, iconUrl: e.target.value})}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="splashUrl">Splash Screen URL (1080x1920 PNG)</Label>
                        <div className="relative">
                          <ImageIcon className="absolute left-3 top-3 h-4 w-4 text-neutral-400" />
                          <Input 
                            id="splashUrl" 
                            placeholder="https://example.com/splash.png" 
                            className="pl-10 border-neutral-200"
                            value={formData.splashUrl}
                            onChange={(e) => setFormData({...formData, splashUrl: e.target.value})}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end pt-6 border-t border-neutral-100">
                    <Button 
                      type="button" 
                      onClick={() => setActiveTab('features')}
                      className="bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200"
                    >
                      Next: Features
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="features" className="p-6 space-y-6 m-0">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-xl border border-neutral-100">
                      <div className="space-y-0.5">
                        <Label className="text-base font-semibold">Push Notifications</Label>
                        <p className="text-sm text-neutral-500">Enable OneSignal or Firebase Cloud Messaging</p>
                      </div>
                      <Switch 
                        checked={formData.enablePush}
                        onCheckedChange={(val) => setFormData({...formData, enablePush: val})}
                      />
                    </div>
                    
                    <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex gap-3">
                      <Zap className="w-5 h-5 text-indigo-600 shrink-0" />
                      <div className="text-sm text-indigo-900">
                        <p className="font-semibold">White-label Option</p>
                        <p className="mt-1 opacity-80">Remove all "Web2APK" branding from your generated app. Available for Pro users.</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end pt-6 border-t border-neutral-100">
                    <Button 
                      type="button" 
                      onClick={() => setActiveTab('monetization')}
                      className="bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200"
                    >
                      Next: Monetization
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="monetization" className="p-6 space-y-6 m-0">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-5 h-5 text-emerald-600" />
                      <h3 className="font-semibold text-neutral-900">AdMob Integration</h3>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="admobAppId">AdMob App ID</Label>
                      <Input 
                        id="admobAppId" 
                        placeholder="ca-app-pub-xxxxxxxxxxxxxxxx~xxxxxxxxxx" 
                        className="border-neutral-200"
                        value={formData.admobAppId}
                        onChange={(e) => setFormData({...formData, admobAppId: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="admobBannerId">Banner Ad Unit ID</Label>
                      <Input 
                        id="admobBannerId" 
                        placeholder="ca-app-pub-xxxxxxxxxxxxxxxx/xxxxxxxxxx" 
                        className="border-neutral-200"
                        value={formData.admobBannerId}
                        onChange={(e) => setFormData({...formData, admobBannerId: e.target.value})}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Card>
            </Tabs>
          </div>

          <div className="space-y-6">
            <Card className="border-neutral-200 shadow-sm sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg">App Preview</CardTitle>
                <CardDescription>How your app will look on the device</CardDescription>
              </CardHeader>
              <CardContent className="flex justify-center pb-8">
                <div className="relative w-56 h-[440px] bg-neutral-900 rounded-[3rem] border-[6px] border-neutral-800 shadow-2xl overflow-hidden">
                  {/* Notch */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-6 bg-neutral-800 rounded-b-2xl z-20"></div>
                  
                  {/* Screen Content */}
                  <div className="absolute inset-0 bg-white flex flex-col">
                    <div className="h-12 flex items-center justify-center border-b border-neutral-100 px-4 pt-4" style={{ backgroundColor: formData.themeColor }}>
                      <span className="text-[10px] font-bold text-white truncate">{formData.name || 'My App'}</span>
                    </div>
                    <div className="flex-1 flex flex-col items-center justify-center p-4 text-center">
                      {formData.iconUrl ? (
                        <img src={formData.iconUrl} alt="Preview Icon" className="w-16 h-16 rounded-2xl shadow-md mb-4" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mb-4">
                          <Smartphone className="w-8 h-8 text-neutral-300" />
                        </div>
                      )}
                      <h4 className="text-xs font-bold text-neutral-900">{formData.name || 'App Name'}</h4>
                      <p className="text-[8px] text-neutral-400 mt-1 truncate w-full">{formData.url || 'website-url.com'}</p>
                    </div>
                    {formData.admobBannerId && (
                      <div className="h-8 bg-neutral-100 flex items-center justify-center text-[8px] text-neutral-400 border-t border-neutral-200">
                        AdMob Banner Placeholder
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex flex-col gap-3">
                <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 h-11" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      {appId ? 'Update Configuration' : 'Generate APK'}
                    </>
                  )}
                </Button>
                <p className="text-[10px] text-center text-neutral-400 px-2">
                  By clicking generate, you agree to our terms of service and automated build process.
                </p>
              </CardFooter>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
