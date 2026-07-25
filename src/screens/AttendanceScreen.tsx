import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { employeeAPI } from '../services/api';
import { useNavigation } from '@react-navigation/native';

export default function AttendanceScreen() {
  const navigation = useNavigation();
  const [records, setRecords] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  const loadData = async () => {
    try {
      const res = await employeeAPI.getAttendance({ month, year, employee_id: 'me' });
      setRecords(res.data.data || []);
    } catch {}
  };

  useEffect(() => { loadData(); }, [month, year]);

  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  const getStatusColor = (item: any) => {
    if (item.is_absent) return '#ef4444';
    if (item.check_in_type === 'late') return '#f59e0b';
    if (item.check_in_type === 'early') return '#3b82f6';
    return '#10b981';
  };

  const getStatusText = (item: any) => {
    if (item.is_absent) return 'غائب';
    if (item.check_in_type === 'late') return `تأخر ${item.check_in_delay_minutes} د`;
    if (item.check_in_type === 'early') return 'مبكر';
    return 'حضور';
  };

  const formatTime = (t: string | null) => {
    if (!t) return '--:--';
    const d = new Date(t);
    return d.toLocaleTimeString('ar-SD', { hour: '2-digit', minute: '2-digit' });
  };

  const prevMonth = () => { if (month === 1) { setMonth(12); setYear(y => y - 1); } else setMonth(m => m - 1); };
  const nextMonth = () => { if (month === 12) { setMonth(1); setYear(y => y + 1); } else setMonth(m => m + 1); };

  const monthNames = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

  return (
    <View style={styles.container}>
      <View style={styles.monthNav}>
        <TouchableOpacity onPress={prevMonth}><Text style={styles.navBtn}>◀</Text></TouchableOpacity>
        <Text style={styles.monthTitle}>{monthNames[month - 1]} {year}</Text>
        <TouchableOpacity onPress={nextMonth}><Text style={styles.navBtn}>▶</Text></TouchableOpacity>
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => navigation.navigate('Calendar' as never)}
        >
          <Text style={styles.actionBtnText}>📅 التقويم</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: '#f59e0b' }]}
          onPress={() => navigation.navigate('ExcuseRequest' as never)}
        >
          <Text style={styles.actionBtnText}>📝 طلب عذر</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={records}
        keyExtractor={(item) => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.date}>{item.date}</Text>
              <View style={[styles.badge, { backgroundColor: getStatusColor(item) }]}>
                <Text style={styles.badgeText}>{getStatusText(item)}</Text>
              </View>
            </View>
            <View style={styles.times}>
              <View style={styles.timeBlock}>
                <Text style={styles.timeLabel}>حضور</Text>
                <Text style={styles.timeValue}>{formatTime(item.check_in_time)}</Text>
              </View>
              <View style={styles.timeBlock}>
                <Text style={styles.timeLabel}>إنصراف</Text>
                <Text style={styles.timeValue}>{formatTime(item.check_out_time)}</Text>
              </View>
              <View style={styles.timeBlock}>
                <Text style={styles.timeLabel}>ساعات</Text>
                <Text style={styles.timeValue}>{item.worked_hours || 0} س</Text>
              </View>
            </View>
            {item.total_deduction > 0 && (
              <Text style={styles.deduction}>خصم: {item.total_deduction} ج.س</Text>
            )}
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>لا توجد سجلات حضور</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  monthNav: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 16, backgroundColor: '#fff', elevation: 2 },
  navBtn: { fontSize: 20, color: '#059669', paddingHorizontal: 16 },
  monthTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937' },
  actionButtons: { flexDirection: 'row-reverse', gap: 10, paddingHorizontal: 16, paddingTop: 12 },
  actionBtn: { flex: 1, backgroundColor: '#059669', borderRadius: 10, padding: 12, alignItems: 'center', elevation: 2 },
  actionBtnText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  card: { backgroundColor: '#fff', marginHorizontal: 16, marginTop: 12, borderRadius: 12, padding: 16, elevation: 2 },
  cardHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  date: { fontSize: 15, fontWeight: '600', color: '#374151' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  times: { flexDirection: 'row-reverse', justifyContent: 'space-around' },
  timeBlock: { alignItems: 'center' },
  timeLabel: { fontSize: 12, color: '#9ca3af' },
  timeValue: { fontSize: 16, fontWeight: 'bold', color: '#1f2937', marginTop: 2 },
  deduction: { marginTop: 8, textAlign: 'left', color: '#ef4444', fontSize: 13, fontWeight: '600' },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 40, fontSize: 16 },
});
