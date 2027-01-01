# GoFit mandatory updates

The Android wrapper starting with 1.0.2 (expected Play code 8) checks
https://gofit-coach.com/files/app-version.json at startup, on foreground, and on Retry.
Builds through code 7 have no checker and cannot be forced to update by this file.

## Enable

1. Publish the replacement app through Play first. Wait until all intended users, devices, countries and tracks can install it. Never enforce during a staged rollout.
2. Edit the website's `files/app-version.json`. Set Android's `minimumBuild` to the lowest acceptable **Play version code as a quoted decimal string**. Set `enabled` to the boolean `true`. Optionally set `latestVersion` to a dotted display version or omit it. The display version does not control access.
3. For example, after 1.0.3 (code 9) is available to everybody, use the following to require code 8 users to update.

```json
{
  "android": { "enabled": true, "minimumBuild": "9", "latestVersion": "1.0.3" },
  "ios": { "enabled": false, "minimumBuild": "1" }
}
```

4. Publish the website through the usual Cloudflare workflow. Verify the HTTPS endpoint serves the exact JSON with a 200 response and no redirect. Purge any overriding CDN cache. Confirm an older checker-enabled build shows Update and Retry and the supported build opens GoFit.

## Disable

Set `android.enabled` to `false`, republish the website and verify the live file. Users can tap Retry, reopen the app or return to the foreground. No new native release is needed for policy changes.

There is no persisted lock. A failed request, 3.5-second timeout or invalid rule allows access. The Android button always opens the pinned Google Play listing for com.gofitgym. Remote URLs are ignored. iOS enforcement is inactive until a native release pins the verified GoFit App Store listing in services/versionPolicy.ts. Its comparator uses the installed CFBundleVersion, including dotted build numbers.

Run tests from mobile-app with `node --experimental-strip-types --test tests/versionPolicy.test.mjs` on Node 22.19.
