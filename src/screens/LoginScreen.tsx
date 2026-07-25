import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getApiUrl, setApiUrl } from '../services/api';

export default function LoginScreen() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [serverUrl, setServerUrl] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getApiUrl().then((url) => {
      const base = url.replace(/\/api\/?$/, '');
      setServerUrl(base);
    });
  }, []);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('خطأ', 'يرجى إدخال اسم المستخدم وكلمة المرور');
      return;
    }
    setLoading(true);
    try {
      if (serverUrl) {
        await setApiUrl(serverUrl);
      }
      await login(username, password);
    } catch (err: any) {
      Alert.alert('خطأ', err.response?.data?.message || 'فشل تسجيل الدخول. تأكد من عنوان السيرفر وكلمة المرور.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.inner}>
        <Text style={styles.logo}>🏢</Text>
        <Text style={styles.title}>نظام إدارة الموارد البشرية</Text>
        <Text style={styles.subtitle}>Jawda HR</Text>

        <View style={styles.form}>
          <Text style={styles.label}>اسم المستخدم</Text>
          <TextInput style={styles.input} value={username} onChangeText={setUsername} placeholder="اسم المستخدم" autoCapitalize="none" />

          <Text style={styles.label}>كلمة المرور</Text>
          <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />

          {!showSettings && (
            <TouchableOpacity onPress={() => setShowSettings(true)} style={{ marginBottom: 12 }}>
              <Text style={{ color: '#6b7280', fontSize: 12, textAlign: 'center' }}>⚙ إعدادات السيرفر</Text>
            </TouchableOpacity>
          )}

          {showSettings && (
            <>
              <Text style={styles.label}>عنوان السيرفر</Text>
              <TextInput
                style={styles.input}
                value={serverUrl}
                onChangeText={setServerUrl}
                placeholder="http://192.168.1.x/hr-app/public"
                autoCapitalize="none"
                keyboardType="url"
              />
            </>
          )}

          <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>تسجيل الدخول</Text>}
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#059669' },
  inner: { flex: 1, justifyContent: 'center', padding: 30 },
  logo: { fontSize: 64, textAlign: 'center', marginBottom: 10 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 4 },
  subtitle: { fontSize: 16, color: '#d1fae5', textAlign: 'center', marginBottom: 40 },
  form: { backgroundColor: '#fff', borderRadius: 16, padding: 24, elevation: 4 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6, textAlign: 'right' },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 10, padding: 12, fontSize: 16, marginBottom: 16, textAlign: 'right', backgroundColor: '#f9fafb' },
  button: { backgroundColor: '#059669', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
});
