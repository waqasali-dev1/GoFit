import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, AppState, Button, Linking, Platform, Text, View } from 'react-native';
import { nativeBuildVersion } from 'expo-application';
import { checkVersion, type Update } from './versionPolicy';

export function UpdateGate({ children }: { children: ReactNode }) {
  const [update, setUpdate] = useState<Update | null | undefined>(undefined);
  const [retry, setRetry] = useState(0);
  const [storeError, setStoreError] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let active = true;
    let pending = false;
    async function check() {
      if (pending) return;
      pending = true;
      const result = await checkVersion(Platform.OS, nativeBuildVersion);
      pending = false;
      if (active) setUpdate(result);
    }
    void check();
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') void check();
    });
    return () => {
      active = false;
      listener.remove();
    };
  }, [retry]);

  if (Platform.OS === 'web' || update === null) return children;
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 32, gap: 20, backgroundColor: '#111' }}>
      {update ? (
        <>
          <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: '700', color: 'white' }}>
            Update GoFit to continue
          </Text>
          <Text style={{ fontSize: 17, color: 'white' }}>
            Install {update.latestVersion ? 'GoFit ' + update.latestVersion : 'the latest version of GoFit'} from the store, then reopen the app.
          </Text>
          <Button title="Update" color="#bb4800" onPress={() => {
            Linking.openURL(update.url).catch(() => setStoreError(true));
          }} />
          {storeError && <Text style={{ color: 'white' }}>Couldn’t open the store. Search for GoFit in your app store.</Text>}
          <Button title="Retry" color="#555" onPress={() => {
            setStoreError(false);
            setUpdate(undefined);
            setRetry(n => n + 1);
          }} />
        </>
      ) : <ActivityIndicator accessibilityLabel="Checking for updates" color="#ff7900" />}
    </View>
  );
}
