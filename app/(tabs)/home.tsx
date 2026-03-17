import FontAwesome from '@expo/vector-icons/FontAwesome';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useExpenses } from '@/context/ExpenseContext';
import { CURRENCY_SYMBOL } from '@/types/expense';
import { formatDisplayDate, formatMonthYear, getTodayISO } from '@/utils/dateHelpers';

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

type NavItem = {
  label: string;
  icon: React.ComponentProps<typeof FontAwesome>['name'];
  route: '/add-expense' | '/two' | '/three' | '/settings';
  accent: string;
};

const NAV_ITEMS: NavItem[] = [
  { label: 'Add Expense',       icon: 'plus-circle', route: '/add-expense', accent: '#2E7D5E' },
  { label: 'Daily View',        icon: 'calendar-o',  route: '/two',      accent: '#1976D2' },
  { label: 'Monthly Summary',   icon: 'bar-chart',   route: '/three',    accent: '#7B1FA2' },
  { label: 'Manage Categories', icon: 'cog',         route: '/settings', accent: '#E65100' },
];

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  // Refresh time-dependent values every time the screen is focused
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(
    useCallback(() => {
      setNow(new Date());
    }, [])
  );

  const { state, getExpensesByDate, getExpensesByMonth, getAllCategories, getBudget } = useExpenses();

  const todayExpenses = getExpensesByDate(getTodayISO());
  const todayTotal = todayExpenses.reduce((s, e) => s + e.amount, 0);

  const monthExpenses = getExpensesByMonth(now.getFullYear(), now.getMonth() + 1);
  const monthTotal = monthExpenses.reduce((s, e) => s + e.amount, 0);

  const budget = getBudget(now.getFullYear(), now.getMonth() + 1);
  const isOverBudget = budget > 0 && monthTotal > budget;
  const budgetUsedPct = budget > 0 ? Math.min((monthTotal / budget) * 100, 100) : 0;

  const recentExpenses = state.expenses.slice(0, 3);

  // Top 3 categories this month
  const topCategories = useMemo(() => {
    const allCategories = getAllCategories();
    const map: Record<string, number> = {};
    monthExpenses.forEach(e => {
      map[e.category] = (map[e.category] ?? 0) + e.amount;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, amount]) => {
        const catDef = allCategories.find(c => c.name === name);
        return { name, amount, icon: catDef?.icon ?? 'tag' };
      });
  }, [monthExpenses]);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}>

      {/* Greeting */}
      <View style={styles.greetingRow}>
        <View>
          <Text style={[styles.greetingText, { color: colors.text }]}>{getGreeting()} 👋</Text>
          <Text style={[styles.greetingDate, { color: colors.secondaryText }]}>
            {formatDisplayDate(getTodayISO())}
          </Text>
        </View>
        <View style={[styles.greetingBadge, { backgroundColor: colors.tint + '20' }]}>
          <FontAwesome name="home" size={20} color={colors.tint} />
        </View>
      </View>

      {/* Today + Month summary cards */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: colors.tint }]}>
          <Text style={styles.summaryLabel}>Today</Text>
          <Text style={styles.summaryAmount} numberOfLines={1}>
            {CURRENCY_SYMBOL}{todayTotal.toFixed(2)}
          </Text>
          <Text style={styles.summaryCount}>
            {todayExpenses.length} {todayExpenses.length === 1 ? 'entry' : 'entries'}
          </Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}>
          <Text style={[styles.summaryLabel, { color: colors.secondaryText }]}>
            {formatMonthYear(now.getFullYear(), now.getMonth() + 1)}
          </Text>
          <Text style={[styles.summaryAmount, { color: colors.amountText }]} numberOfLines={1}>
            {CURRENCY_SYMBOL}{monthTotal.toFixed(2)}
          </Text>
          <Text style={[styles.summaryCount, { color: colors.tabIconDefault }]}>
            {monthExpenses.length} {monthExpenses.length === 1 ? 'entry' : 'entries'}
          </Text>
        </View>
      </View>

      {/* Budget summary (only if budget is set) */}
      {budget > 0 && (
        <TouchableOpacity
          style={[
            styles.budgetBanner,
            {
              backgroundColor: isOverBudget ? colors.danger + '15' : colors.tint + '12',
              borderColor: isOverBudget ? colors.danger : colors.tint,
            },
          ]}
          onPress={() => router.replace('/three')}>
          <View style={styles.budgetBannerLeft}>
            <FontAwesome
              name={isOverBudget ? 'exclamation-circle' : 'check-circle'}
              size={18}
              color={isOverBudget ? colors.danger : colors.tint}
              style={{ marginRight: 10 }}
            />
            <View>
              <Text style={[styles.budgetBannerTitle, { color: isOverBudget ? colors.danger : colors.tint }]}>
                {isOverBudget ? 'Over budget this month' : 'Budget on track'}
              </Text>
              <Text style={[styles.budgetBannerSub, { color: colors.secondaryText }]}>
                {CURRENCY_SYMBOL}{monthTotal.toFixed(2)} of {CURRENCY_SYMBOL}{budget.toFixed(2)}
                {!isOverBudget && `  ·  ${CURRENCY_SYMBOL}${(budget - monthTotal).toFixed(2)} left`}
              </Text>
            </View>
          </View>
          <View style={[styles.budgetBannerBarWrap, { backgroundColor: colors.border }]}>
            <View
              style={[
                styles.budgetBannerBarFill,
                {
                  width: `${budgetUsedPct}%` as any,
                  backgroundColor: isOverBudget ? colors.danger : colors.tint,
                },
              ]}
            />
          </View>
        </TouchableOpacity>
      )}

      {/* Navigation Menu */}
      <Text style={[styles.sectionTitle, { color: colors.secondaryText }]}>Menu</Text>
      <View style={styles.navGrid}>
        {NAV_ITEMS.map(item => (
          <TouchableOpacity
            key={item.route}
            style={[styles.navCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.replace(item.route)}
            activeOpacity={0.75}>
            <View style={[styles.navIconBox, { backgroundColor: item.accent + '18' }]}>
              <FontAwesome name={item.icon} size={22} color={item.accent} />
            </View>
            <Text style={[styles.navLabel, { color: colors.text }]}>{item.label}</Text>
            <FontAwesome name="chevron-right" size={12} color={colors.tabIconDefault} style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Top Categories This Month */}
      {topCategories.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.secondaryText, marginBottom: 0 }]}>
              Top Categories This Month
            </Text>
            <TouchableOpacity onPress={() => router.replace('/three')}>
              <Text style={[styles.viewAll, { color: colors.tint }]}>View all</Text>
            </TouchableOpacity>
          </View>
          {topCategories.map(cat => (
            <View
              key={cat.name}
              style={[styles.topCatCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.topCatIcon, { backgroundColor: colors.background }]}>
                <FontAwesome name={cat.icon as any} size={16} color={colors.tint} />
              </View>
              <Text style={[styles.topCatName, { color: colors.text }]} numberOfLines={1}>
                {cat.name}
              </Text>
              <Text style={[styles.topCatAmount, { color: colors.amountText }]}>
                {CURRENCY_SYMBOL}{cat.amount.toFixed(2)}
              </Text>
            </View>
          ))}
        </>
      )}

      {/* Recent Expenses */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.secondaryText, marginBottom: 0 }]}>
          Recent Expenses
        </Text>
        <TouchableOpacity onPress={() => router.replace('/two')}>
          <Text style={[styles.viewAll, { color: colors.tint }]}>View all</Text>
        </TouchableOpacity>
      </View>

      {recentExpenses.length === 0 ? (
        <View style={styles.emptyState}>
          <FontAwesome name="inbox" size={36} color={colors.tabIconDefault} />
          <Text style={[styles.emptyText, { color: colors.secondaryText }]}>No expenses yet</Text>
          <TouchableOpacity
            style={[styles.quickAddBtn, { backgroundColor: colors.tint }]}
            onPress={() => router.replace('/add-expense')}>
            <FontAwesome name="plus" size={14} color="#fff" style={{ marginRight: 6 }} />
            <Text style={styles.quickAddText}>Add your first expense</Text>
          </TouchableOpacity>
        </View>
      ) : (
        recentExpenses.map(expense => {
          const allCategories = getAllCategories();
          const catDef = allCategories.find(c => c.name === expense.category);
          const icon = catDef?.icon ?? 'tag';
          return (
            <View
              key={expense.id}
              style={[styles.recentItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.recentIcon, { backgroundColor: colors.background }]}>
                <FontAwesome name={icon as any} size={16} color={colors.tint} />
              </View>
              <View style={styles.recentInfo}>
                <Text style={[styles.recentSub, { color: colors.text }]} numberOfLines={1}>
                  {expense.subCategory}
                </Text>
                <Text style={[styles.recentCat, { color: colors.secondaryText }]} numberOfLines={1}>
                  {expense.category}{expense.note ? `  ·  ${expense.note}` : ''}
                </Text>
              </View>
              <View style={styles.recentRight}>
                <Text style={[styles.recentAmount, { color: colors.amountText }]}>
                  {CURRENCY_SYMBOL}{expense.amount.toFixed(2)}
                </Text>
                <Text style={[styles.recentDate, { color: colors.tabIconDefault }]}>
                  {formatDisplayDate(expense.date)}
                </Text>
              </View>
            </View>
          );
        })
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
    paddingBottom: 48,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  greetingText: {
    fontSize: 22,
    fontWeight: '700',
  },
  greetingDate: {
    fontSize: 13,
    marginTop: 2,
  },
  greetingBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
  },
  summaryLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  summaryAmount: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 6,
  },
  summaryCount: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    marginTop: 4,
  },
  budgetBanner: {
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 14,
    marginBottom: 20,
  },
  budgetBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  budgetBannerTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  budgetBannerSub: {
    fontSize: 12,
    marginTop: 2,
  },
  budgetBannerBarWrap: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  budgetBannerBarFill: {
    height: 6,
    borderRadius: 3,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
    marginTop: 8,
  },
  navGrid: {
    gap: 8,
    marginBottom: 8,
  },
  navCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 14,
  },
  navIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 10,
  },
  viewAll: {
    fontSize: 13,
    fontWeight: '600',
  },
  topCatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    gap: 10,
  },
  topCatIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCatName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  topCatAmount: {
    fontSize: 15,
    fontWeight: '700',
  },
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    gap: 10,
  },
  recentIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentInfo: {
    flex: 1,
  },
  recentSub: {
    fontSize: 14,
    fontWeight: '600',
  },
  recentCat: {
    fontSize: 12,
    marginTop: 2,
  },
  recentRight: {
    alignItems: 'flex-end',
  },
  recentAmount: {
    fontSize: 15,
    fontWeight: '700',
  },
  recentDate: {
    fontSize: 11,
    marginTop: 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
  },
  quickAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 4,
  },
  quickAddText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
