import React, { createContext, useContext, useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/supabase';

interface AppContextType {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  themeSettings: any;
  refreshTheme: () => void;
}

const defaultAppContext: AppContextType = {
  sidebarOpen: false,
  toggleSidebar: () => {},
  themeSettings: null,
  refreshTheme: () => {},
};

const AppContext = createContext<AppContextType>(defaultAppContext);

export const useAppContext = () => useContext(AppContext);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [themeSettings, setThemeSettings] = useState<any>(null);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const loadThemeSettings = async () => {
    try {
      const { data } = await supabase
        .from('global_settings')
        .select('*');
      
      const settings: any = {};
      data?.forEach(setting => {
        settings[setting.setting_key] = setting.setting_value;
      });
      setThemeSettings(settings);
      
      // Apply CSS variables
      if (settings.theme_colors) {
        document.documentElement.style.setProperty('--bg-color', settings.theme_colors.background || '#374151');
        document.documentElement.style.setProperty('--tiles-color', settings.theme_colors.tiles || '#1f2937');
        document.documentElement.style.setProperty('--divider-color', settings.theme_colors.divider || '#6b7280');
        document.documentElement.style.setProperty('--header-color', settings.theme_colors.header || '#111827');
      }
      
      if (settings.font_settings) {
        document.documentElement.style.setProperty('--font-family', settings.font_settings.family || 'Inter');
        document.documentElement.style.setProperty('--font-size', (settings.font_settings.size || '16') + 'px');
        document.documentElement.style.setProperty('--font-color', settings.font_settings.color || '#ffffff');
      }
      
      // Apply background image
      if (settings.background_image) {
        document.body.style.backgroundImage = `url(${settings.background_image})`;
        document.body.style.backgroundSize = 'cover';
        document.body.style.backgroundPosition = 'center';
        document.body.style.backgroundAttachment = 'fixed';
        document.body.style.backgroundRepeat = 'no-repeat';
      } else {
        document.body.style.backgroundImage = 'none';
      }
    } catch (error) {
      console.error('Error loading theme settings:', error);
    }
  };

  const refreshTheme = () => {
    loadThemeSettings();
  };

  useEffect(() => {
    loadThemeSettings();
  }, []);

  return (
    <AppContext.Provider
      value={{
        sidebarOpen,
        toggleSidebar,
        themeSettings,
        refreshTheme,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};