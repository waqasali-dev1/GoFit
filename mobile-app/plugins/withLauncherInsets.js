const { withFinalizedMod } = require('@expo/config-plugins');
const fs = require('node:fs/promises');
const path = require('node:path');

// Expo generates density-specific foregrounds. Keep the wordmark inside the
// launcher mask on both round and standard icons, including Samsung One UI.
module.exports = function withLauncherInsets(config) {
  return withFinalizedMod(config, ['android', async (mod) => {
    const res = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/res');
    const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/iconBackground"/>
    <foreground>
        <inset android:drawable="@mipmap/ic_launcher_foreground" android:inset="24%"/>
    </foreground>
    <monochrome android:drawable="@drawable/gofit_themed"/>
</adaptive-icon>`;
    for (const icon of ['ic_launcher', 'ic_launcher_round']) {
      await fs.writeFile(path.join(res, 'mipmap-anydpi-v26', icon + '.xml'), adaptive);
    }
    // Themed launchers tint the alpha mask. Use a slanted GF monogram.
    await fs.writeFile(path.join(res, 'drawable/gofit_themed.xml'), `<vector
    xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="108" android:viewportHeight="108">
    <path android:fillColor="#FFFFFFFF"
        android:pathData="M55,40 L53,47 H38 L34,61 H43 L44,57 H39 L41,51 H53 L48,68 H30 Q24,68 26,61 L30,47 Q32,40 39,40 Z M59,40 H82 L80,47 H65 L64,51 H77 L75,58 H62 L59,68 H51 Z"/>
</vector>`);
    return mod;
  }]);
};
