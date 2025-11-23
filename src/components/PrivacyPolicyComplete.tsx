import React from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';

const PrivacyPolicyComplete = () => {
  return (
    <ScrollArea className="h-full max-h-[80vh] pr-4">
      <div className="space-y-6">
        <div className="prose prose-slate max-w-none">
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">4. Public Events</h3>
          <p className="text-slate-700 leading-relaxed">
            If you mark an event as public, it may be seen by all users in the app. Do not include private or sensitive information in public events.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">5. Your Choices</h3>
          <p className="text-slate-700 leading-relaxed mb-2">You can:</p>
          <ul className="list-disc pl-6 space-y-1 text-slate-700">
            <li>Edit or delete your profile and events</li>
            <li>Choose between public or private event visibility</li>
            <li>Opt out of using AI</li>
            <li>Delete your account</li>
          </ul>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">6. Data Security</h3>
          <p className="text-slate-700 leading-relaxed">
            We use industry-standard security measures to protect your data. However, no system is 100% secure.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">7. Children's Privacy</h3>
          <p className="text-slate-700 leading-relaxed">
            Deetz is not intended for children under 13. If we learn a child under 13 has used the app, we will delete their data.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">8. Changes to This Policy</h3>
          <p className="text-slate-700 leading-relaxed">
            We may update this policy. Significant changes will be posted in the app or sent via email.
          </p>
          
          <h3 className="text-xl font-semibold text-slate-900 mt-8 mb-4">9. Contact Us</h3>
          <p className="text-slate-700 leading-relaxed">
            If you have questions about this policy, contact us at:
          </p>
          <p className="text-slate-700 leading-relaxed">
            Email: igotthedeetz@gmail.com
          </p>
        </div>
      </div>
    </ScrollArea>
  );
};

export default PrivacyPolicyComplete;