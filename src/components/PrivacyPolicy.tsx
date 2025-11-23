import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';

const PrivacyPolicy = () => {
  return (
    <ScrollArea className="h-full max-h-[80vh] pr-4">
      <div className="space-y-6">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">📄 Privacy Policy</h2>
          <p className="text-slate-600">Effective Date: [Insert Date]</p>
        </div>
        
        <div className="prose prose-slate max-w-none">
          <p className="text-slate-700 leading-relaxed">
            Deetz ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, share, and protect information about users of our mobile application and related services (collectively, the "App").
          </p>
          
          <p className="text-slate-700 leading-relaxed">
            By using Deetz, you agree to the terms of this Privacy Policy.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">1. Information We Collect</h3>
          
          <h4 className="text-lg font-medium text-slate-800 mt-6 mb-3">a. Personal Information</h4>
          <p className="text-slate-700 leading-relaxed">
            We collect your name, username, email address, phone number, and profile photo during account registration and profile setup.
          </p>
          
          <h4 className="text-lg font-medium text-slate-800 mt-6 mb-3">b. Event Information</h4>
          <p className="text-slate-700 leading-relaxed">
            We collect details about events you create, including titles, dates, locations, descriptions, invitees, and activity schedules.
          </p>
          
          <h4 className="text-lg font-medium text-slate-800 mt-6 mb-3">c. AI Input</h4>
          <p className="text-slate-700 leading-relaxed">
            If you use our AI event planner, we collect the event description you provide to generate suggested event fields. We do not store or reuse AI prompts for training purposes.
          </p>
          
          <h4 className="text-lg font-medium text-slate-800 mt-6 mb-3">d. Device & Usage Data</h4>
          <p className="text-slate-700 leading-relaxed">
            We collect basic device and usage data such as IP address, browser type, and in-app activity for analytics and performance improvements.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">2. How We Use Your Information</h3>
          <p className="text-slate-700 leading-relaxed mb-2">We use your information to:</p>
          <ul className="list-disc pl-6 space-y-1 text-slate-700">
            <li>Provide and improve the Deetz app</li>
            <li>Allow you to create and manage events</li>
            <li>Enable RSVP, invitation, and sharing features</li>
            <li>Generate events using AI (if selected)</li>
            <li>Maintain a safe, user-friendly experience</li>
          </ul>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">3. Sharing Your Information</h3>
          <p className="text-slate-700 leading-relaxed mb-2">We do not sell your data. We may share information with:</p>
          <ul className="list-disc pl-6 space-y-1 text-slate-700">
            <li>Other users you invite to events</li>
            <li>Service providers that help us operate the app</li>
            <li>Law enforcement if required by law</li>
          </ul>
        </div>
      </div>
    </ScrollArea>
  );
};

export default PrivacyPolicy;