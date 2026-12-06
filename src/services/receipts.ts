import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';

// Opens the camera. Returns the photo's temporary location, or null if the user cancels.
export async function takeReceiptPhoto(): Promise<string | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Camera permission was denied. You can allow it from your phone settings.');
  }
  const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.5 });
  if (result.canceled) {
    return null;
  }
  return result.assets[0].uri;
}

// Same as above but from the gallery (useful on emulators without a camera).
export async function pickReceiptFromGallery(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.5 });
  if (result.canceled) {
    return null;
  }
  return result.assets[0].uri;
}

// The camera saves photos in a temporary folder that the phone can clear,
// so we copy the photo into our own "receipts" folder.
export async function saveReceipt(tempUri: string): Promise<string> {
  const folder = new Directory(Paths.document, 'receipts');
  folder.create({ intermediates: true, idempotent: true });

  const savedPhoto = new File(folder, `receipt-${Date.now()}.jpg`);
  await new File(tempUri).copy(savedPhoto);
  return savedPhoto.uri;
}

export function isSavedReceipt(uri: string): boolean {
  return uri.includes('/receipts/');
}

export function deleteReceipt(uri: string) {
  try {
    const photo = new File(uri);
    if (photo.exists) {
      photo.delete();
    }
  } catch (error) {
    // If the photo cannot be deleted it just stays on the phone. Nothing else breaks.
    console.warn('Could not delete receipt photo', error);
  }
}
