import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useExpenses } from '@/context/ExpenseContext';
import { CURRENCY_SYMBOL } from '@/types/expense';
import { formatDisplayDate, getTodayISO, offsetDate } from '@/utils/dateHelpers';

export default function AddExpenseScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Household Essentials');
  const [subCategory, setSubCategory] = useState('Groceries');
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
  const [showSubCategoryDropdown, setShowSubCategoryDropdown] = useState(false);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(getTodayISO());

  // Reset date to today every time this screen is focused
  useFocusEffect(
    useCallback(() => {
      setDate(getTodayISO());
    }, [])
  );

  const { addExpense, getAllCategories } = useExpenses();
  const allCategories = getAllCategories();

  const selectedCategoryDef = allCategories.find(c => c.name === category);
  const currentSubcategories = selectedCategoryDef?.subcategories ?? [];

  function handleCategorySelect(catName: string) {
    const catDef = allCategories.find(c => c.name === catName);
    const firstSub = catDef?.subcategories[0] ?? '';
    setCategory(catName);
    setSubCategory(firstSub);
    setShowCategoryDropdown(false);
    setShowSubCategoryDropdown(false);
  }

  function handleSubCategorySelect(sub: string) {
    setSubCategory(sub);
    setShowSubCategoryDropdown(false);
  }

  function handleSubmit() {
    const normalized = amount.replace(',', '.');
    const parsed = parseFloat(normalized);
    if (isNaN(parsed) || parsed <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0.');
      return;
    }
    addExpense({ amount: parsed, category, subCategory, note: note.trim(), date });
    setAmount('');
    setNote('');
    setDate(getTodayISO());
    setCategory('Household Essentials');
    setSubCategory('Groceries');
    Alert.alert('Success', `${CURRENCY_SYMBOL}${parsed.toFixed(2)} added to ${subCategory} (${category})`);
  }

  const isToday = date === getTodayISO();
  const catIcon = selectedCategoryDef?.icon ?? 'tag';

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">

      {/* Amount */}
      <Text style={[styles.label, { color: colors.secondaryText }]}>Amount ({CURRENCY_SYMBOL})</Text>
      <View style={[styles.amountBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.currencySymbol, { color: colors.amountText }]}>{CURRENCY_SYMBOL}</Text>
        <TextInput
          style={[styles.amountInput, { color: colors.text }]}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          placeholder="0.00"
          placeholderTextColor={colors.tabIconDefault}
        />
      </View>

      {/* Category Dropdown */}
      <Text style={[styles.label, { color: colors.secondaryText }]}>Category</Text>
      <View style={styles.dropdownWrapper}>
        <TouchableOpacity
          style={[
            styles.dropdownTrigger,
            { backgroundColor: colors.card, borderColor: colors.border },
            showCategoryDropdown && styles.dropdownTriggerOpen,
          ]}
          onPress={() => {
            setShowCategoryDropdown(prev => !prev);
            setShowSubCategoryDropdown(false);
          }}
          activeOpacity={0.8}>
          <FontAwesome
            name={catIcon as any}
            size={16}
            color={colors.tint}
            style={{ marginRight: 10 }}
          />
          <Text style={[styles.dropdownTriggerText, { color: colors.text }]}>{category}</Text>
          <FontAwesome
            name={showCategoryDropdown ? 'chevron-up' : 'chevron-down'}
            size={14}
            color={colors.secondaryText}
          />
        </TouchableOpacity>

        {showCategoryDropdown && (
          <View style={[styles.dropdownInlineList, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {allCategories.map(cat => {
              const isSelected = cat.name === category;
              return (
                <TouchableOpacity
                  key={cat.name}
                  style={[
                    styles.dropdownItem,
                    { borderBottomColor: colors.border },
                    isSelected && { backgroundColor: colors.tint + '20' },
                  ]}
                  onPress={() => handleCategorySelect(cat.name)}>
                  <FontAwesome
                    name={cat.icon as any}
                    size={15}
                    color={isSelected ? colors.tint : colors.secondaryText}
                    style={{ marginRight: 10, width: 18 }}
                  />
                  <Text style={[styles.dropdownItemText, { color: isSelected ? colors.tint : colors.text }]}>
                    {cat.name}
                  </Text>
                  {isSelected && (
                    <FontAwesome name="check" size={13} color={colors.tint} style={{ marginLeft: 8 }} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      {/* Subcategory Dropdown */}
      <Text style={[styles.label, { color: colors.secondaryText }]}>Subcategory</Text>
      <View style={styles.dropdownWrapper}>
        <TouchableOpacity
          style={[
            styles.dropdownTrigger,
            { backgroundColor: colors.card, borderColor: colors.border },
            showSubCategoryDropdown && styles.dropdownTriggerOpen,
          ]}
          onPress={() => {
            if (currentSubcategories.length === 0) return;
            setShowSubCategoryDropdown(prev => !prev);
            setShowCategoryDropdown(false);
          }}
          activeOpacity={0.8}>
          <Text style={[styles.dropdownTriggerText, { color: currentSubcategories.length === 0 ? colors.tabIconDefault : colors.text }]}>
            {subCategory || (currentSubcategories.length === 0 ? 'No subcategories' : 'Select subcategory')}
          </Text>
          {currentSubcategories.length > 0 && (
            <FontAwesome
              name={showSubCategoryDropdown ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={colors.secondaryText}
            />
          )}
        </TouchableOpacity>

        {showSubCategoryDropdown && currentSubcategories.length > 0 && (
          <View style={[styles.dropdownInlineList, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {currentSubcategories.map(sub => {
              const isSelected = sub === subCategory;
              return (
                <TouchableOpacity
                  key={sub}
                  style={[
                    styles.dropdownItem,
                    { borderBottomColor: colors.border },
                    isSelected && { backgroundColor: colors.tint + '20' },
                  ]}
                  onPress={() => handleSubCategorySelect(sub)}>
                  <Text style={[styles.dropdownItemText, { flex: 1, color: isSelected ? colors.tint : colors.text }]}>
                    {sub}
                  </Text>
                  {isSelected && (
                    <FontAwesome name="check" size={13} color={colors.tint} style={{ marginLeft: 8 }} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      {/* Note */}
      <Text style={[styles.label, { color: colors.secondaryText }]}>Note (optional)</Text>
      <TextInput
        style={[
          styles.noteInput,
          { backgroundColor: colors.card, borderColor: colors.border, color: colors.text },
        ]}
        value={note}
        onChangeText={setNote}
        placeholder="Add a note..."
        placeholderTextColor={colors.tabIconDefault}
        multiline
      />

      {/* Date */}
      <Text style={[styles.label, { color: colors.secondaryText }]}>Date</Text>
      <View style={[styles.dateRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TouchableOpacity
          style={styles.dateArrow}
          onPress={() => setDate(offsetDate(date, -1))}>
          <FontAwesome name="chevron-left" size={16} color={colors.tint} />
        </TouchableOpacity>
        <Text style={[styles.dateLabel, { color: colors.text }]} numberOfLines={1}>
          {formatDisplayDate(date)}
        </Text>
        <TouchableOpacity
          style={styles.dateArrow}
          onPress={() => setDate(offsetDate(date, +1))}>
          <FontAwesome name="chevron-right" size={16} color={colors.tint} />
        </TouchableOpacity>
      </View>
      {!isToday && (
        <TouchableOpacity onPress={() => setDate(getTodayISO())}>
          <Text style={[styles.todayLink, { color: colors.tint }]}>Back to Today</Text>
        </TouchableOpacity>
      )}

      {/* Submit */}
      <TouchableOpacity
        style={[
          styles.submitBtn,
          { backgroundColor: amount.trim() ? colors.tint : colors.border },
        ]}
        onPress={handleSubmit}
        disabled={!amount.trim()}>
        <FontAwesome name="plus" size={16} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.submitLabel}>Add Expense</Text>
      </TouchableOpacity>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  amountBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  currencySymbol: {
    fontSize: 28,
    fontWeight: '700',
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 32,
    fontWeight: '700',
    paddingVertical: 12,
  },
  dropdownWrapper: {},
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  dropdownTriggerOpen: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderBottomWidth: 0,
  },
  dropdownTriggerText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  dropdownInlineList: {
    borderWidth: 1,
    borderTopWidth: 0,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    overflow: 'hidden',
    marginBottom: 4,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  dropdownItemText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  noteInput: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 15,
    minHeight: 60,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  dateArrow: {
    padding: 8,
  },
  dateLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '500',
  },
  todayLink: {
    textAlign: 'center',
    fontSize: 13,
    marginTop: 8,
    fontWeight: '600',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    padding: 16,
    marginTop: 28,
  },
  submitLabel: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
});
