import { CapacitorConfig } from '@capacitor/core';

const config: CapacitorConfig = {
  appId: 'com.yourcompany.eventapp',
  appName: 'Event Manager',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 3000,
      launchAutoHide: true,
      backgroundColor: '#ffffffff',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      androidSpinnerStyle: 'large',
      iosSpinnerStyle: 'small',
      spinnerColor: '#999999',
      splashFullScreen: true,
      splashImmersive: true,
      layoutName: 'launch_screen',
      useDialog: true,
    },
    Camera: {
      permissions: {
        camera: 'This app needs camera access to take photos for events and profiles',
        photos: 'This app needs photo library access to select images'
      }
    },
    Filesystem: {
      permissions: {
        publicStorage: 'This app needs storage access to save and manage event files'
      }
    }
  }
};

export default config;