import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import {
  Text,
  Title,
  Paragraph,
  Card,
  Avatar,
  Button,
  Chip,
  Divider,
  ActivityIndicator,
  Surface,
  SegmentedButtons,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from 'react-native-paper';
import { useAuth } from '../../contexts/AuthContext';

// Mock data for doctor dashboard
const mockAppointments = [
  {
    id: '1',
    patientName: 'David Wilson',
    patientAge: 45,
    patientGender: 'Male',
    patientImage: 'https://randomuser.me/api/portraits/men/32.jpg',
    date: '2023-11-15',
    time: '10:00 AM',
    type: 'video',
    status: 'upcoming',
    symptoms: 'Chest pain, shortness of breath',
    fee: 50,
    isPaid: true,
  },
  {
    id: '2',
    patientName: 'Sarah Johnson',
    patientAge: 35,
    patientGender: 'Female',
    patientImage: 'https://randomuser.me/api/portraits/women/44.jpg',
    date: '2023-11-15',
    time: '11:30 AM',
    type: 'video',
    status: 'upcoming',
    symptoms: 'Migraine, nausea',
    fee: 50,
    isPaid: true,
  },
  {
    id: '3',
    patientName: 'Michael Brown',
    patientAge: 52,
    patientGender: 'Male',
    patientImage: 'https://randomuser.me/api/portraits/men/22.jpg',
    date: '2023-11-15',
    time: '02:00 PM',
    type: 'chat',
    status: 'upcoming',
    symptoms: 'High blood pressure, dizziness',
    fee: 40,
    isPaid: true,
  },
  {
    id: '4',
    patientName: 'Emily Davis',
    patientAge: 28,
    patientGender: 'Female',
    patientImage: 'https://randomuser.me/api/portraits/women/67.jpg',
    date: '2023-11-16',
    time: '09:30 AM',
    type: 'video',
    status: 'upcoming',
    symptoms: 'Skin rash, itching',
    fee: 50,
    isPaid: true,
  },
];

const mockStats = {
  totalPatients: 128,
  totalAppointments: 45,
  totalEarnings: 2250,
  ratings: 4.8,
  reviewCount: 87,
  appointmentsToday: 4,
  appointmentsTomorrow: 3,
  appointmentsThisWeek: 12,
  appointmentsThisMonth: 45,
};

const DoctorDashboardScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [stats, setStats] = useState(null);
  const [timeFilter, setTimeFilter] = useState('today');
  
  const theme = useTheme();
  const { user } = useAuth();

  useEffect(() => {
    // In a real app, we would fetch data from an API
    // For now, we'll use mock data
    setTimeout(() => {
      setAppointments(mockAppointments);
      setStats(mockStats);
      setLoading(false);
    }, 1000);
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    // In a real app, we would fetch fresh data from an API
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  const getFilteredAppointments = () => {
    if (!appointments) return [];
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    
    const nextMonth = new Date(today);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    
    switch (timeFilter) {
      case 'today':
        return appointments.filter(appointment => {
          const appointmentDate = new Date(appointment.date);
          appointmentDate.setHours(0, 0, 0, 0);
          return appointmentDate.getTime() === today.getTime();
        });
      case 'tomorrow':
        return appointments.filter(appointment => {
          const appointmentDate = new Date(appointment.date);
          appointmentDate.setHours(0, 0, 0, 0);
          return appointmentDate.getTime() === tomorrow.getTime();
        });
      case 'week':
        return appointments.filter(appointment => {
          const appointmentDate = new Date(appointment.date);
          appointmentDate.setHours(0, 0, 0, 0);
          return appointmentDate >= today && appointmentDate < nextWeek;
        });
      case 'month':
        return appointments.filter(appointment => {
          const appointmentDate = new Date(appointment.date);
          appointmentDate.setHours(0, 0, 0, 0);
          return appointmentDate >= today && appointmentDate < nextMonth;
        });
      default:
        return appointments;
    }
  };

  const handleStartConsultation = (appointment) => {
    if (appointment.type === 'video') {
      navigation.navigate('VideoCall', { appointmentId: appointment.id });
    } else {
      navigation.navigate('Chat', { appointmentId: appointment.id });
    }
  };

  const handleViewPatientProfile = (patientId) => {
    navigation.navigate('PatientProfile', { patientId });
  };

  const renderAppointmentCard = (appointment) => {
    const isToday = new Date(appointment.date).toDateString() === new Date().toDateString();
    
    return (
      <Card key={appointment.id} style={styles.appointmentCard}>
        <Card.Content>
          <View style={styles.appointmentHeader}>
            <View style={styles.patientInfo}>
              <Avatar.Image source={{ uri: appointment.patientImage }} size={50} />
              <View style={styles.patientDetails}>
                <Title style={styles.patientName}>{appointment.patientName}</Title>
                <Text style={styles.patientMetadata}>
                  {appointment.patientAge} yrs, {appointment.patientGender}
                </Text>
              </View>
            </View>
            <Chip
              style={[styles.appointmentTypeChip, appointment.type === 'video' ? styles.videoChip : styles.chatChip]}
              textStyle={{ color: '#FFFFFF' }}
              icon={appointment.type === 'video' ? 'video' : 'chat'}
            >
              {appointment.type === 'video' ? 'Video' : 'Chat'}
            </Chip>
          </View>
          
          <Divider style={styles.divider} />
          
          <View style={styles.appointmentDetails}>
            <View style={styles.detailItem}>
              <Ionicons name="calendar-outline" size={20} color={theme.colors.primary} />
              <Text style={styles.detailText}>{formatDate(appointment.date)}</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="time-outline" size={20} color={theme.colors.primary} />
              <Text style={styles.detailText}>{appointment.time}</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="cash-outline" size={20} color={theme.colors.primary} />
              <Text style={styles.detailText}>${appointment.fee}</Text>
            </View>
          </View>
          
          {appointment.symptoms && (
            <View style={styles.symptomsContainer}>
              <Text style={styles.symptomsLabel}>Symptoms:</Text>
              <Text style={styles.symptomsText}>{appointment.symptoms}</Text>
            </View>
          )}
          
          <View style={styles.actionButtons}>
            <Button
              mode="contained"
              onPress={() => handleStartConsultation(appointment)}
              style={[styles.actionButton, styles.startButton]}
              icon={appointment.type === 'video' ? 'video' : 'chat'}
              disabled={!isToday}
            >
              {isToday ? 'Start Consultation' : 'Scheduled'}
            </Button>
            
            <Button
              mode="outlined"
              onPress={() => handleViewPatientProfile(appointment.id)}
              style={styles.actionButton}
              icon="account"
            >
              Patient Profile
            </Button>
          </View>
        </Card.Content>
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
      }
    >
      {/* Doctor profile summary */}
      <Surface style={styles.profileSurface}>
        <View style={styles.profileContainer}>
          <Avatar.Image
            source={{ uri: 'https://randomuser.me/api/portraits/men/1.jpg' }}
            size={80}
          />
          <View style={styles.profileInfo}>
            <Title style={styles.doctorName}>Dr. John Smith</Title>
            <Text style={styles.doctorSpecialization}>Cardiologist</Text>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={16} color="#FFC107" />
              <Text style={styles.ratingText}>{stats.ratings} ({stats.reviewCount} reviews)</Text>
            </View>
          </View>
        </View>
      </Surface>

      {/* Stats cards */}
      <View style={styles.statsContainer}>
        <Card style={[styles.statCard, { backgroundColor: '#E3F2FD' }]}>
          <Card.Content style={styles.statCardContent}>
            <Ionicons name="people" size={32} color="#2196F3" />
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{stats.totalPatients}</Text>
              <Text style={styles.statLabel}>Patients</Text>
            </View>
          </Card.Content>
        </Card>
        
        <Card style={[styles.statCard, { backgroundColor: '#E8F5E9' }]}>
          <Card.Content style={styles.statCardContent}>
            <Ionicons name="calendar" size={32} color="#4CAF50" />
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>{stats.totalAppointments}</Text>
              <Text style={styles.statLabel}>Appointments</Text>
            </View>
          </Card.Content>
        </Card>
        
        <Card style={[styles.statCard, { backgroundColor: '#FFF8E1' }]}>
          <Card.Content style={styles.statCardContent}>
            <Ionicons name="cash" size={32} color="#FFC107" />
            <View style={styles.statInfo}>
              <Text style={styles.statValue}>${stats.totalEarnings}</Text>
              <Text style={styles.statLabel}>Earnings</Text>
            </View>
          </Card.Content>
        </Card>
      </View>

      {/* Appointments section */}
      <View style={styles.appointmentsSection}>
        <Title style={styles.sectionTitle}>Upcoming Appointments</Title>
        
        <SegmentedButtons
          value={timeFilter}
          onValueChange={setTimeFilter}
          buttons={[
            { value: 'today', label: `Today (${stats.appointmentsToday})` },
            { value: 'tomorrow', label: `Tomorrow (${stats.appointmentsTomorrow})` },
            { value: 'week', label: `This Week (${stats.appointmentsThisWeek})` },
          ]}
          style={styles.segmentedButtons}
        />
        
        {getFilteredAppointments().length > 0 ? (
          getFilteredAppointments().map(renderAppointmentCard)
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              No appointments {timeFilter === 'today' ? 'today' : timeFilter === 'tomorrow' ? 'tomorrow' : 'this week'}
            </Text>
          </View>
        )}
      </View>

      {/* Quick actions */}
      <View style={styles.quickActionsSection}>
        <Title style={styles.sectionTitle}>Quick Actions</Title>
        
        <View style={styles.quickActionsContainer}>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('DoctorSchedule')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#E3F2FD' }]}>
              <Ionicons name="calendar" size={24} color="#2196F3" />
            </View>
            <Text style={styles.quickActionText}>Manage Schedule</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('DoctorPatients')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="people" size={24} color="#4CAF50" />
            </View>
            <Text style={styles.quickActionText}>My Patients</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('DoctorEarnings')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#FFF8E1' }]}>
              <Ionicons name="cash" size={24} color="#FFC107" />
            </View>
            <Text style={styles.quickActionText}>Earnings</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('DoctorProfile')}
          >
            <View style={[styles.quickActionIcon, { backgroundColor: '#F3E5F5' }]}>
              <Ionicons name="person" size={24} color="#9C27B0" />
            </View>
            <Text style={styles.quickActionText}>My Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
  profileSurface: {
    elevation: 4,
    margin: 16,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  profileContainer: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  profileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  doctorName: {
    fontSize: 20,
    marginBottom: 4,
  },
  doctorSpecialization: {
    color: '#666',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    marginLeft: 4,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statCard: {
    width: '31%',
    borderRadius: 12,
  },
  statCardContent: {
    alignItems: 'center',
    padding: 12,
  },
  statInfo: {
    alignItems: 'center',
    marginTop: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  appointmentsSection: {
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 20,
    marginBottom: 16,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  appointmentCard: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  patientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  patientDetails: {
    marginLeft: 12,
  },
  patientName: {
    fontSize: 16,
    marginBottom: 4,
  },
  patientMetadata: {
    color: '#666',
  },
  appointmentTypeChip: {
    height: 28,
  },
  videoChip: {
    backgroundColor: '#2196F3',
  },
  chatChip: {
    backgroundColor: '#4CAF50',
  },
  divider: {
    marginVertical: 12,
  },
  appointmentDetails: {
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    marginLeft: 8,
    color: '#333',
  },
  symptomsContainer: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  symptomsLabel: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  symptomsText: {
    color: '#333',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 4,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    marginTop: 16,
    color: '#666',
    textAlign: 'center',
  },
  quickActionsSection: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionButton: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  quickActionText: {
    fontWeight: 'bold',
    flex: 1,
  },
});

export default DoctorDashboardScreen;