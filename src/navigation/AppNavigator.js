import React, { useContext, useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Badge } from 'react-native-paper';
import { View, StyleSheet } from 'react-native';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import OTPVerificationScreen from '../screens/auth/OTPVerificationScreen';

// Patient Screens
import PatientHomeScreen from '../screens/patient/PatientHomeScreen';
import DoctorListScreen from '../screens/patient/DoctorListScreen';
import PatientDoctorProfileScreen from '../screens/patient/DoctorProfileScreen';
import BookAppointmentScreen from '../screens/patient/BookAppointmentScreen';
import PatientAppointmentsScreen from '../screens/patient/PatientAppointmentsScreen';
import PatientChatScreen from '../screens/patient/PatientChatScreen';
import PatientProfileScreen from '../screens/patient/PatientProfileScreen';
import MedicalRecordsScreen from '../screens/patient/MedicalRecordsScreen';
import PaymentScreen from '../screens/patient/PaymentScreen';

// Doctor Screens
import DoctorHomeScreen from '../screens/doctor/DoctorHomeScreen';
import DoctorAppointmentsScreen from '../screens/doctor/DoctorAppointmentsScreen';
import DoctorChatScreen from '../screens/doctor/DoctorChatScreen';
import DoctorProfileScreen from '../screens/doctor/DoctorProfileScreen';
import CreatePrescriptionScreen from '../screens/doctor/CreatePrescriptionScreen';
import DoctorEarningsScreen from '../screens/doctor/DoctorEarningsScreen';
import DoctorReviewsScreen from '../screens/doctor/DoctorReviewsScreen';

// Common Screens
import VideoCallScreen from '../screens/common/VideoCallScreen';
import ChatScreen from '../screens/common/ChatScreen';
import PostCallScreen from '../screens/common/PostCallScreen';
import NotificationsScreen from '../screens/common/NotificationsScreen';
import DisputeScreen from '../screens/common/DisputeScreen';
import PrescriptionViewScreen from '../screens/common/PrescriptionViewScreen';
import WriteReviewScreen from '../screens/common/WriteReviewScreen';

// Admin Screens
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AdminDoctorsScreen from '../screens/admin/AdminDoctorsScreen';
import AdminPatientsScreen from '../screens/admin/AdminPatientsScreen';
import AdminDisputesScreen from '../screens/admin/AdminDisputesScreen';
import AdminTransactionsScreen from '../screens/admin/AdminTransactionsScreen';

// Context
import { AuthContext } from '../contexts/AuthContext';

// Stack Navigators
const Stack = createStackNavigator();
const AuthStack = createStackNavigator();
const PatientStack = createStackNavigator();
const DoctorStack = createStackNavigator();

// Tab Navigators
const Tab = createBottomTabNavigator();
const PatientTab = createBottomTabNavigator();
const DoctorTab = createBottomTabNavigator();
const AdminTab = createBottomTabNavigator();
const TopTab = createMaterialTopTabNavigator();

// Auth Navigator
const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Onboarding" component={OnboardingScreen} />
    <AuthStack.Screen name="Login" component={LoginScreen} />
    <AuthStack.Screen name="Register" component={RegisterScreen} />
    <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
    <AuthStack.Screen name="OTPVerification" component={OTPVerificationScreen} />
  </AuthStack.Navigator>
);

// Patient Appointments Tab Navigator
const PatientAppointmentsTabNavigator = () => {
  const { colors } = useTheme();
  
  return (
    <TopTab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#757575',
        tabBarIndicatorStyle: { backgroundColor: colors.primary },
        tabBarLabelStyle: { fontSize: 12, fontWeight: 'bold' },
      }}
    >
      <TopTab.Screen name="Upcoming" component={PatientAppointmentsScreen} initialParams={{ filter: 'upcoming' }} />
      <TopTab.Screen name="Past" component={PatientAppointmentsScreen} initialParams={{ filter: 'past' }} />
      <TopTab.Screen name="Cancelled" component={PatientAppointmentsScreen} initialParams={{ filter: 'cancelled' }} />
    </TopTab.Navigator>
  );
};

