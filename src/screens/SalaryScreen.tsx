import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { employeeAPI } from '../services/api';

export default function SalaryScreen() {
  const [data, setData] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);
  const now = new Date();

  const loadData = async () => {
    try {
      const res = await employeeAPI.getSalary({ month: now.getMonth() + 1, year: now.getFullYear() });
      setData(res.data.data || res.data);
    } catch {}
  };

  useEffect(() => { loadData(); }, []);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const fmt = (n: number) => n?.toLocaleString('ar-SD') || '0';

  if (!data) {
    return <View style={styles.container}><Text style={styles.empty}>جاري التحميل...</Text></View>;
  }

  const rows = [
    { label: 'الراتب الأساسي', value: data.base_salary, color: '#1f2937' },
    { label: 'البدلات', value: data.total_allowances, color: '#1f2937' },
    { label: 'الحوافز', value: data.total_incentives, color: '#10b981' },
    { label: 'الخصومات', value: data.total_deductions, color: '#ef4444' },
    { label: 'قسط السلفة', value: data.advance_installment, color: '#f59e0b' },
    { label: 'التأمين', value: data.insurance, color: '#6366f1' },
  ];

  return (
    <FlatList
      data={[]}
      renderItem={() => null}
      ListHeaderComponent={
        <View style={styles.container}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>صافي المستحق</Text>
            <Text style={styles.summaryValue}>{fmt(data.net_salary)} ج.س</Text>
          </View>

          <View style={styles.detailsCard}>
            <Text style={styles.sectionTitle}>تفاصيل الراتب</Text>
            {rows.map((r, i) => (
              <View key={i} style={styles.row}>
                <Text style={[styles.rowValue, { color: r.color }]}>{fmt(r.value)} ج.س</Text>
                <Text style={styles.rowLabel}>{r.label}</Text>
              </View>
            ))}
          </View>

          {data.absent_days > 0 && (
            <View style={styles.warnCard}>
              <Text style={styles.warnText}> أيام غياب: {data.absent_days} يوم</Text>
            </View>
          )}
          {data.late_days > 0 && (
            <View style={styles.warnCard}>
              <Text style={styles.warnText}> أيام تأخر: {data.late_days} يوم</Text>
            </View>
          )}
        </View>
      }
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6', padding: 16 },
  summaryCard: { backgroundColor: '#059669', borderRadius: 16, padding: 24, alignItems: 'center', marginBottom: 16, elevation: 4 },
  summaryLabel: { fontSize: 16, color: '#d1fae5', marginBottom: 8 },
  summaryValue: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
  detailsCard: { backgroundColor: '#fff', borderRadius: 12, padding: 16, elevation: 2, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#1f2937', marginBottom: 12, textAlign: 'right' },
  row: { flexDirection: 'row-reverse', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  rowLabel: { fontSize: 14, color: '#6b7280' },
  rowValue: { fontSize: 14, fontWeight: '600' },
  warnCard: { backgroundColor: '#fef3c7', borderRadius: 12, padding: 12, marginBottom: 8 },
  warnText: { fontSize: 14, color: '#92400e', textAlign: 'center' },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 40, fontSize: 16 },
});
