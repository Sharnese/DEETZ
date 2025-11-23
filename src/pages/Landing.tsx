import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Link } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import PrivacyPolicy from '@/components/PrivacyPolicy';
import PrivacyPolicyComplete from '@/components/PrivacyPolicyComplete';
import TermsOfUse from '@/components/TermsOfUse';
import { MapPin, Calendar, Users } from 'lucide-react';

const Landing = () => {
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 text-slate-900 font-sans">
      {/* Clean header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-24">
            <div className="flex items-center">
              <Logo size="md" />
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="#" className="text-slate-700 hover:text-primary transition-colors font-medium">Home</a>
              <a href="#features" className="text-slate-700 hover:text-primary transition-colors font-medium">Features</a>
              <a href="#events" className="text-slate-700 hover:text-primary transition-colors font-medium">Events</a>
              <a href="#contact" className="text-slate-700 hover:text-primary transition-colors font-medium">Contact</a>
            </nav>
            <div className="flex space-x-3">
              <Link to="/app">
                <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white font-medium">Login</Button>
              </Link>
              <Link to="/app">
                <Button className="bg-primary hover:bg-primary/90 text-white font-medium shadow-lg">Sign Up</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero section */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="mb-8">
            <Logo size="xxl" className="mx-auto mb-8 drop-shadow-sm" />
          </div>
          <h1 className="text-6xl md:text-7xl font-black text-slate-900 mb-6 leading-tight font-display">
            All the Deetz
          </h1>
          <h2 className="text-4xl md:text-5xl font-bold mb-8 text-slate-700 font-display">
            in One Place
          </h2>
          <p className="text-2xl text-slate-600 mb-12 font-light">Plan it. Share it. Track it.</p>
          <Link to="/app">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-white px-12 py-6 text-xl rounded-full shadow-xl transform hover:scale-105 transition-all duration-300 font-semibold">
              Get Started Free ✨
            </Button>
          </Link>
        </div>
      </section>

      {/* Check Out Events Near You section */}
      <section id="events" className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-5xl font-black text-white mb-8 font-display">Check Out Events Near You</h2>
          <p className="text-xl text-blue-100 mb-12 max-w-3xl mx-auto">
            Discover amazing events happening in your area. From concerts to community gatherings, 
            find your next adventure with Deetz.
          </p>
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-white">
              <MapPin className="h-12 w-12 mx-auto mb-4 text-blue-200" />
              <h3 className="text-xl font-bold mb-2">Local Events</h3>
              <p className="text-blue-100">Find events happening right in your neighborhood</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-white">
              <Calendar className="h-12 w-12 mx-auto mb-4 text-blue-200" />
              <h3 className="text-xl font-bold mb-2">This Weekend</h3>
              <p className="text-blue-100">Discover what's happening this weekend near you</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-white">
              <Users className="h-12 w-12 mx-auto mb-4 text-blue-200" />
              <h3 className="text-xl font-bold mb-2">Community</h3>
              <p className="text-blue-100">Connect with your local community through events</p>
            </div>
          </div>
          <Link to="/public-events">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-blue-50 px-12 py-6 text-xl rounded-full shadow-xl transform hover:scale-105 transition-all duration-300 font-semibold">
              Browse Public Events 🎉
            </Button>
          </Link>
        </div>
      </section>

      {/* Features section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-5xl font-black text-center text-slate-900 mb-8 font-display">What You Can Do with Deetz</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16">
            {[
              { title: 'Create Events with Ease', desc: 'Plan your event from start to finish. Set the title, date, and description — and choose whether to make it public or keep it private for invited guests.' },
              { title: 'Add Activities to Your Itinerary', desc: 'Break your event into detailed activities, each with its own time, location, dress code, and notes. Deetz helps you organize it all.' },
              { title: 'Let AI Do the Planning', desc: 'Just tell Deetz what your event is about, and AI will auto-fill your itinerary — from event details to individual activities. Save time and let smart planning take over.' },
              { title: 'Invite Friends or Share with the World', desc: 'Send invites to users by username or share a custom link. Public events are instantly discoverable by all Deetz users.' },
              { title: 'Track RSVPs in Real Time', desc: 'Your guests can RSVP as Coming, Maybe, or Not Coming. See responses instantly, without the back-and-forth.' },
              { title: 'Browse Public Events', desc: 'Explore events created by the Deetz community. Tap into something new by browsing public events by location, vibe, or hashtag.' }
            ].map((feature, index) => (
              <div key={index} className="bg-slate-50 p-8 rounded-2xl border border-slate-200 hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                <div className="text-3xl mb-6 text-center text-green-600">✓</div>
                <h3 className="font-bold mb-4 text-slate-900 text-xl text-center font-display">{feature.title}</h3>
                <p className="text-slate-600 text-center leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-6">
                <Logo size="md" className="filter brightness-0 invert" />
              </div>
              <p className="text-slate-300 text-lg">Plan it. Share it. Track it.</p>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-xl font-display">Company</h4>
              <ul className="space-y-3 text-slate-300">
                <li><a href="#about" className="hover:text-white transition-colors text-lg">About</a></li>
                <li><a href="#contact" className="hover:text-white transition-colors text-lg">Contact</a></li>
                <li><button onClick={() => setShowPrivacy(true)} className="hover:text-white transition-colors text-lg text-left">Privacy Policy</button></li>
                <li><button onClick={() => setShowTerms(true)} className="hover:text-white transition-colors text-lg text-left">Terms of Use</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-xl font-display">Download</h4>
              <div className="space-y-3">
                <div className="text-slate-300 cursor-pointer hover:text-white transition-colors text-lg">iOS App Store</div>
                <div className="text-slate-300 cursor-pointer hover:text-white transition-colors text-lg">Google Play</div>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-6 text-xl font-display">Connect</h4>
              <p className="text-slate-300 text-lg">Follow us for updates and tips</p>
            </div>
          </div>
          <div className="border-t border-slate-700 mt-12 pt-8 text-center text-slate-400">
            <p className="text-lg">&copy; 2025 Deetz. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Privacy Policy Modal */}
      <Dialog open={showPrivacy} onOpenChange={setShowPrivacy}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="sr-only">Privacy Policy</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col h-full">
            <PrivacyPolicy />
            <PrivacyPolicyComplete />
          </div>
        </DialogContent>
      </Dialog>

      {/* Terms of Use Modal */}
      <Dialog open={showTerms} onOpenChange={setShowTerms}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="sr-only">Terms of Use</DialogTitle>
          </DialogHeader>
          <TermsOfUse />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Landing;