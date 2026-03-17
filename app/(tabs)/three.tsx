import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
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
import { MAIN_CATEGORIES, getCategoryIcon, CURRENCY_SYMBOL, MainCategory } from '@/types/expense';
import { formatMonthYear } from '@/utils/dateHelpers';

function CategoryBar({
  category,
  amount,
  total,
  colors,
}: {
  category: MainCategory;
  amount: number;
  total: number;
  colors: typeof Colors.light;
}) {
  const percentage = total > 0 ? (amount / total) * 100 : 0;

  return (
    <View style={[styles.catCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.catRow}>
        <View style={styles.catLeft}>
          <View style={[styles.catIconBox, { backgroundColor: colors.background }]}>
            <FontAwesome
              name={getCategoryIcon(category) as any}
              size={16}
              color={amount > 0 ? colors.tint : colors.tabIconDefault}
            />
          </View>
          <Text style={[styles.catName, { color: amount > 0 ? colors.text : colors.secondaryText }]}>
            {category}
          </Text>
        </View>
        <View style={styles.catRight}>
          <Text style={[styles.catAmount, { color: amount > 0 ? colors.amountText : colors.tabIconDefault }]}>
            {CURRENCY_SYMBOL}{amount.toFixed(2)}
          </Text>
          <Text style={[styles.catPercent, { color: colors.secondaryText }]}>
            {percentage.toFixed(0)}%
          </Text>
        </View>
      </View>
      <View style={[styles.barTrack, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.barFill,
            {
              width: `${percentage}%` as any,
              backgroundColor: amount > 0 ? colors.tint : 'transparent',
            },
          ]}
        />
      </View>
    </View>
  );
}

export default function MonthlyScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);

  // Reset to current month every time this screen is focused
  useFocusEffect(
    useCallback(() => {
      const n = new Date();
      setYear(n.getFullYear());
      setMonth(n.getMonth() + 1);
    }, [])
  );

  const { getExpensesByMonth, getBudget, setBudget } = useExpenses();
  const expenses = getExpensesByMonth(year, month);
  const monthlyTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
  const budget = getBudget(year, month);
  const remaining = budget > 0 ? budget - monthlyTotal : 0;
  const budgetUsedPct = budget > 0 ? Math.min((monthlyTotal / budget) * 100, 100) : 0;
  const isOverBudget = budget > 0 && monthlyTotal > budget;

  // Budget edit state
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');

  const breakdown = useMemo(() => {
    const result = {} as Record<MainCategory, number>;
    MAIN_CATEGORIES.forEach(cat => { result[cat] = 0; });
    expenses.forEach(e => { result[e.category] = (result[e.category] ?? 0) + e.amount; });
    return result;
  }, [expenses]);

  function goToPrevMonth() {
    if (month === 1) { setMonth(12); setYear(y => y - 1); }
    else { setMonth(m => m - 1); }
  }

  function goToNextMonth() {
    if (month === 12) { setMonth(1); setYear(y => y + 1); }
    else { setMonth(m => m + 1); }
  }

  function handleSaveBudget() {
    const normalized = budgetInput.replace(',', '.');
    const parsed = parseFloat(normalized);
    if (!isNaN(parsed) && parsed >= 0) {
      setBudget(year, month, parsed);
    }
    setEditingBudget(false);
    setBudgetInput('');
  }

  // Sort categories by amount descending, show only categories with spend
  const sortedCategories = [...MAIN_CATEGORIES]
    .sort((a, b) => (breakdown[b] ?? 0) - (breakdown[a] ?? 0))
    .filter(cat => (breakdown[cat] ?? 0) > 0);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled">

      {/* Month Navigator */}
      <View style={[styles.monthNav, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TouchableOpacity style={styles.navArrow} onPress={goToPrevMonth}>
          <FontAwesome name="chevron-left" size={16} color={colors.tint} />
        </TouchableOpacity>
        <Text style={[styles.monthLabel, { color: colors.text }]}>
          {formatMonthYear(year, month)}
        </Text>
        <TouchableOpacity style={styles.navArrow} onPress={goToNextMonth}>
          <FontAwesome name="chevron-right" size={16} color={colors.tint} />
        </TouchableOpacity>
      </View>

      {/* Monthly Total Card */}
      <View style={[styles.totalCard, { backgroundColor: colors.tint }]}>
        <Text style={styles.totalLabel}>Monthly Total</Text>
        <Text style={styles.totalAmount}>
          {CURRENCY_SYMBOL}{monthlyTotal.toFixed(2)}
        </Text>
        <Text style={styles.totalCount}>
          {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
        </Text>
      </View>

      {/* Budget Section */}
      <Text style={[styles.sectionTitle, { color: colors.secondaryText }]}>Monthly Budget</Text>
      <View style={[styles.budgetCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {editingBudget ? (
          <View style={styles.budgetEditRow}>
            <Text style={[styles.budgetEditLabel, { color: colors.secondaryText }]}>
              Set budget for {formatMonthYear(year, month)}
            </Text>
            <View style={styles.budgetInputRow}>
              <Text style={[styles.budgetCurrency, { color: colors.amountText }]}>{CURRENCY_SYMBOL}</Text>
              <TextInput
                style={[styles.budgetInput, { borderColor: colors.border, color: colors.text, backgroundColor: colors.background }]}
                value={budgetInput}
                onChangeText={setBudgetInput}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={colors.tabIconDefault}
                autoFocus
                onSubmitEditing={handleSaveBudget}
                returnKeyType="done"
              />
              <TouchableOpacity
                style={[styles.budgetSaveBtn, { backgroundColor: budgetInput.trim() ? colors.tint : colors.border }]}
                onPress={handleSaveBudget}
                disabled={!budgetInput.trim()}>
                <Text style={styles.budgetSaveBtnText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.budgetCancelBtn, { borderColor: colors.border }]}
                onPress={() => { setEditingBudget(false); setBudgetInput(''); }}>
                <FontAwesome name="times" size={14} color={colors.secondaryText} />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            {budget > 0 ? (
              <>
                {/* Three columns: Budget / Spent / Remaining */}
                <View style={styles.budgetRow}>
                  <View style={styles.budgetCol}>
                    <Text style={[styles.budgetColLabel, { color: colors.secondaryText }]}>Budget</Text>
                    <Text style={[styles.budgetColAmount, { color: colors.text }]}>
                      {CURRENCY_SYMBOL}{budget.toFixed(2)}
                    </Text>
                  </View>
                  <View style={[styles.budgetDivider, { backgroundColor: colors.border }]} />
                  <View style={styles.budgetCol}>
                    <Text style={[styles.budgetColLabel, { color: colors.secondaryText }]}>Spent</Text>
                    <Text style={[styles.budgetColAmount, { color: isOverBudget ? colors.danger : colors.amountText }]}>
                      {CURRENCY_SYMBOL}{monthlyTotal.toFixed(2)}
                    </Text>
                  </View>
                  <View style={[styles.budgetDivider, { backgroundColor: colors.border }]} />
                  <View style={styles.budgetCol}>
                    <Text style={[styles.budgetColLabel, { color: colors.secondaryText }]}>Remaining</Text>
                    <Text style={[
                      styles.budgetColAmount,
                      { color: isOverBudget ? colors.danger : colors.tint },
                    ]}>
                      {isOverBudget
                        ? `-${CURRENCY_SYMBOL}${(monthlyTotal - budget).toFixed(2)}`
                        : `${CURRENCY_SYMBOL}${remaining.toFixed(2)}`}
                    </Text>
                  </View>
                </View>

                {/* Budget progress bar */}
                <View style={[styles.budgetBarTrack, { backgroundColor: colors.border }]}>
                  <View
                    style={[
                      styles.budgetBarFill,
                      {
                        width: `${budgetUsedPct}%` as any,
                        backgroundColor: isOverBudget ? colors.danger : colors.tint,
                      },
                    ]}
                  />
                </View>
                <View style={styles.budgetBarLabels}>
                  <Text style={[styles.budgetBarPct, { color: isOverBudget ? colors.danger : colors.tint }]}>
                    {budgetUsedPct.toFixed(0)}% used
                  </Text>
                  {isOverBudget && (
                    <Text style={[styles.overBudgetTag, { color: colors.danger }]}>Over budget!</Text>
                  )}
                </View>

                <TouchableOpacity
                  style={styles.editBudgetLink}
                  onPress={() => { setEditingBudget(true); setBudgetInput(String(budget)); }}>
                  <FontAwesome name="pencil" size={12} color={colors.tint} style={{ marginRight: 4 }} />
                  <Text style={[styles.editBudgetText, { color: colors.tint }]}>Edit budget</Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                style={styles.setBudgetBtn}
                onPress={() => setEditingBudget(true)}>
                <FontAwesome name="plus" size={13} color={colors.tint} style={{ marginRight: 8 }} />
                <Text style={[styles.setBudgetText, { color: colors.tint }]}>
                  Set a budget for {formatMonthYear(year, month)}
                </Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>

      {/* Category Breakdown */}
      <Text style={[styles.sectionTitle, { color: colors.secondaryText }]}>
        Category Breakdown
      </Text>

      {expenses.length === 0 ? (
        <View style={styles.emptyState}>
          <FontAwesome name="bar-chart" size={48} color={colors.tabIconDefault} />
          <Text style={[styles.emptyText, { color: colors.secondaryText }]}>
            No expenses this month
          </Text>
          <Text style={[styles.emptySubText, { color: colors.tabIconDefault }]}>
            Start adding from the Add Expense tab
          </Text>
        </View>
      ) : (
        sortedCategories.map(cat => (
          <CategoryBar
            key={cat}
            category={cat}
            amount={breakdown[cat]}
            total={monthlyTotal}
            colors={colors}
          />
        ))
      )}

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
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  navArrow: {
    padding: 10,
  },
  monthLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '700',
  },
  totalCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  totalLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  totalAmount: {
    color: '#fff',
    fontSize: 40,
    fontWeight: '800',
    marginTop: 4,
  },
  totalCount: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  budgetCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 24,
  },
  budgetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  budgetCol: {
    flex: 1,
    alignItems: 'center',
  },
  budgetDivider: {
    width: 1,
    height: 36,
    marginHorizontal: 4,
  },
  budgetColLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  budgetColAmount: {
    fontSize: 17,
    fontWeight: '800',
  },
  budgetBarTrack: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 6,
  },
  budgetBarFill: {
    height: 10,
    borderRadius: 5,
  },
  budgetBarLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  budgetBarPct: {
    fontSize: 12,
    fontWeight: '600',
  },
  overBudgetTag: {
    fontSize: 12,
    fontWeight: '700',
  },
  editBudgetLink: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
  },
  editBudgetText: {
    fontSize: 13,
    fontWeight: '600',
  },
  setBudgetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  setBudgetText: {
    fontSize: 14,
    fontWeight: '600',
  },
  budgetEditRow: {
    gap: 10,
  },
  budgetEditLabel: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 4,
  },
  budgetInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  budgetCurrency: {
    fontSize: 22,
    fontWeight: '700',
  },
  budgetInput: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    fontSize: 20,
    fontWeight: '700',
  },
  budgetSaveBtn: {
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  budgetSaveBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  budgetCancelBtn: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  catCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  catLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  catIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  catRight: {
    alignItems: 'flex-end',
  },
  catAmount: {
    fontSize: 15,
    fontWeight: '700',
  },
  catPercent: {
    fontSize: 12,
    marginTop: 2,
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: 8,
    borderRadius: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptySubText: {
    fontSize: 13,
  },
});
