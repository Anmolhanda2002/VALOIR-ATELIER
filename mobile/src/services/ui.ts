import { Alert, Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

/** Cross-platform message box (React Native's Alert does nothing on web). */
export function notify(title: string, message?: string) {
  if (Platform.OS === 'web') window.alert(message ? `${title}\n\n${message}` : title);
  else Alert.alert(title, message);
}

/** Cross-platform yes/no confirmation. Resolves true when the user confirms. */
export function confirmAction(title: string, message: string, confirmLabel = 'Confirm', destructive = false): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
      { text: confirmLabel, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
    ]);
  });
}

export interface PickedImage {
  uri: string;
  mimeType: string;
}

/** Opens the photo library (or camera) and returns the chosen image, or null if cancelled or denied. */
export async function pickImage(options: { camera?: boolean; aspect?: [number, number] } = {}): Promise<PickedImage | null> {
  const perm = options.camera
    ? await ImagePicker.requestCameraPermissionsAsync()
    : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    notify(
      'Permission needed',
      options.camera ? 'Allow camera access in your device settings to take a photo.' : 'Allow photo access in your device settings to choose a picture.'
    );
    return null;
  }
  const launch = options.camera ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
  const result = await launch({
    mediaTypes: ['images'],
    allowsEditing: Boolean(options.aspect),
    aspect: options.aspect,
    quality: 0.85,
  });
  if (result.canceled || !result.assets?.[0]) return null;
  const asset = result.assets[0];
  return { uri: asset.uri, mimeType: asset.mimeType || 'image/jpeg' };
}
