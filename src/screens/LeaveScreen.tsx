import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl, Alert } from 'react-native';
import { employeeAPI } from '../services/api';

export default function LeaveScreen() {
  const [leaves, setLeaves] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const res = await employeeAPI.getLeaves();
      setLeaves(res.data.data || []);
    } catch {}
  };

  useEffect(() => { loadData(); }, []);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const leaveTypeArabic: Record<string, string> = {
    official: 'رسمية', sick: 'مرضية', maternity: 'أمومة', hajj: 'حج', unpaid: 'بدون مرتب',
  };

  const statusConfig: Record<string, { color: string; text: string }> = {
    pending: { color: '#f59e0b', text: 'قيد المراجعة' },
    approved: { color: '#10b981', text: 'تمت الموافقة' },
    rejected: { color: '#ef4444', text: 'مرفوض' },
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={leaves}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => {
          const st = statusConfig[item.status] || { color: '#9ca3af', text: item.status };
          return (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.type}>{leaveTypeArabic[item.type] || item.type}</Text>
                <View style={[styles.badge, { backgroundColor: st.color }]}>
                  <Text style={styles.badgeText}>{st.text}</Text>
                </View>
              </View>
              <View style={styles.dates}>
                <Text style={styles.dateText}>من: {item.from_date}</Text>
                <Text style={styles.dateText}>إلى: {item.to_date}</Text>
              </View>
              {item.reason && <Text style={styles.reason}>السبب: {item.reason}</Text>}
            </View>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>لا توجد طلبات إجازة</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  card: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 12, padding: 16, elevation: 2 },
  cardHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  type: { fontSize: 16, fontWeight: 'bold', color: '#1f2937' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  dates: { flexDirection: 'row-reverse', justifyContent: 'space-between' },
  dateText: { fontSize: 14, color: '#6b7280' },
  reason: { marginTop: 8, fontSize: 13, color: '#9ca3af', textAlign: 'right' },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 40, fontSize: 16 },
});
