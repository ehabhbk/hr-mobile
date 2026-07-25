import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, Image } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import api from '../services/api';
import { useNavigation } from '@react-navigation/native';

const EXCUSE_TYPES = [
  { value: 'late', label: 'تأخر', icon: '⏰' },
  { value: 'absence', label: 'غياب', icon: '🚫' },
  { value: 'early_leave', label: 'خروج مبكر', icon: '🚪' },
];

export default function ExcuseRequestScreen() {
  const navigation = useNavigation();
  const [type, setType] = useState('late');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  const [attachment, setAttachment] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('تنبيه', 'يجب منح صلاحية الوصول للصور');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      allowsEditing: true,
    });
    if (!result.canceled && result.assets?.[0]) {
      setAttachment(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('تنبيه', 'يجب منح صلاحية الكاميرا');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      allowsEditing: true,
    });
    if (!result.canceled && result.assets?.[0]) {
      setAttachment(result.assets[0].uri);
    }
  };

  const handleSubmit = async () => {
    if (!reason.trim()) {
      Alert.alert('تنبيه', 'الرجاء كتابة سبب العذر');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('employee_id', '0');
      formData.append('date', date);
      formData.append('type', type);
      formData.append('reason', reason);
      if (attachment) {
        const filename = attachment.split('/').pop() || 'photo.jpg';
        const ext = filename.split('.').pop()?.toLowerCase() || 'jpg';
        formData.append('attachment', {
          uri: attachment,
          name: filename,
          type: `image/${ext === 'jpg' ? 'jpeg' : ext}`,
        } as any);
      }
      await api.post('/attendance-excuses', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('نجاح', 'تم إرسال طلب العذر بنجاح', [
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
      <Text style={styles.title}>طلب عذر حضور</Text>

      <Text style={styles.label}>نوع العذر</Text>
      <View style={styles.typeGrid}>
        {EXCUSE_TYPES.map((et) => (
          <TouchableOpacity
            key={et.value}
            style={[styles.typeChip, type === et.value && styles.typeChipActive]}
            onPress={() => setType(et.value)}
          >
            <Text style={styles.typeIcon}>{et.icon}</Text>
            <Text style={[styles.typeLabel, type === et.value && styles.typeLabelActive]}>
              {et.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>التاريخ</Text>
      <TextInput
        style={styles.input}
        value={date}
        onChangeText={setDate}
        placeholder="2026-07-25"
        placeholderTextColor="#9ca3af"
      />

      <Text style={styles.label}>سبب العذر *</Text>
      <TextInput
        style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
        value={reason}
        onChangeText={setReason}
        multiline
        placeholder="اكتب تفاصيل سبب التأخر أو الغياب..."
        placeholderTextColor="#9ca3af"
      />

      <Text style={styles.label}>مرفق (اختياري)</Text>
      <View style={styles.attachmentSection}>
        <TouchableOpacity style={styles.pickBtn} onPress={pickImage}>
          <Text style={styles.pickBtnText}>📷 من المعرض</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.pickBtn} onPress={takePhoto}>
          <Text style={styles.pickBtnText}>📸 التقط صورة</Text>
        </TouchableOpacity>
      </View>

      {attachment && (
        <View style={styles.previewContainer}>
          <Image source={{ uri: attachment }} style={styles.preview} resizeMode="cover" />
          <TouchableOpacity style={styles.removeBtn} onPress={() => setAttachment(null)}>
            <Text style={styles.removeBtnText}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity
        style={[styles.submitBtn, loading && { opacity: 0.6 }]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.submitText}>{loading ? 'جاري الإرسال...' : '📨 إرسال طلب العذر'}</Text>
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
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#1f2937', marginBottom: 16, textAlign: 'right',
  },
  typeGrid: { flexDirection: 'row-reverse', gap: 8, marginBottom: 16 },
  typeChip: {
    flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 12,
    backgroundColor: '#fff', borderWidth: 2, borderColor: '#e5e7eb',
  },
  typeChipActive: { backgroundColor: '#ecfdf5', borderColor: '#059669' },
  typeIcon: { fontSize: 24, marginBottom: 4 },
  typeLabel: { fontSize: 13, color: '#6b7280', fontWeight: '500' },
  typeLabelActive: { color: '#059669', fontWeight: 'bold' },
  attachmentSection: { flexDirection: 'row-reverse', gap: 10, marginBottom: 16 },
  pickBtn: {
    flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: '#d1d5db',
    borderRadius: 10, padding: 12, alignItems: 'center',
  },
  pickBtnText: { fontSize: 14, color: '#374151', fontWeight: '500' },
  previewContainer: { position: 'relative', marginBottom: 16, borderRadius: 12, overflow: 'hidden' },
  preview: { width: '100%', height: 200, borderRadius: 12 },
  removeBtn: {
    position: 'absolute', top: 8, left: 8, backgroundColor: '#ef4444',
    width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center',
  },
  removeBtnText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  submitBtn: { backgroundColor: '#059669', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