// Doctor Appointments Tab Navigator
const DoctorAppointmentsTabNavigator = () => {
  const { colors } = useTheme();
  
  return (
    <TopTab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#757575',
        tabBarIndicatorStyle: { backgroundColor: colors.primary },
        tabBarLabelStyle: { fontSize: 12, fontWeight: 'bold' },
      }}
    >
      <TopTab.Screen name="Today" component={DoctorAppointmentsScreen} initialParams={{ filter: 'today' }} />
      <TopTab.Screen name="Upcoming" component={DoctorAppointmentsScreen} initialParams={{ filter: 'upcoming' }} />
      <TopTab.Screen name="Past" component={DoctorAppointmentsScreen} initialParams={{ filter: 'past' }} />
    </TopTab.Navigator>
  );
};

// Patient Tab Navigator
const PatientTabNavigator = () => {
  const { colors } = useTheme();
  const [unreadNotifications, setUnreadNotifications] = useState(3);
  
  return (
    <PatientTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#757575',
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
      }}
    >
      <PatientTab.Screen
        name="Home"
        component={PatientHomeNavigator}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={color} size={size} />
          ),
        }}
      />
      <PatientTab.Screen
        name="Appointments"
        component={PatientAppointmentsTabNavigator}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar" color={color} size={size} />
          ),
        }}
      />
      <PatientTab.Screen
        name="Chat"
        component={PatientChatScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubbles" color={color} size={size} />
          ),
        }}
      />
      <PatientTab.Screen
        name="Profile"
        component={PatientProfileScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person" color={color} size={size} />
          ),
        }}
      />
      <PatientTab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <View>
              <Ionicons name="notifications" color={color} size={size} />
              {unreadNotifications > 0 && (
                <Badge
                  size={16}
                  style={styles.badge}
                >
                  {unreadNotifications}
                </Badge>
              )}
            </View>
          ),
        }}
      />
    </PatientTab.Navigator>
  );
};

// Patient Home Navigator
const PatientHomeNavigator = () => (
  <PatientStack.Navigator>
    <PatientStack.Screen name="PatientHome" component={PatientHomeScreen} options={{ headerShown: false }} />
    <PatientStack.Screen name="DoctorList" component={DoctorListScreen} options={{ title: 'Find Doctors' }} />
    <PatientStack.Screen name="DoctorProfile" component={PatientDoctorProfileScreen} options={{ title: 'Doctor Profile' }} />
    <PatientStack.Screen name="BookAppointment" component={BookAppointmentScreen} options={{ title: 'Book Appointment' }} />
    <PatientStack.Screen name="MedicalRecords" component={MedicalRecordsScreen} options={{ title: 'Medical Records' }} />
    <PatientStack.Screen name="VideoCall" component={VideoCallScreen} options={{ headerShown: false }} />
    <PatientStack.Screen name="PostCall" component={PostCallScreen} options={{ title: 'Call Summary' }} />
    <PatientStack.Screen name="Chat" component={ChatScreen} options={{ headerShown: false }} />
    <PatientStack.Screen name="Payment" component={PaymentScreen} options={{ title: 'Payment' }} />
    <PatientStack.Screen name="PrescriptionView" component={PrescriptionViewScreen} options={{ title: 'Prescription' }} />
    <PatientStack.Screen name="Dispute" component={DisputeScreen} options={{ title: 'Dispute Details' }} />
    <PatientStack.Screen name="WriteReview" component={WriteReviewScreen} options={{ title: 'Write a Review' }} />
  </PatientStack.Navigator>
);

