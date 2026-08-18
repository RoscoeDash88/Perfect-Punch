const config = {
  appId: "com.boxingcoachpro.app",
  appName: "Boxing Coach Pro",
  webDir: "dist/public",
  server: {
    androidScheme: "https",
  },
  plugins: {
    StatusBar: {
      style: "DARK",
      backgroundColor: "#1a0a2e",
    },
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#1a0a2e",
      showSpinner: false,
    },
  },
};

export default config;
