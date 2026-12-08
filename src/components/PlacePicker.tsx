import React, { useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import Button from './Button';
import Input from './Input';
import ErrorMessage from './ErrorMessage';
import { PlaceInfo } from '../types';
import { getCurrentCoords } from '../services/location';
import { getAddress, hasGoogleKey, searchPlace, staticMapUrl } from '../services/googleMaps';
import { validatePlaceSearch } from '../utils/validation';

interface Props {
  place?: PlaceInfo;
  onChange: (place: PlaceInfo | undefined) => void;
}

// Optional "where was this?" section of the expense form.
export default function PlacePicker({ place, onChange }: Props) {
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');

  const useMyLocation = async () => {
    setError('');
    setNote('');
    setLoading(true);
    try {
      const coords = await getCurrentCoords();
      try {
        const found = await getAddress(coords.latitude, coords.longitude);
        onChange(found);
      } catch (googleError) {
        // We still have the GPS position, so we save it without a street address.
        onChange({ address: `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`, ...coords });
        setNote(`Saved your position, but no street name: ${(googleError as Error).message}`);
      }
    } catch (locationError) {
      setError((locationError as Error).message);
    }
    setLoading(false);
  };

  const search = async () => {
    setNote('');
    const problem = validatePlaceSearch(searchText);
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const found = await searchPlace(searchText.trim());
      onChange(found);
      setSearchText('');
    } catch (searchError) {
      setError((searchError as Error).message);
    }
    setLoading(false);
  };

  return (
    <View className="mb-4 rounded-2xl border border-line bg-card p-3">
      <Text className="mb-2 text-sm font-medium text-ink">📍 Place (optional)</Text>

      {place ? (
        <View className="mb-2">
          {hasGoogleKey() ? (
            <Image
              source={{ uri: staticMapUrl(place.latitude, place.longitude) }}
              className="mb-2 h-32 w-full rounded-xl bg-primary-soft"
              accessibilityLabel={`Map of ${place.address}`}
            />
          ) : null}
          <Text className="text-sm text-ink">{place.address}</Text>
          <Pressable accessibilityRole="button" onPress={() => onChange(undefined)} className="mt-1 min-h-10 justify-center">
            <Text className="text-sm font-semibold text-danger">Remove place</Text>
          </Pressable>
        </View>
      ) : null}

      <Button variant="outline" title="Use my current location" onPress={useMyLocation} disabled={loading} />
      <Text className="my-2 text-center text-xs text-muted">or search with Google Maps</Text>
      <Input label="Place name or address" value={searchText} onChangeText={setSearchText} placeholder="e.g. Cairo Festival City" />
      <Button variant="outline" title="Find place" onPress={search} disabled={loading} />

      {loading ? (
        <View className="mt-3 flex-row items-center">
          <ActivityIndicator color="#6D3AEA" />
          <Text className="ml-2 text-sm text-muted">Finding the place...</Text>
        </View>
      ) : null}
      {note ? <Text className="mt-3 text-xs text-muted">ℹ️ {note}</Text> : null}
      {error ? (
        <View className="mt-3">
          <ErrorMessage message={error} />
        </View>
      ) : null}
    </View>
  );
}
