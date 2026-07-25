import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { dashboardAPI } from '../services/api';

export default function DashboardScreen() {
  const [data, setData] = useState<any>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const res = await dashboardAPI.getStats();
      setData(res.data.data || res.data);
    } catch {}
  };

  useEffect(() => { loadData(); }, []);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  if (!data) {
    return <View style={styles.container}><Text style={styles.empty}>جاري التحميل...</Text></View>;
  }

  const stats = [
    { icon: '👥', label: 'إجمالي الموظفين', value: data.total_employees || 0, bg: '#eff6ff', color: '#1d4ed8' },
    { icon: '✅', label: 'الموظفون النشطون', value: data.active_employees || 0, bg: '#ecfdf5', color: '#059669' },
    { icon: '⏰', label: 'المتأخرون اليوم', value: data.late_today || 0, bg: '#fef3c7', color: '#d97706' },
    { icon: '🚫', label: 'الغياب اليوم', value: data.absent_today || 0, bg: '#fef2f2', color: '#dc2626' },
    { icon: '🏖️', label: 'في إجازة', value: data.on_vacation || 0, bg: '#f0fdf4', color: '#16a34a' },
    { icon: '⚠️', label: 'الإنذارات', value: data.warnings_this_month || 0, bg: '#fff7ed', color: '#ea580c' },
  ];

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />} contentContainerStyle={styles.container}>
      <Text style={styles.title}>لوحة التحكم</Text>
      <View style={styles.grid}>
        {stats.map((s, i) => (
          <View key={i} style={[styles.card, { backgroundColor: s.bg }]}>
            <Text style={styles.cardIcon}>{s.icon}</Text>
            <Text style={[styles.cardValue, { color: s.color }]}>{s.value}</Text>
            <Text style={styles.cardLabel}>{s.label}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#f3f4f6' },
  title: { fontSize: 20, fontWeight: 'bold', color: '#1f2937', textAlign: 'center', marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '48%', borderRadius: 12, padding: 16, marginBottom: 12, alignItems: 'center', elevation: 2 },
  cardIcon: { fontSize: 28, marginBottom: 6 },
  cardValue: { fontSize: 24, fontWeight: 'bold' },
  cardLabel: { fontSize: 12, color: '#6b7280', marginTop: 4, textAlign: 'center' },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 40, fontSize: 16 },
});
