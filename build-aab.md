# Generate Android App Bundle (.aab) File

## Quick Start Guide

Follow these steps to generate the .aab file for Google Play Store upload:

### 1. Install Dependencies
```bash
npm install
```

### 2. Build the Web App
```bash
npm run build
```

### 3. Add Android Platform (first time only)
```bash
npm run cap:add
```

### 4. Sync and Open Android Studio
```bash
npm run android:build
```

### 5. In Android Studio

#### A. Configure App Details
1. Open `android/app/build.gradle`
2. Update:
   ```gradle
   android {
       compileSdkVersion 34
       defaultConfig {
           applicationId "com.yourcompany.eventapp"
           minSdkVersion 22
           targetSdkVersion 34
           versionCode 1
           versionName "1.0.0"
       }
   }
   ```

#### B. Create Release Keystore
1. In Android Studio: Build → Generate Signed Bundle/APK
2. Choose "Android App Bundle"
3. Click "Create new..." to create keystore
4. Fill in keystore details:
   - Key store path: Choose location (save this file!)
   - Password: Create strong password
   - Key alias: app-key
   - Key password: Same as keystore password
   - Validity: 25 years
   - Certificate info: Fill in your details

#### C. Generate AAB File
1. Select your keystore file
2. Enter passwords
3. Choose "release" build variant
4. Check "Export encrypted key"
5. Click "Finish"

### 6. Locate Your .aab File

The generated .aab file will be located at:
```
android/app/build/outputs/bundle/release/app-release.aab
```

## Important Notes

- **Keep your keystore file safe** - you need it for all future updates
- The .aab file is what you upload to Google Play Console
- File size should be under 150MB for Play Store
- Test the app thoroughly before generating release build

## Troubleshooting

### Build Errors
- Ensure Android SDK is properly installed
- Check Java version (JDK 11 or higher required)
- Clean and rebuild: Build → Clean Project, then Build → Rebuild Project

### Capacitor Issues
- Run `npx cap doctor` to check configuration
- Ensure all plugins are properly installed
- Check capacitor.config.ts for correct app ID

### File Not Found
- Make sure you selected "release" build variant
- Check the exact path: `android/app/build/outputs/bundle/release/`
- Try building APK first to test: Build → Build Bundle(s)/APK(s) → Build APK(s)

## Next Steps

1. Upload .aab file to Google Play Console
2. Complete store listing (screenshots, description, etc.)
3. Set up app signing (Google Play App Signing recommended)
4. Submit for review

Your .aab file is ready for Google Play Store upload!