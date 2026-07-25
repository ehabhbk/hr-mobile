import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import api from '../services/api';

const DAYS = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

const STATUS_COLORS: Record<string, string> = {
  present: '#10b981',
  absent: '#ef4444',
  late: '#f59e0b',
  leave: '#3b82f6',
  rest: '#e5e7eb',
};

const STATUS_LABELS: Record<string, string> = {
  present: 'حضور',
  absent: 'غياب',
  late: 'متأخر',
  leave: 'إجازة',
  rest: 'عطلة',
};

export default function MobileCalendarScreen() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [attendance, setAttendance] = useState<Record<string, string>>({});
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const fetchAttendance = async () => {
    try {
      const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;
      const res = await api.get('/attendance-records', { params: { month: monthStr, employee_id: 'me' } });
      const records = res.data?.data?.data || res.data?.data || [];
      const map: Record<string, string> = {};
      records.forEach((r: any) => {
        const dateStr = r.date;
        if (r.is_on_leave || r.active_leave) map[dateStr] = 'leave';
        else if (r.is_absent) map[dateStr] = 'absent';
        else if (r.is_late) map[dateStr] = 'late';
        else map[dateStr] = 'present';
      });
      const newMap: Record<string, string> = {};
      for (let d = 1; d <= daysInMonth; d++) {
        const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        if (map[ds]) { newMap[ds] = map[ds]; continue; }
        const dow = new Date(year, month, d).getDay();
        if (dow === 5 || dow === 6) newMap[ds] = 'rest';
      }
      setAttendance(newMap);
    } catch {}
  };

  useEffect(() => { fetchAttendance(); }, [year, month]);

  const onRefresh = async () => { setRefreshing(true); await fetchAttendance(); setRefreshing(false); };

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const getDayStyle = (day: number) => {
    const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const status = attendance[ds];
    if (!status) return styles.dayDefault;
    const color = STATUS_COLORS[status];
    if (!color) return styles.dayDefault;
    return [styles.dayDefault, { backgroundColor: color + '22', borderColor: color }];
  };

  const getDayTextStyle = (day: number) => {
    const ds = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const status = attendance[ds];
    if (!status) return styles.dayText;
    const color = STATUS_COLORS[status];
    return [styles.dayText, { color: color || '#374151', fontWeight: '600' as const }];
  };

  const selectedDateStr = selectedDay
    ? `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`
    : null;
  const selectedStatus = selectedDateStr ? attendance[selectedDateStr] : null;

  const renderWeeks = () => {
    const weeks: React.ReactNode[] = [];
    let dayCounter = 1;
    for (let w = 0; w < 6; w++) {
      const days: React.ReactNode[] = [];
      for (let d = 0; d < 7; d++) {
        if ((w === 0 && d < firstDayOfWeek) || dayCounter > daysInMonth) {
          days.push(<View key={`empty-${w}-${d}`} style={styles.dayCell} />);
        } else {
          const currentDay = dayCounter;
          days.push(
            <TouchableOpacity
              key={currentDay}
              style={[styles.dayCell, getDayStyle(currentDay), selectedDay === currentDay && styles.daySelected]}
              onPress={() => setSelectedDay(selectedDay === currentDay ? null : currentDay)}
            >
              <Text style={getDayTextStyle(currentDay)}>{currentDay}</Text>
            </TouchableOpacity>
          );
          dayCounter++;
        }
      }
      weeks.push(<View key={`week-${w}`} style={styles.weekRow}>{days}</View>);
      if (dayCounter > daysInMonth) break;
    }
    return weeks;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 30 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.monthNav}>
        <TouchableOpacity onPress={prevMonth}><Text style={styles.navBtn}>◀</Text></TouchableOpacity>
        <Text style={styles.monthTitle}>{MONTHS[month]} {year}</Text>
        <TouchableOpacity onPress={nextMonth}><Text style={styles.navBtn}>▶</Text></TouchableOpacity>
      </View>

      <View style={styles.daysHeader}>
        {DAYS.map((d) => (
          <View key={d} style={styles.dayHeaderCell}>
            <Text style={styles.dayHeaderText}>{d}</Text>
          </View>
        ))}
      </View>

      <View style={styles.calendarGrid}>{renderWeeks()}</View>

      {selectedDay && selectedStatus && (
        <View style={styles.detailCard}>
          <Text style={styles.detailDate}>
            {selectedDay} {MONTHS[month]} {year}
          </Text>
          <View style={[styles.detailBadge, { backgroundColor: STATUS_COLORS[selectedStatus] || '#9ca3af' }]}>
            <Text style={styles.detailBadgeText}>{STATUS_LABELS[selectedStatus] || selectedStatus}</Text>
          </View>
        </View>
      )}

      <View style={styles.legendContainer}>
        {Object.entries(STATUS_LABELS).map(([key, label]) => (
          <View key={key} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: STATUS_COLORS[key] }]} />
            <Text style={styles.legendText}>{label}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  monthNav: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 16, backgroundColor: '#fff', elevation: 2 },
  navBtn: { fontSize: 20, color: '#059669', paddingHorizontal: 20 },
  monthTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937' },
  daysHeader: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  dayHeaderCell: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  dayHeaderText: { fontSize: 12, fontWeight: '600', color: '#6b7280' },
  calendarGrid: { backgroundColor: '#fff', paddingHorizontal: 4, paddingTop: 4 },
  weekRow: { flexDirection: 'row', marginBottom: 4 },
  dayCell: { flex: 1, aspectRatio: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 8, margin: 2 },
  dayDefault: { borderWidth: 0 },
  daySelected: { borderWidth: 2, borderColor: '#059669' },
  dayText: { fontSize: 14, color: '#374151' },
  detailCard: {
    flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: '#fff', margin: 16, borderRadius: 12, padding: 16, elevation: 2,
  },
  detailDate: { fontSize: 16, fontWeight: '600', color: '#1f2937' },
  detailBadge: { borderRadius: 12, paddingHorizontal: 14, paddingVertical: 6 },
  detailBadgeText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  legendContainer: { flexDirection: 'row-reverse', flexWrap: 'wrap', justifyContent: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8 },
  legendItem: { flexDirection: 'row-reverse', alignItems: 'center', gap: 4 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: '#6b7280' },
});
