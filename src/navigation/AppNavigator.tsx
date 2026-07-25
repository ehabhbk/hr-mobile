import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { useAuth } from '../context/AuthContext';

import LoginScreen from '../screens/LoginScreen';
import AttendanceScreen from '../screens/AttendanceScreen';
import LeaveScreen from '../screens/LeaveScreen';
import LeaveRequestScreen from '../screens/LeaveRequestScreen';
import SalaryScreen from '../screens/SalaryScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProfileEditScreen from '../screens/ProfileEditScreen';
import ExpenseScreen from '../screens/ExpenseScreen';
import ExcuseRequestScreen from '../screens/ExcuseRequestScreen';
import MobileCalendarScreen from '../screens/MobileCalendarScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabIcon({ icon, focused }: { icon: string; focused: boolean }) {
  return <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>{icon}</Text>;
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#059669',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: { paddingBottom: 4, height: 56 },
        headerStyle: { backgroundColor: '#059669' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} options={{
        title: 'الرئيسية',
        tabBarIcon: ({ focused }) => <TabIcon icon="🏠" focused={focused} />,
      }} />
      <Tab.Screen name="Attendance" component={AttendanceScreen} options={{
        title: 'الحضور',
        tabBarIcon: ({ focused }) => <TabIcon icon="⏰" focused={focused} />,
      }} />
      <Tab.Screen name="Leaves" component={LeaveScreen} options={{
        title: 'الإجازات',
        tabBarIcon: ({ focused }) => <TabIcon icon="🏖️" focused={focused} />,
      }} />
      <Tab.Screen name="Expense" component={ExpenseScreen} options={{
        title: 'المصروفات',
        tabBarIcon: ({ focused }) => <TabIcon icon="💵" focused={focused} />,
      }} />
      <Tab.Screen name="Salary" component={SalaryScreen} options={{
        title: 'الراتب',
        tabBarIcon: ({ focused }) => <TabIcon icon="💰" focused={focused} />,
      }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{
        title: 'حسابي',
        tabBarIcon: ({ focused }) => <TabIcon icon="👤" focused={focused} />,
      }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <Stack.Screen name="Main" component={MainTabs} />
        )}
        <Stack.Screen name="LeaveRequest" component={LeaveRequestScreen}
          options={{ headerShown: true, title: 'طلب إجازة', headerStyle: { backgroundColor: '#059669' }, headerTintColor: '#fff' }} />
        <Stack.Screen name="ProfileEdit" component={ProfileEditScreen}
          options={{ headerShown: true, title: 'تعديل الملف الشخصي', headerStyle: { backgroundColor: '#059669' }, headerTintColor: '#fff' }} />
        <Stack.Screen name="ExcuseRequest" component={ExcuseRequestScreen}
          options={{ headerShown: true, title: 'طلب عذر حضور', headerStyle: { backgroundColor: '#059669' }, headerTintColor: '#fff' }} />
        <Stack.Screen name="Calendar" component={MobileCalendarScreen}
          options={{ headerShown: true, title: 'تقويم الحضور', headerStyle: { backgroundColor: '#059669' }, headerTintColor: '#fff' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
