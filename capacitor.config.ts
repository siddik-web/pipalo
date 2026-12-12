import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.pipalo.kids',
  appName: 'Pipalo',
  webDir: 'dist',
  plugins: {
    // The app is always light, so keep dark status bar icons even when the phone is in dark mode.
    SystemBars: { style: 'LIGHT' }
  }
};

export default config;
