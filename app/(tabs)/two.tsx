import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useExpenses } from '@/context/ExpenseContext';
import { getCategoryIcon, CURRENCY_SYMBOL, Expense } from '@/types/expense';
import { formatDisplayDate, getTodayISO, offsetDate } from '@/utils/dateHelpers';

function ExpenseItem({
  expense,
  colors,
  onDelete,
}: {
  expense: Expense;
  colors: typeof Colors.light;
  onDelete: (id: string) => void;
}) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const isPending = confirmId === expense.id;

  return (
    <View style={[styles.itemCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.itemIcon, { backgroundColor: colors.background }]}>
        <FontAwesome
          name={getCategoryIcon(expense.category) as any}
          size={18}
          color={colors.tint}
        />
      </View>
      <View style={styles.itemInfo}>
        <Text style={[styles.itemCategory, { color: colors.text }]}>{expense.subCategory}</Text>
        <Text style={[styles.itemNote, { color: colors.secondaryText }]} numberOfLines={1}>
          {expense.category}{expense.note ? `  ·  ${expense.note}` : ''}
        </Text>
      </View>
      <Text style={[styles.itemAmount, { color: colors.amountText }]}>
        {CURRENCY_SYMBOL}{expense.amount.toFixed(2)}
      </Text>
      {isPending ? (
        <View style={styles.confirmRow}>
          <TouchableOpacity
            style={[styles.confirmBtn, { backgroundColor: colors.danger }]}
            onPress={() => { setConfirmId(null); onDelete(expense.id); }}>
            <FontAwesome name="check" size={13} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.cancelBtn, { borderColor: colors.border }]}
            onPress={() => setConfirmId(null)}>
            <FontAwesome name="times" size={13} color={colors.secondaryText} />
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => setConfirmId(expense.id)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <FontAwesome name="trash-o" size={18} color={colors.danger} />
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function DailyScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [selectedDate, setSelectedDate] = useState(getTodayISO());

  // Reset to today every time this screen is focused
  useFocusEffect(
    useCallback(() => {
      setSelectedDate(getTodayISO());
    }, [])
  );

  const { getExpensesByDate, deleteExpense } = useExpenses();
  const expenses = getExpensesByDate(selectedDate);
  const dailyTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
  const isToday = selectedDate === getTodayISO();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Date Navigator */}
      <View style={[styles.dateNav, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity
          style={styles.navArrow}
          onPress={() => setSelectedDate(offsetDate(selectedDate, -1))}>
          <FontAwesome name="chevron-left" size={16} color={colors.tint} />
        </TouchableOpacity>
        <View style={styles.dateCenter}>
          <Text style={[styles.dateText, { color: colors.text }]}>
            {formatDisplayDate(selectedDate)}
          </Text>
          {!isToday && (
            <TouchableOpacity onPress={() => setSelectedDate(getTodayISO())}>
              <Text style={[styles.todayChip, { color: colors.tint }]}>Today</Text>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={styles.navArrow}
          onPress={() => setSelectedDate(offsetDate(selectedDate, +1))}>
          <FontAwesome name="chevron-right" size={16} color={colors.tint} />
        </TouchableOpacity>
      </View>

      {/* Daily Total */}
      <View style={[styles.totalCard, { backgroundColor: colors.tint }]}>
        <Text style={styles.totalLabel}>Daily Total</Text>
        <Text style={styles.totalAmount}>
          {CURRENCY_SYMBOL}{dailyTotal.toFixed(2)}
        </Text>
        <Text style={styles.totalCount}>
          {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'}
        </Text>
      </View>

      {/* Expense List */}
      <FlatList
        data={expenses}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ExpenseItem
            expense={item}
            colors={colors}
            onDelete={deleteExpense}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <FontAwesome name="inbox" size={48} color={colors.tabIconDefault} />
            <Text style={[styles.emptyText, { color: colors.secondaryText }]}>
              No expenses for this day
            </Text>
            <Text style={[styles.emptySubText, { color: colors.tabIconDefault }]}>
              Add one from the Add Expense tab
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dateNav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
  },
  navArrow: {
    padding: 10,
  },
  dateCenter: {
    flex: 1,
    alignItems: 'center',
  },
  dateText: {
    fontSize: 15,
    fontWeight: '600',
  },
  todayChip: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 2,
  },
  totalCard: {
    margin: 16,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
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
    fontSize: 36,
    fontWeight: '800',
    marginTop: 4,
  },
  totalCount: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
    gap: 10,
  },
  itemIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemCategory: {
    fontSize: 14,
    fontWeight: '600',
  },
  itemNote: {
    fontSize: 12,
    marginTop: 2,
  },
  itemAmount: {
    fontSize: 16,
    fontWeight: '700',
  },
  deleteBtn: {
    padding: 4,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  confirmBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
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
