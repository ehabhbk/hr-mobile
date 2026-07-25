import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, Platform } from 'react-native';
import { employeeAPI } from '../services/api';
import { useNavigation } from '@react-navigation/native';

const LEAVE_TYPES = [
  { value: 'official', label: 'إجازة رسمية' },
  { value: 'sick', label: 'إجازة مرضية' },
  { value: 'maternity', label: 'إجازة أمومة' },
  { value: 'hajj', label: 'إجازة حج' },
  { value: 'unpaid', label: 'إجازة بدون مرتب' },
];

export default function LeaveRequestScreen() {
  const navigation = useNavigation();
  const [type, setType] = useState('sick');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!fromDate || !toDate) {
      Alert.alert('تنبيه', 'الرجاء اختيار تاريخ البداية والنهاية');
      return;
    }
    setLoading(true);
    try {
      await employeeAPI.createLeave({ type, from_date: fromDate, to_date: toDate, reason });
      Alert.alert('نجاح', 'تم إرسال طلب الإجازة', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert('خطأ', err.response?.data?.message || 'حدث خطأ أثناء إرسال الطلب');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.title}>طلب إجازة جديد</Text>

      <Text style={styles.label}>نوع الإجازة</Text>
      <View style={styles.typeGrid}>
        {LEAVE_TYPES.map((lt) => (
          <TouchableOpacity
            key={lt.value}
            style={[styles.typeChip, type === lt.value && styles.typeChipActive]}
            onPress={() => setType(lt.value)}
          >
            <Text style={[styles.typeChipText, type === lt.value && styles.typeChipTextActive]}>
              {lt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>من تاريخ (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={fromDate}
        onChangeText={setFromDate}
        placeholder="2026-07-25"
        placeholderTextColor="#9ca3af"
      />

      <Text style={styles.label}>إلى تاريخ (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={toDate}
        onChangeText={setToDate}
        placeholder="2026-07-30"
        placeholderTextColor="#9ca3af"
      />

      <Text style={styles.label}>السبب</Text>
      <TextInput
        style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
        value={reason}
        onChangeText={setReason}
        multiline
        placeholder="اكتب سبب الإجازة..."
        placeholderTextColor="#9ca3af"
      />

      <TouchableOpacity
        style={[styles.submitBtn, loading && { opacity: 0.6 }]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.submitText}>{loading ? 'جاري الإرسال...' : 'إرسال الطلب'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  title: { fontSize: 20, fontWeight: 'bold', color: '#1f2937', marginBottom: 20, textAlign: 'center' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6, textAlign: 'right' },
  input: {
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#1f2937', marginBottom: 16,
  },
  typeGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  typeChip: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
    backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db',
  },
  typeChipActive: { backgroundColor: '#059669', borderColor: '#059669' },
  typeChipText: { fontSize: 13, color: '#6b7280' },
  typeChipTextActive: { color: '#fff', fontWeight: '600' },
  submitBtn: { backgroundColor: '#059669', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
