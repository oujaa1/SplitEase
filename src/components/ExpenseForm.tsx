import React, { useState } from 'react';
import { Text, View } from 'react-native';
import Button from './Button';
import Chip from './Chip';
import EmptyState from './EmptyState';
import Input from './Input';
import ErrorMessage from './ErrorMessage';
import PlacePicker from './PlacePicker';
import ReceiptPicker from './ReceiptPicker';
import { useApp } from '../context/AppContext';
import { isSavedReceipt, saveReceipt } from '../services/receipts';
import { CATEGORIES, CATEGORY_EMOJI, Category, Expense, ExpenseInput, PlaceInfo, SplitMethod } from '../types';
import { formatEGP, parseEGP, piastresToText, splitEqually } from '../utils/money';
import { todayISO, validateExpenseForm } from '../utils/validation';

interface Props {
  groupId: string;
  initial?: Expense; // when present the form is used for editing
  submitLabel: string;
  onSubmit: (input: ExpenseInput) => void;
}

// Shared by the Add Expense and Edit Expense screens.
export default function ExpenseForm({ groupId, initial, submitLabel, onSubmit }: Props) {
  const { groups, currentUserId, userName } = useApp();
  const group = groups.find((g) => g.id === groupId);

  const [description, setDescription] = useState(initial?.description ?? '');
  const [amountText, setAmountText] = useState(initial ? piastresToText(initial.amountPiastres) : '');
  const [payerId, setPayerId] = useState(initial?.paidById ?? currentUserId);
  const [date, setDate] = useState(initial?.date ?? todayISO());
  const [category, setCategory] = useState<Category>(initial?.category ?? 'Food');
  const [participantIds, setParticipantIds] = useState<string[]>(
    initial ? initial.shares.map((s) => s.userId) : group?.memberIds ?? []
  );
  const [splitMethod, setSplitMethod] = useState<SplitMethod>(initial?.splitMethod ?? 'equal');
  const [customTexts, setCustomTexts] = useState<Record<string, string>>(
    initial && initial.splitMethod === 'custom'
      ? Object.fromEntries(initial.shares.map((s) => [s.userId, piastresToText(s.amountPiastres)]))
      : {}
  );
  const [place, setPlace] = useState<PlaceInfo | undefined>(initial?.place);
  const [receiptUri, setReceiptUri] = useState<string | undefined>(initial?.receiptUri);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!group) {
    return <EmptyState emoji="🕵️" title="Group not found" message="This group no longer exists." />;
  }

  const toggleParticipant = (id: string) => {
    setParticipantIds(participantIds.includes(id) ? participantIds.filter((p) => p !== id) : [...participantIds, id]);
  };

  const total = parseEGP(amountText);
  const equalPreview = total !== null && total > 0 ? splitEqually(total, participantIds) : [];
  const customSum = participantIds.reduce((sum, id) => sum + (parseEGP(customTexts[id] ?? '') ?? 0), 0);

  const handleSave = async () => {
    const result = validateExpenseForm({ description, amountText, date, participantIds, splitMethod, customTexts });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');

    // A new photo is still in a temporary folder, so copy it into the app's storage first.
    let finalReceiptUri = receiptUri;
    if (receiptUri && !isSavedReceipt(receiptUri)) {
      setSaving(true);
      try {
        finalReceiptUri = await saveReceipt(receiptUri);
      } catch (photoError) {
        setSaving(false);
        setError('The receipt photo could not be saved. Try again or remove the photo.');
        return;
      }
      setSaving(false);
    }

    onSubmit({
      groupId,
      description: description.trim(),
      amountPiastres: result.amountPiastres,
      paidById: payerId,
      date,
      category,
      splitMethod,
      participantIds,
      customShares: result.customShares,
      place,
      receiptUri: finalReceiptUri,
    });
  };

  return (
    <View>
      <Text className="mb-4 text-sm text-muted">Group: {group.name}</Text>

      <Input label="Description" value={description} onChangeText={setDescription} placeholder="e.g. Koshary after class 🍜" />
      <Input
        label="Amount (EGP)"
        value={amountText}
        onChangeText={setAmountText}
        placeholder="0.00"
        keyboardType="decimal-pad"
      />

      <Text className="mb-1 text-sm font-medium text-ink">Paid by</Text>
      <View className="mb-3 flex-row flex-wrap">
        {group.memberIds.map((id) => (
          <Chip key={id} label={userName(id)} selected={payerId === id} onPress={() => setPayerId(id)} />
        ))}
      </View>

      <Input label="Date" value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" hint="Format: YYYY-MM-DD" />

      <Text className="mb-1 text-sm font-medium text-ink">Category</Text>
      <View className="mb-3 flex-row flex-wrap">
        {CATEGORIES.map((c) => (
          <Chip key={c} label={`${CATEGORY_EMOJI[c]} ${c}`} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </View>

      <Text className="mb-1 text-sm font-medium text-ink">Who is in? (tap to select)</Text>
      <View className="mb-3 flex-row flex-wrap">
        {group.memberIds.map((id) => (
          <Chip key={id} label={userName(id)} selected={participantIds.includes(id)} onPress={() => toggleParticipant(id)} />
        ))}
      </View>

      <Text className="mb-1 text-sm font-medium text-ink">Split method</Text>
      <View className="mb-3 flex-row">
        <Chip label="⚖️ Split equally" selected={splitMethod === 'equal'} onPress={() => setSplitMethod('equal')} />
        <Chip label="🎛️ Custom amounts" selected={splitMethod === 'custom'} onPress={() => setSplitMethod('custom')} />
      </View>

      {splitMethod === 'equal' && equalPreview.length > 0 ? (
        <View className="mb-4 rounded-2xl bg-primary-soft p-3">
          {equalPreview.map((s) => (
            <Text key={s.userId} className="text-sm text-ink">
              {userName(s.userId)} pays {formatEGP(s.amountPiastres)}
            </Text>
          ))}
        </View>
      ) : null}

      {splitMethod === 'custom' ? (
        <View className="mb-2">
          {participantIds.map((id) => (
            <Input
              key={id}
              label={`${userName(id)}'s share (EGP)`}
              value={customTexts[id] ?? ''}
              onChangeText={(text) => setCustomTexts({ ...customTexts, [id]: text })}
              placeholder="0.00"
              keyboardType="decimal-pad"
            />
          ))}
          <Text className="mb-4 text-sm text-muted">
            Entered {formatEGP(customSum)} of {formatEGP(total ?? 0)}
          </Text>
        </View>
      ) : null}

      <PlacePicker place={place} onChange={setPlace} />
      <ReceiptPicker uri={receiptUri} onChange={setReceiptUri} />

      <ErrorMessage message={error} />

      <Button title={saving ? 'Saving...' : submitLabel} onPress={handleSave} disabled={saving} />
    </View>
  );
}
