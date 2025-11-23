import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';

const TermsOfUse = () => {
  return (
    <ScrollArea className="h-full max-h-[80vh] pr-4">
      <div className="space-y-6">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-slate-900 mb-2">📄 Terms of Use</h2>
          <p className="text-slate-600">Effective Date: [Insert Date]</p>
        </div>
        
        <div className="prose prose-slate max-w-none">
          <p className="text-slate-700 leading-relaxed">
            Welcome to Deetz! These Terms of Use govern your use of the Deetz app and related services. By using Deetz, you agree to these terms.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">1. Eligibility</h3>
          <p className="text-slate-700 leading-relaxed">
            You must be at least 13 years old to use Deetz. By using the app, you confirm that the information you provide is true and accurate.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">2. Account Responsibility</h3>
          <p className="text-slate-700 leading-relaxed">
            You are responsible for keeping your login credentials secure and for all activity that happens under your account.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">3. Event Creation & Sharing</h3>
          <p className="text-slate-700 leading-relaxed">
            You can create events, add activities, and invite others. You may also make your event public or keep it private. You must not post harmful, offensive, or misleading content.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">4. AI Event Planning</h3>
          <p className="text-slate-700 leading-relaxed">
            If you use our AI assistant, you are responsible for reviewing and editing the generated suggestions. Deetz is not responsible for inaccurate or incomplete results.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">5. Content Ownership</h3>
          <p className="text-slate-700 leading-relaxed">
            You retain ownership of the content you create. By posting it, you grant us permission to display and use it within the app.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">6. Suspension or Termination</h3>
          <p className="text-slate-700 leading-relaxed">
            We may suspend or terminate your account if you violate these terms, abuse the service, or break the law.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">7. Disclaimers</h3>
          <p className="text-slate-700 leading-relaxed">
            Deetz is provided "as is." We make no guarantees that the app will always be available or free of bugs.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">8. Limitation of Liability</h3>
          <p className="text-slate-700 leading-relaxed">
            We are not liable for any indirect or incidental damages resulting from your use of the app.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">9. Changes to Terms</h3>
          <p className="text-slate-700 leading-relaxed">
            We may update these Terms. Continued use of the app means you accept any changes.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">10. Contact Us</h3>
          <p className="text-slate-700 leading-relaxed">
            For questions or issues related to these Terms, contact:
          </p>
          <p className="text-slate-700 leading-relaxed">
            Email: igotthedeetz@gmail.com
          </p>
        </div>
      </div>
    </ScrollArea>
  );
};

export default TermsOfUse;