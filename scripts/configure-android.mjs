import fs from 'node:fs';
import path from 'node:path';

const androidRoot = path.resolve(process.cwd(), 'android');
const manifestPath = path.join(androidRoot, 'app', 'src', 'main', 'AndroidManifest.xml');
const stylesPath = path.join(androidRoot, 'app', 'src', 'main', 'res', 'values', 'styles.xml');
const gradlePropsPath = path.join(androidRoot, 'gradle.properties');

if (!fs.existsSync(manifestPath)) {
  console.log('[configure-android] android/ not present yet; skipping manifest patch.');
  process.exit(0);
}

let manifest = fs.readFileSync(manifestPath, 'utf8');

if (!manifest.includes('android:hardwareAccelerated="true"')) {
  manifest = manifest.replace(
    /<application\b/,
    '<application android:hardwareAccelerated="true"'
  );
}

// Configure main Activity for fullscreen WebGL + seamless portrait/landscape rotation
manifest = manifest.replace(/<activity\b([\s\S]*?)>/, (match) => {
  let updated = match;
  if (!updated.includes('android:hardwareAccelerated')) {
    updated = updated.replace('<activity', '<activity android:hardwareAccelerated="true"');
  }
  if (/android:screenOrientation="[^"]*"/.test(updated)) {
    updated = updated.replace(
      /android:screenOrientation="[^"]*"/,
      'android:screenOrientation="sensor"'
    );
  } else {
    updated = updated.replace('<activity', '<activity android:screenOrientation="sensor"');
  }

  const fullConfigChanges =
    'orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode|navigation';
  if (/android:configChanges="[^"]*"/.test(updated)) {
    updated = updated.replace(
      /android:configChanges="[^"]*"/,
      `android:configChanges="${fullConfigChanges}"`
    );
  } else {
    updated = updated.replace(
      '<activity',
      `<activity android:configChanges="${fullConfigChanges}"`
    );
  }
  return updated;
});

if (!manifest.includes('android:glEsVersion="0x00020000"')) {
  manifest = manifest.replace(
    '</manifest>',
    '    <uses-feature android:glEsVersion="0x00020000" android:required="true" />\n</manifest>'
  );
}

if (!manifest.includes('android.permission.INTERNET')) {
  manifest = manifest.replace(
    '</manifest>',
    '    <uses-permission android:name="android.permission.INTERNET" />\n</manifest>'
  );
}

fs.writeFileSync(manifestPath, manifest, 'utf8');
console.log('[configure-android] Patched AndroidManifest.xml (hardwareAccelerated, WebGL ES, sensor orientation).');

if (fs.existsSync(stylesPath)) {
  let styles = fs.readFileSync(stylesPath, 'utf8');
  if (!styles.includes('android:windowFullscreen')) {
    styles = styles.replace(
      /(<style[^>]*name="AppTheme\.NoActionBar"[^>]*>)/,
      `$1\n        <item name="android:windowFullscreen">true</item>\n        <item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>`
    );
    fs.writeFileSync(stylesPath, styles, 'utf8');
    console.log('[configure-android] Patched styles.xml for fullscreen mobile display.');
  }
}

if (fs.existsSync(gradlePropsPath)) {
  let gradleProps = fs.readFileSync(gradlePropsPath, 'utf8');
  if (/^org\.gradle\.jvmargs=.*$/m.test(gradleProps)) {
    gradleProps = gradleProps.replace(
      /^org\.gradle\.jvmargs=.*$/m,
      'org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8'
    );
  } else {
    gradleProps += '\norg.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8\n';
  }
  fs.writeFileSync(gradlePropsPath, gradleProps, 'utf8');
  console.log('[configure-android] Patched gradle.properties with org.gradle.jvmargs=-Xmx2048m.');
}
