import React, { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import Button from './Button';
import ErrorMessage from './ErrorMessage';
import { pickReceiptFromGallery, takeReceiptPhoto } from '../services/receipts';

interface Props {
  uri?: string;
  onChange: (uri: string | undefined) => void;
}

// Optional receipt photo section of the expense form.
export default function ReceiptPicker({ uri, onChange }: Props) {
  const [error, setError] = useState('');

  const openCamera = async () => {
    setError('');
    try {
      const photo = await takeReceiptPhoto();
      if (photo) onChange(photo); // null means the user closed the camera
    } catch (cameraError) {
      setError((cameraError as Error).message);
    }
  };

  const openGallery = async () => {
    setError('');
    try {
      const photo = await pickReceiptFromGallery();
      if (photo) onChange(photo);
    } catch (galleryError) {
      setError('Could not open your photos. Please try again.');
    }
  };

  return (
    <View className="mb-4 rounded-2xl border border-line bg-card p-3">
      <Text className="mb-2 text-sm font-medium text-ink">🧾 Receipt photo (optional)</Text>

      {uri ? (
        <View className="mb-2">
          <Image source={{ uri }} className="h-48 w-full rounded-xl" resizeMode="cover" accessibilityLabel="Receipt photo" />
          <Pressable accessibilityRole="button" onPress={() => onChange(undefined)} className="mt-1 min-h-10 justify-center">
            <Text className="text-sm font-semibold text-danger">Remove photo</Text>
          </Pressable>
        </View>
      ) : null}

      <View className="flex-row">
        <Button className="mr-2 flex-1" variant="outline" title="📷 Camera" onPress={openCamera} />
        <Button className="ml-2 flex-1" variant="outline" title="🖼️ Gallery" onPress={openGallery} />
      </View>

      {error ? (
        <View className="mt-3">
          <ErrorMessage message={error} />
        </View>
      ) : null}
    </View>
  );
}
