import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Smartphone, 
  Zap, 
  ShieldCheck, 
  Globe, 
  ArrowRight, 
  CheckCircle2, 
  Layers, 
  Download,
  BarChart3,
  Bell,
  DollarSign
} from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-neutral-900 font-sans">
      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md border-b border-neutral-100 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">W</span>
            </div>
            <span className="font-bold text-xl tracking-tight">Web2APK Pro</span>
          </Link>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-neutral-600 hover:text-indigo-600 transition-colors">Features</a>
            <a href="#how-it-works" className="text-sm font-medium text-neutral-600 hover:text-indigo-600 transition-colors">How it Works</a>
            <a href="#pricing" className="text-sm font-medium text-neutral-600 hover:text-indigo-600 transition-colors">Pricing</a>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login">
              <Button variant="ghost" className="text-sm font-medium">Sign In</Button>
            </Link>
            <Link to="/login">
              <Button className="bg-indigo-600 hover:bg-indigo-700 text-sm font-medium px-6">Get Started</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-wider">
              <Zap className="w-3 h-3" />
              Instant Web-to-App Conversion
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1]">
              Turn your website into a <span className="text-indigo-600">Native App</span> in minutes.
            </h1>
            <p className="text-xl text-neutral-600 max-w-xl leading-relaxed">
              Professional Android APK, AAB, iOS IPA, and PWA generation for any responsive website. No coding required.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/login">
                <Button className="h-14 px-8 bg-indigo-600 hover:bg-indigo-700 text-lg font-bold shadow-xl shadow-indigo-200 group">
                  Start Building Now
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Button variant="outline" className="h-14 px-8 text-lg font-bold border-neutral-200">
                View Demo
              </Button>
            </div>
            <div className="flex items-center gap-6 pt-4">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-neutral-200 overflow-hidden">
                    <img src={`https://picsum.photos/seed/user${i}/100/100`} alt="User" referrerPolicy="no-referrer" />
                  </div>
                ))}
              </div>
              <p className="text-sm text-neutral-500">
                Joined by <span className="font-bold text-neutral-900">2,000+</span> developers this month
              </p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative z-10 bg-neutral-900 rounded-[3rem] p-4 border-[8px] border-neutral-800 shadow-2xl max-w-[320px] mx-auto">
              <div className="bg-white rounded-[2.2rem] h-[580px] overflow-hidden flex flex-col">
                <div className="h-14 bg-indigo-600 flex items-center justify-center pt-4">
                  <div className="w-20 h-1 bg-white/20 rounded-full"></div>
                </div>
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
                  <div className="w-24 h-24 bg-indigo-50 rounded-3xl flex items-center justify-center border border-indigo-100 shadow-inner">
                    <Smartphone className="w-12 h-12 text-indigo-600" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-bold">Your Website</h3>
                    <p className="text-xs text-neutral-400">https://your-awesome-site.com</p>
                  </div>
                  <div className="w-full h-2 bg-neutral-100 rounded-full overflow-hidden">
                    <div className="w-2/3 h-full bg-indigo-600"></div>
                  </div>
                  <p className="text-[10px] text-neutral-500 uppercase font-bold tracking-widest">Converting to APK...</p>
                </div>
                <div className="h-16 border-t border-neutral-100 flex items-center justify-around px-4">
                  <div className="w-8 h-8 rounded-full bg-neutral-50"></div>
                  <div className="w-8 h-8 rounded-full bg-neutral-50"></div>
                  <div className="w-8 h-8 rounded-full bg-neutral-50"></div>
                </div>
              </div>
            </div>
            {/* Decorative elements */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-400/10 rounded-full blur-[100px] -z-10"></div>
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-600 rounded-2xl rotate-12 flex items-center justify-center shadow-xl">
              <Download className="text-white w-12 h-12" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <h2 className="text-sm font-bold text-indigo-600 uppercase tracking-widest">Everything you need</h2>
            <h3 className="text-4xl font-extrabold text-neutral-900">Powerful features for professional apps</h3>
            <p className="text-lg text-neutral-600">We provide all the tools to make your web app feel like a premium native experience.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { 
                icon: <Smartphone className="w-6 h-6" />, 
                title: "Native WebView", 
                desc: "High-performance WebView wrapper that supports all modern web features and APIs." 
              },
              { 
                icon: <Bell className="w-6 h-6" />, 
                title: "Push Notifications", 
                desc: "Engage your users with real-time push notifications via OneSignal or Firebase." 
              },
              { 
                icon: <DollarSign className="w-6 h-6" />, 
                title: "AdMob Integration", 
                desc: "Monetize your app easily with built-in support for AdMob banner and interstitial ads." 
              },
              { 
                icon: <Zap className="w-6 h-6" />, 
                title: "Fast Builds", 
                desc: "Our automated cloud build system generates your APK and IPA files in under 5 minutes." 
              },
              { 
                icon: <ShieldCheck className="w-6 h-6" />, 
                title: "White Label", 
                desc: "Complete control over branding. No 'Web2APK' mentions in your final application." 
              },
              { 
                icon: <Globe className="w-6 h-6" />, 
                title: "PWA Support", 
                desc: "Not ready for stores? Generate a high-quality Progressive Web App with offline support." 
              }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -5 }}
                className="p-8 bg-white rounded-2xl border border-neutral-200 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all"
              >
                <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 mb-6">
                  {feature.icon}
                </div>
                <h4 className="text-xl font-bold mb-3">{feature.title}</h4>
                <p className="text-neutral-500 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-indigo-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-extrabold mb-2">50k+</div>
            <div className="text-indigo-100 text-sm font-medium uppercase tracking-widest">Apps Built</div>
          </div>
          <div>
            <div className="text-4xl font-extrabold mb-2">99.9%</div>
            <div className="text-indigo-100 text-sm font-medium uppercase tracking-widest">Uptime</div>
          </div>
          <div>
            <div className="text-4xl font-extrabold mb-2">4.9/5</div>
            <div className="text-indigo-100 text-sm font-medium uppercase tracking-widest">User Rating</div>
          </div>
          <div>
            <div className="text-4xl font-extrabold mb-2">24/7</div>
            <div className="text-indigo-100 text-sm font-medium uppercase tracking-widest">Support</div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4">
        <div className="max-w-5xl mx-auto bg-neutral-900 rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden">
          <div className="relative z-10 space-y-8">
            <h2 className="text-4xl md:text-6xl font-extrabold text-white tracking-tight">
              Ready to launch your app?
            </h2>
            <p className="text-xl text-neutral-400 max-w-2xl mx-auto">
              Join thousands of businesses that trust Web2APK Pro for their mobile presence. Start your 7-day free trial today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link to="/login">
                <Button className="h-16 px-10 bg-white text-neutral-900 hover:bg-neutral-100 text-lg font-bold rounded-2xl">
                  Create Your App
                </Button>
              </Link>
              <Button variant="outline" className="h-16 px-10 text-white border-white/20 hover:bg-white/10 text-lg font-bold rounded-2xl">
                Contact Sales
              </Button>
            </div>
          </div>
          {/* Background glow */}
          <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-indigo-600/30 rounded-full blur-[100px]"></div>
          <div className="absolute -top-20 -left-20 w-80 h-80 bg-indigo-600/20 rounded-full blur-[100px]"></div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-neutral-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="space-y-6">
              <Link to="/" className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">W</span>
                </div>
                <span className="font-bold text-xl tracking-tight">Web2APK Pro</span>
              </Link>
              <p className="text-neutral-500 text-sm leading-relaxed">
                The world's most advanced web-to-app conversion platform. Professional tools for modern businesses.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6">Product</h4>
              <ul className="space-y-4 text-sm text-neutral-500">
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Android Builder</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">iOS Builder</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">PWA Generator</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Push Notifications</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="space-y-4 text-sm text-neutral-500">
                <li><a href="#" className="hover:text-indigo-600 transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Support</h4>
              <ul className="space-y-4 text-sm text-neutral-500">
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">API Reference</a></li>
                <li><a href="#" className="hover:text-indigo-600 transition-colors">Community</a></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-neutral-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-neutral-400 text-xs">© 2026 Web2APK Pro. All rights reserved.</p>
            <div className="flex gap-6">
              <div className="w-5 h-5 bg-neutral-100 rounded"></div>
              <div className="w-5 h-5 bg-neutral-100 rounded"></div>
              <div className="w-5 h-5 bg-neutral-100 rounded"></div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
