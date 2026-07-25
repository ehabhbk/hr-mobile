import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Alert, TextInput, Modal } from 'react-native';
import api from '../services/api';
import { employeeAPI } from '../services/api';

const STATUS_COLORS: Record<string, string> = {
  pending: '#f59e0b',
  approved: '#10b981',
  rejected: '#ef4444',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'قيد المراجعة',
  approved: 'مقبول',
  rejected: 'مرفوض',
};

export default function ExpenseScreen() {
  const [expenses, setExpenses] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ category: '', amount: '', description: '', expense_date: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadExpenses = async () => {
    try {
      const res = await api.get('/expenses');
      setExpenses(res.data?.data?.data || res.data?.data || []);
    } catch {}
  };

  useEffect(() => { loadExpenses(); }, []);

  const onRefresh = async () => { setRefreshing(true); await loadExpenses(); setRefreshing(false); };

  const handleSubmit = async () => {
    if (!form.category || !form.amount || !form.expense_date) {
      Alert.alert('تنبيه', 'الرجاء ملء جميع الحقول المطلوبة');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/expenses', {
        employee_id: 0,
        category: form.category,
        amount: parseFloat(form.amount),
        expense_date: form.expense_date,
        description: form.description,
      });
      Alert.alert('نجاح', 'تم إرسال طلب المصروفات');
      setShowModal(false);
      setForm({ category: '', amount: '', description: '', expense_date: '' });
      loadExpenses();
    } catch (err: any) {
      Alert.alert('خطأ', err.response?.data?.message || 'حدث خطأ');
    } finally {
      setSubmitting(false);
    }
  };

  const fmt = (n: number) => n?.toLocaleString('ar-SD') || '0';

  return (
    <View style={styles.container}>
      <FlatList
        data={expenses}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.headerTitle}>مصروفاتي</Text>
            <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
              <Text style={styles.addBtnText}>+ طلب جديد</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{item.category}</Text>
              <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] || '#9ca3af' }]}>
                <Text style={styles.statusText}>{STATUS_LABELS[item.status] || item.status}</Text>
              </View>
            </View>
            <Text style={styles.cardAmount}>{fmt(item.amount)} ج.س</Text>
            <Text style={styles.cardDate}>{item.expense_date}</Text>
            {item.description ? <Text style={styles.cardDesc}>{item.description}</Text> : null}
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>لا توجد مصروفات مسجلة</Text>}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>طلب مصروفات جديد</Text>

            <Text style={styles.label}>الفئة</Text>
            <TextInput style={styles.input} value={form.category}
              onChangeText={(v) => setForm({ ...form, category: v })}
              placeholder="مثل: نقل، وجبات" placeholderTextColor="#9ca3af" />

            <Text style={styles.label}>المبلغ (ج.س)</Text>
            <TextInput style={styles.input} value={form.amount}
              onChangeText={(v) => setForm({ ...form, amount: v })}
              keyboardType="numeric" placeholder="0.00" placeholderTextColor="#9ca3af" />

            <Text style={styles.label}>التاريخ (YYYY-MM-DD)</Text>
            <TextInput style={styles.input} value={form.expense_date}
              onChangeText={(v) => setForm({ ...form, expense_date: v })}
              placeholder="2026-07-25" placeholderTextColor="#9ca3af" />

            <Text style={styles.label}>الوصف</Text>
            <TextInput style={[styles.input, { height: 60 }]} value={form.description}
              onChangeText={(v) => setForm({ ...form, description: v })}
              multiline placeholder="تفاصيل..." placeholderTextColor="#9ca3af" />

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}>
                <Text style={styles.cancelText}>إلغاء</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.submitBtn, submitting && { opacity: 0.6 }]}
                onPress={handleSubmit} disabled={submitting}>
                <Text style={styles.submitText}>{submitting ? 'جاري...' : 'إرسال'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#1f2937' },
  addBtn: { backgroundColor: '#059669', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10, elevation: 2 },
  cardHeader: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#1f2937' },
  statusBadge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  statusText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  cardAmount: { fontSize: 18, fontWeight: 'bold', color: '#059669', textAlign: 'right', marginBottom: 4 },
  cardDate: { fontSize: 13, color: '#6b7280', textAlign: 'right' },
  cardDesc: { fontSize: 13, color: '#4b5563', marginTop: 4, textAlign: 'right' },
  empty: { textAlign: 'center', color: '#9ca3af', marginTop: 40, fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#1f2937', textAlign: 'center', marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 4, textAlign: 'right' },
  input: {
    backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#d1d5db', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 8, fontSize: 14, color: '#1f2937', marginBottom: 12, textAlign: 'right',
  },
  modalActions: { flexDirection: 'row-reverse', gap: 10, marginTop: 8 },
  cancelBtn: { flex: 1, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: '#d1d5db', alignItems: 'center' },
  cancelText: { color: '#6b7280', fontSize: 14, fontWeight: '600' },
  submitBtn: { flex: 1, padding: 12, borderRadius: 10, backgroundColor: '#059669', alignItems: 'center' },
  submitText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
});
