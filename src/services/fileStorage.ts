import { File, Paths } from 'expo-file-system';
import { AppData } from '../types';

// All app data is saved as one JSON file in the app's private documents folder.
const dataFile = new File(Paths.document, 'splitease-data.json');

// Returns the saved data, or null the first time the app is opened.
export async function loadData(): Promise<AppData | null> {
  if (!dataFile.exists) {
    return null;
  }
  const text = await dataFile.text();
  const data = JSON.parse(text);

  // Make sure the file really contains our data before using it.
  if (!Array.isArray(data.users) || !Array.isArray(data.groups) || !Array.isArray(data.expenses) || !Array.isArray(data.settlements)) {
    throw new Error('The saved data file is damaged.');
  }
  return data;
}

export async function saveData(data: AppData): Promise<void> {
  if (!dataFile.exists) {
    dataFile.create();
  }
  await dataFile.write(JSON.stringify(data));
}
