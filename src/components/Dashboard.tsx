import React from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { MobileDashboard } from './MobileDashboard';
import { DesktopDashboard } from './DesktopDashboard';

export const Dashboard: React.FC = () => {
  const isMobile = useIsMobile();
  
  return isMobile ? <MobileDashboard /> : <DesktopDashboard />;
};

export default Dashboard;