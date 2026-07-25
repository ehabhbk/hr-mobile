import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert } from 'react-native';
import api from '../services/api';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';

export default function ProfileEditScreen() {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [form, setForm] = useState({
    phone: '',
    phone_country_code: '+249',
    address: '',
    email: '',
    bank_name: '',
    bank_account: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await api.get('/me');
      const emp = res.data?.employee || res.data;
      setForm({
        phone: emp?.phone || '',
        phone_country_code: emp?.phone_country_code || '+249',
        address: emp?.address || '',
        email: emp?.email || '',
        bank_name: emp?.bank_name || '',
        bank_account: emp?.bank_account || '',
      });
    } catch {}
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await api.put('/me/profile', form);
      Alert.alert('نجاح', 'تم تحديث الملف الشخصي', [
        { text: 'حسناً', onPress: () => navigation.goBack() },
      ]);
    } catch (err: any) {
      Alert.alert('خطأ', err.response?.data?.message || 'حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.title}>تعديل المعلومات الشخصية</Text>

      <Text style={styles.label}>البريد الإلكتروني</Text>
      <TextInput style={styles.input} value={form.email} onChangeText={(v) => setForm({ ...form, email: v })}
        keyboardType="email-address" placeholder="example@email.com" placeholderTextColor="#9ca3af" />

      <Text style={styles.label}>رمز الدولة</Text>
      <TextInput style={styles.input} value={form.phone_country_code} onChangeText={(v) => setForm({ ...form, phone_country_code: v })}
        placeholder="+249" placeholderTextColor="#9ca3af" />

      <Text style={styles.label}>رقم الهاتف</Text>
      <TextInput style={styles.input} value={form.phone} onChangeText={(v) => setForm({ ...form, phone: v })}
        keyboardType="phone-pad" placeholder="09xxxxxxxx" placeholderTextColor="#9ca3af" />

      <Text style={styles.label}>العنوان</Text>
      <TextInput style={[styles.input, { height: 60 }]} value={form.address} onChangeText={(v) => setForm({ ...form, address: v })}
        multiline placeholder="المدينة، المنطقة..." placeholderTextColor="#9ca3af" />

      <Text style={styles.label}>اسم البنك</Text>
      <TextInput style={styles.input} value={form.bank_name} onChangeText={(v) => setForm({ ...form, bank_name: v })}
        placeholder="اسم البنك" placeholderTextColor="#9ca3af" />

      <Text style={styles.label}>رقم الحساب البنكي</Text>
      <TextInput style={styles.input} value={form.bank_account} onChangeText={(v) => setForm({ ...form, bank_account: v })}
        placeholder="رقم الحساب" placeholderTextColor="#9ca3af" />

      <TouchableOpacity style={[styles.saveBtn, loading && { opacity: 0.6 }]} onPress={handleSave} disabled={loading}>
        <Text style={styles.saveText}>{loading ? 'جاري الحفظ...' : '💾 حفظ التغييرات'}</Text>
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
  saveBtn: { backgroundColor: '#059669', borderRadius: 12, padding: 14, alignItems: 'center', marginTop: 8 },
  saveText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
