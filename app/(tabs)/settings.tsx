import FontAwesome from '@expo/vector-icons/FontAwesome';
import React, { useState } from 'react';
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
import { CATEGORY_TREE, CUSTOM_CATEGORY_ICONS, CustomCategoryDefinition } from '@/types/expense';

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const { state, addCustomCategory, deleteCustomCategory, addSubcategory } = useExpenses();
  const { customCategories } = state;

  // Add category form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('tag');

  // Inline delete confirmation: which category id is pending delete
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Add subcategory state per category: categoryId → inputText
  const [subInputs, setSubInputs] = useState<Record<string, string>>({});
  const [activeSubInput, setActiveSubInput] = useState<string | null>(null);

  function handleAddCategory() {
    const name = newCatName.trim();
    if (!name) return;
    const allNames = [
      ...CATEGORY_TREE.map(c => c.name.toLowerCase()),
      ...customCategories.map(c => c.name.toLowerCase()),
    ];
    if (allNames.includes(name.toLowerCase())) {
      Alert.alert('Already exists', 'A category with this name already exists.');
      return;
    }
    addCustomCategory(name, newCatIcon);
    setNewCatName('');
    setNewCatIcon('tag');
    setShowAddForm(false);
  }

  function handleAddSubcategory(categoryId: string) {
    const sub = (subInputs[categoryId] ?? '').trim();
    if (!sub) return;
    addSubcategory(categoryId, sub);
    setSubInputs(prev => ({ ...prev, [categoryId]: '' }));
    setActiveSubInput(null);
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">

      {/* Built-in Categories */}
      <Text style={[styles.sectionTitle, { color: colors.secondaryText }]}>
        Built-in Categories
      </Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {CATEGORY_TREE.map((cat, idx) => (
          <View
            key={cat.name}
            style={[
              styles.builtinRow,
              { borderBottomColor: colors.border },
              idx === CATEGORY_TREE.length - 1 && { borderBottomWidth: 0 },
            ]}>
            <View style={[styles.catIconBox, { backgroundColor: colors.background }]}>
              <FontAwesome name={cat.icon as any} size={15} color={colors.tint} />
            </View>
            <View style={styles.builtinInfo}>
              <Text style={[styles.catName, { color: colors.text }]}>{cat.name}</Text>
              <Text style={[styles.subCount, { color: colors.tabIconDefault }]}>
                {cat.subcategories.length} subcategories
              </Text>
            </View>
            <FontAwesome name="lock" size={12} color={colors.tabIconDefault} />
          </View>
        ))}
      </View>

      {/* Custom Categories Header */}
      <View style={styles.customHeader}>
        <Text style={[styles.sectionTitle, { color: colors.secondaryText, marginBottom: 0 }]}>
          Custom Categories
        </Text>
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: colors.tint }]}
          onPress={() => { setShowAddForm(prev => !prev); setPendingDeleteId(null); }}>
          <FontAwesome name={showAddForm ? 'times' : 'plus'} size={13} color="#fff" style={{ marginRight: 6 }} />
          <Text style={styles.addBtnText}>{showAddForm ? 'Cancel' : 'Add Category'}</Text>
        </TouchableOpacity>
      </View>

      {/* Add Category Form */}
      {showAddForm && (
        <View style={[styles.addForm, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.formLabel, { color: colors.secondaryText }]}>Category Name</Text>
          <TextInput
            style={[styles.formInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
            value={newCatName}
            onChangeText={setNewCatName}
            placeholder="e.g. Fitness, Pets..."
            placeholderTextColor={colors.tabIconDefault}
            autoFocus
          />

          <Text style={[styles.formLabel, { color: colors.secondaryText }]}>Icon</Text>
          <View style={styles.iconGrid}>
            {CUSTOM_CATEGORY_ICONS.map(ico => (
              <TouchableOpacity
                key={ico}
                style={[
                  styles.iconOption,
                  { backgroundColor: colors.background, borderColor: colors.border },
                  newCatIcon === ico && { backgroundColor: colors.tint, borderColor: colors.tint },
                ]}
                onPress={() => setNewCatIcon(ico)}>
                <FontAwesome
                  name={ico as any}
                  size={18}
                  color={newCatIcon === ico ? '#fff' : colors.secondaryText}
                />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: newCatName.trim() ? colors.tint : colors.border }]}
            onPress={handleAddCategory}
            disabled={!newCatName.trim()}>
            <Text style={styles.saveBtnText}>Save Category</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Custom Category List */}
      {customCategories.length === 0 && !showAddForm && (
        <View style={styles.emptyState}>
          <FontAwesome name="folder-open-o" size={40} color={colors.tabIconDefault} />
          <Text style={[styles.emptyText, { color: colors.secondaryText }]}>No custom categories yet</Text>
          <Text style={[styles.emptySubText, { color: colors.tabIconDefault }]}>
            Tap "Add Category" to create one
          </Text>
        </View>
      )}

      {customCategories.map(cat => (
        <View
          key={cat.id}
          style={[styles.customCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {/* Category Header Row */}
          <View style={styles.customCatHeader}>
            <View style={[styles.catIconBox, { backgroundColor: colors.background }]}>
              <FontAwesome name={cat.icon as any} size={15} color={colors.tint} />
            </View>
            <Text style={[styles.catName, { color: colors.text, flex: 1, marginLeft: 10 }]}>
              {cat.name}
            </Text>

            {/* Inline delete confirm */}
            {pendingDeleteId === cat.id ? (
              <View style={styles.confirmRow}>
                <Text style={[styles.confirmLabel, { color: colors.danger }]}>Delete?</Text>
                <TouchableOpacity
                  style={[styles.confirmBtn, { backgroundColor: colors.danger }]}
                  onPress={() => { deleteCustomCategory(cat.id); setPendingDeleteId(null); }}>
                  <FontAwesome name="check" size={12} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.cancelBtn, { borderColor: colors.border }]}
                  onPress={() => setPendingDeleteId(null)}>
                  <FontAwesome name="times" size={12} color={colors.secondaryText} />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => { setPendingDeleteId(cat.id); setActiveSubInput(null); }}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <FontAwesome name="trash-o" size={16} color={colors.danger} />
              </TouchableOpacity>
            )}
          </View>

          {/* Subcategories */}
          {cat.subcategories.length > 0 && (
            <View style={styles.subList}>
              {cat.subcategories.map(sub => (
                <View
                  key={sub}
                  style={[styles.subChip, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <Text style={[styles.subChipText, { color: colors.text }]}>{sub}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Add Subcategory */}
          {pendingDeleteId !== cat.id && (
            activeSubInput === cat.id ? (
              <View style={styles.subInputRow}>
                <TextInput
                  style={[styles.subInput, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
                  value={subInputs[cat.id] ?? ''}
                  onChangeText={text => setSubInputs(prev => ({ ...prev, [cat.id]: text }))}
                  placeholder="Subcategory name..."
                  placeholderTextColor={colors.tabIconDefault}
                  autoFocus
                  onSubmitEditing={() => handleAddSubcategory(cat.id)}
                  returnKeyType="done"
                />
                <TouchableOpacity
                  style={[styles.subAddBtn, { backgroundColor: colors.tint }]}
                  onPress={() => handleAddSubcategory(cat.id)}>
                  <Text style={styles.subAddBtnText}>Add</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.subCancelBtn, { borderColor: colors.border }]}
                  onPress={() => {
                    setActiveSubInput(null);
                    setSubInputs(prev => ({ ...prev, [cat.id]: '' }));
                  }}>
                  <FontAwesome name="times" size={14} color={colors.secondaryText} />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.addSubBtn}
                onPress={() => setActiveSubInput(cat.id)}>
                <FontAwesome name="plus" size={12} color={colors.tint} style={{ marginRight: 6 }} />
                <Text style={[styles.addSubBtnText, { color: colors.tint }]}>Add Subcategory</Text>
              </TouchableOpacity>
            )
          )}
        </View>
      ))}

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
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
    marginTop: 8,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
    overflow: 'hidden',
  },
  builtinRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 10,
  },
  catIconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  builtinInfo: {
    flex: 1,
  },
  catName: {
    fontSize: 14,
    fontWeight: '500',
  },
  subCount: {
    fontSize: 12,
    marginTop: 1,
  },
  customHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  addBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  addForm: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 6,
    marginTop: 10,
  },
  formInput: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 10,
    fontSize: 15,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 4,
  },
  iconOption: {
    width: 46,
    height: 46,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    borderRadius: 10,
    padding: 13,
    alignItems: 'center',
    marginTop: 14,
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  customCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
  },
  customCatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  deleteBtn: {
    padding: 4,
  },
  confirmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  confirmLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginRight: 2,
  },
  confirmBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  subChip: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  subChipText: {
    fontSize: 13,
  },
  subInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  subInput: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    padding: 8,
    fontSize: 14,
  },
  subAddBtn: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  subAddBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  subCancelBtn: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  addSubBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  addSubBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 32,
    gap: 10,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
  },
  emptySubText: {
    fontSize: 13,
  },
});