// Doctor Tab Navigator
const DoctorTabNavigator = () => {
  const { colors } = useTheme();
  const [unreadNotifications, setUnreadNotifications] = useState(2);
  
  return (
    <DoctorTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#757575',
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
      }}
    >
      <DoctorTab.Screen
        name="Home"
        component={DoctorHomeScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home" color={color} size={size} />
          ),
        }}
      />
      <DoctorTab.Screen
        name="Appointments"
        component={DoctorAppointmentsTabNavigator}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="calendar" color={color} size={size} />
          ),
        }}
      />
      <DoctorTab.Screen
        name="Chat"
        component={DoctorChatScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubbles" color={color} size={size} />
          ),
        }}
      />
      <DoctorTab.Screen
        name="Earnings"
        component={DoctorEarningsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cash" color={color} size={size} />
          ),
        }}
      />
      <DoctorTab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <View>
              <Ionicons name="notifications" color={color} size={size} />
              {unreadNotifications > 0 && (
                <Badge
                  size={16}
                  style={styles.badge}
                >
                  {unreadNotifications}
                </Badge>
              )}
            </View>
          ),
        }}
      />
    </DoctorTab.Navigator>
  );
};

// Admin Tab Navigator
const AdminTabNavigator = () => {
  const { colors } = useTheme();
  
  return (
    <AdminTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#757575',
        tabBarStyle: {
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
      }}
    >
      <AdminTab.Screen
        name="Dashboard"
        component={AdminDashboardScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="grid" color={color} size={size} />
          ),
        }}
      />
      <AdminTab.Screen
        name="Doctors"
        component={AdminDoctorsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="medkit" color={color} size={size} />
          ),
        }}
      />
      <AdminTab.Screen
        name="Patients"
        component={AdminPatientsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="people" color={color} size={size} />
          ),
        }}
      />
      <AdminTab.Screen
        name="Transactions"
        component={AdminTransactionsScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cash" color={color} size={size} />
          ),
        }}
      />
      <AdminTab.Screen
        name="Disputes"
        component={AdminDisputesScreen}
        options={{
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="warning" color={color} size={size} />
          ),
        }}
      />
    </AdminTab.Navigator>
  );
};

// Doctor Stack Navigator
const DoctorStackNavigator = () => (
  <DoctorStack.Navigator>
    <DoctorStack.Screen name="DoctorTabs" component={DoctorTabNavigator} options={{ headerShown: false }} />
    <DoctorStack.Screen name="CreatePrescription" component={CreatePrescriptionScreen} options={{ title: 'Create Prescription' }} />
    <DoctorStack.Screen name="VideoCall" component={VideoCallScreen} options={{ headerShown: false }} />
    <DoctorStack.Screen name="PostCall" component={PostCallScreen} options={{ title: 'Call Summary' }} />
    <DoctorStack.Screen name="Chat" component={ChatScreen} options={{ headerShown: false }} />
    <DoctorStack.Screen name="DoctorEarnings" component={DoctorEarningsScreen} options={{ title: 'Earnings' }} />
    <DoctorStack.Screen name="DoctorReviews" component={DoctorReviewsScreen} options={{ title: 'My Reviews' }} />
    <DoctorStack.Screen name="Dispute" component={DisputeScreen} options={{ title: 'Dispute Details' }} />
  </DoctorStack.Navigator>
);

// Main App Navigator
const AppNavigator = () => {
  const { state } = useContext(AuthContext);
  
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!state?.isAuthenticated ? (
          // Auth screens
          <Stack.Screen name="Auth" component={AuthNavigator} />
        ) : (
          // Main app screens based on user role
          <>
            {state.userRole === 'patient' && (
              <Stack.Screen name="PatientMain" component={PatientTabNavigator} />
            )}
            
            {state.userRole === 'doctor' && (
              <Stack.Screen name="DoctorMain" component={DoctorStackNavigator} />
            )}
            
            {state.userRole === 'admin' && (
              <Stack.Screen name="AdminMain" component={AdminTabNavigator} />
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
  },
});

export default AppNavigator;