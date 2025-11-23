# Android Build Instructions

## Prerequisites
- Node.js and npm installed
- Android Studio installed
- Java Development Kit (JDK) 11 or higher

## Step-by-Step Build Process

### 1. Install Capacitor Dependencies
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
```

### 2. Initialize Capacitor (if not done)
```bash
npx cap init "Event Manager" "com.yourcompany.eventapp"
```

### 3. Build the Web App
```bash
npm run build
```

### 4. Add Android Platform
```bash
npx cap add android
```

### 5. Sync Web Assets
```bash
npx cap sync android
```

### 6. Open in Android Studio
```bash
npx cap open android
```

### 7. Configure App in Android Studio

#### Update App Information:
- Open `android/app/src/main/AndroidManifest.xml`
- Update app name, permissions, and configurations

#### Update Build Configuration:
- Open `android/app/build.gradle`
- Set `applicationId`, `versionCode`, `versionName`

### 8. Generate Signed APK/AAB

#### Create Keystore:
```bash
keytool -genkey -v -keystore my-release-key.keystore -keyalg RSA -keysize 2048 -validity 10000 -alias my-key-alias
```

#### In Android Studio:
1. Build → Generate Signed Bundle/APK
2. Choose Android App Bundle (AAB) for Play Store
3. Select your keystore file
4. Choose release build variant
5. Generate the file

## Files Generated for Play Store

### Required Files:
- `app-release.aab` (Android App Bundle) - Main upload file
- App icons (various sizes)
- Screenshots (phone and tablet)
- Feature graphic (1024x500)
- Store listing content

### File Locations:
- AAB file: `android/app/build/outputs/bundle/release/`
- APK file: `android/app/build/outputs/apk/release/`
- Icons: `android/app/src/main/res/mipmap-*/`

## Google Play Console Upload

1. Create Google Play Console account ($25 one-time fee)
2. Create new app in console
3. Upload AAB file in "App bundles and APKs" section
4. Complete store listing with:
   - App title and description
   - Screenshots
   - Feature graphic
   - Privacy policy URL
   - Content rating
5. Set up pricing and distribution
6. Submit for review

## Important Notes

- Keep your keystore file safe - you'll need it for all future updates
- Test thoroughly on different Android devices
- Ensure all required permissions are declared
- Follow Google Play policies for app content
- App review can take 1-7 days

## Troubleshooting

- If build fails, check Android SDK and build tools versions
- Ensure all dependencies are compatible
- Check AndroidManifest.xml for permission issues
- Verify Supabase URLs are accessible from mobile
