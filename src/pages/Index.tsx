import React from 'react';
import { AppProvider } from '@/contexts/AppContext';
import { Dashboard } from '@/components/Dashboard';

const Index: React.FC = () => {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
};

export default Index;