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
  Card,
  Avatar,
  Button,
  Chip,
  Divider,
  Searchbar,
  ActivityIndicator,
  SegmentedButtons,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';

// Mock data for appointments
const mockAppointments = [
  {
    id: '1',
    doctorId: '1',
    doctorName: 'Dr. John Smith',
    doctorSpecialization: 'Cardiologist',
    doctorImage: 'https://randomuser.me/api/portraits/men/1.jpg',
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
    doctorId: '2',
    doctorName: 'Dr. Sarah Johnson',
    doctorSpecialization: 'Dermatologist',
    doctorImage: 'https://randomuser.me/api/portraits/women/2.jpg',
    date: '2023-11-18',
    time: '02:30 PM',
    type: 'chat',
    status: 'upcoming',
    symptoms: 'Skin rash, itching',
    fee: 40,
    isPaid: true,
  },
  {
    id: '3',
    doctorId: '3',
    doctorName: 'Dr. Michael Brown',
    doctorSpecialization: 'Neurologist',
    doctorImage: 'https://randomuser.me/api/portraits/men/3.jpg',
    date: '2023-10-25',
    time: '11:00 AM',
    type: 'video',
    status: 'completed',
    symptoms: 'Frequent headaches, dizziness',
    fee: 60,
    isPaid: true,
    prescription: {
      id: 'p1',
      medicines: [
        { name: 'Sumatriptan', dosage: '50mg', frequency: 'As needed for migraine' },
        { name: 'Propranolol', dosage: '40mg', frequency: 'Once daily' },
      ],
      notes: 'Avoid triggers like caffeine and alcohol. Get adequate sleep.',
      followUp: '1 month',
    },
  },
  {
    id: '4',
    doctorId: '4',
    doctorName: 'Dr. Emily Wilson',
    doctorSpecialization: 'Psychiatrist',
    doctorImage: 'https://randomuser.me/api/portraits/women/4.jpg',
    date: '2023-10-20',
    time: '04:00 PM',
    type: 'video',
    status: 'completed',
    symptoms: 'Anxiety, trouble sleeping',
    fee: 70,
    isPaid: true,
    prescription: {
      id: 'p2',
      medicines: [
        { name: 'Sertraline', dosage: '50mg', frequency: 'Once daily in the morning' },
        { name: 'Melatonin', dosage: '3mg', frequency: '30 minutes before bedtime' },
      ],
      notes: 'Practice relaxation techniques. Maintain sleep hygiene.',
      followUp: '2 weeks',
    },
  },
  {
    id: '5',
    doctorId: '5',
    doctorName: 'Dr. Robert Lee',
    doctorSpecialization: 'Orthopedic Surgeon',
    doctorImage: 'https://randomuser.me/api/portraits/men/5.jpg',
    date: '2023-10-15',
    time: '09:30 AM',
    type: 'chat',
    status: 'cancelled',
    symptoms: 'Knee pain, swelling',
    fee: 55,
    isPaid: false,
  },
];

const AppointmentsScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    // In a real app, we would fetch appointments from an API
    // For now, we'll use mock data
    setTimeout(() => {
      setAppointments(mockAppointments);
      filterAppointments(mockAppointments, activeTab, searchQuery);
      setLoading(false);
    }, 1000);
  }, []);

  const filterAppointments = (appointments, tab, query) => {
    let filtered = appointments;
    
    // Filter by tab (status)
    if (tab === 'upcoming') {
      filtered = filtered.filter(appointment => appointment.status === 'upcoming');
    } else if (tab === 'completed') {
      filtered = filtered.filter(appointment => appointment.status === 'completed');
    } else if (tab === 'cancelled') {
      filtered = filtered.filter(appointment => appointment.status === 'cancelled');
    }
    
    // Filter by search query
    if (query) {
      const lowercasedQuery = query.toLowerCase();
      filtered = filtered.filter(
        appointment =>
          appointment.doctorName.toLowerCase().includes(lowercasedQuery) ||
          appointment.doctorSpecialization.toLowerCase().includes(lowercasedQuery)
      );
    }
    
    setFilteredAppointments(filtered);
  };

  const onChangeSearch = (query) => {
    setSearchQuery(query);
    filterAppointments(appointments, activeTab, query);
  };

  const onChangeTab = (value) => {
    setActiveTab(value);
    filterAppointments(appointments, value, searchQuery);
  };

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
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'upcoming':
        return '#4CAF50';
      case 'completed':
        return '#2196F3';
      case 'cancelled':
        return '#F44336';
      default:
        return '#757575';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'upcoming':
        return 'Upcoming';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const handleJoinCall = (appointmentId) => {
    // In a real app, this would navigate to the video call screen
    navigation.navigate('VideoCall', { appointmentId });
  };

  const handleStartChat = (appointmentId) => {
    // In a real app, this would navigate to the chat screen
    navigation.navigate('Chat', { appointmentId });
  };

  const handleViewPrescription = (prescription) => {
    // In a real app, this would navigate to the prescription details screen
    navigation.navigate('PrescriptionDetails', { prescription });
  };

  const handleReschedule = (appointmentId) => {
    // In a real app, this would navigate to the reschedule screen
    navigation.navigate('RescheduleAppointment', { appointmentId });
  };

  const handleCancel = (appointmentId) => {
    // In a real app, this would show a confirmation dialog and then cancel the appointment
    // For now, we'll just update the local state
    const updatedAppointments = appointments.map(appointment => {
      if (appointment.id === appointmentId) {
        return { ...appointment, status: 'cancelled' };
      }
      return appointment;
    });
    
    setAppointments(updatedAppointments);
    filterAppointments(updatedAppointments, activeTab, searchQuery);
  };

  const renderAppointmentCard = (appointment) => {
    const isUpcoming = appointment.status === 'upcoming';
    const isCompleted = appointment.status === 'completed';
    const isCancelled = appointment.status === 'cancelled';
    
    return (
      <Card key={appointment.id} style={styles.appointmentCard}>
        <Card.Content>
          <View style={styles.appointmentHeader}>
            <View style={styles.doctorInfo}>
              <Avatar.Image source={{ uri: appointment.doctorImage }} size={50} />
              <View style={styles.doctorDetails}>
                <Title style={styles.doctorName}>{appointment.doctorName}</Title>
                <Text style={styles.doctorSpecialization}>
                  {appointment.doctorSpecialization}
                </Text>
              </View>
            </View>
            <Chip
              style={[styles.statusChip, { backgroundColor: getStatusColor(appointment.status) + '20' }]}
              textStyle={{ color: getStatusColor(appointment.status) }}
            >
              {getStatusText(appointment.status)}
            </Chip>
          </View>
          
          <Divider style={styles.divider} />
          
          <View style={styles.appointmentDetails}>
            <View style={styles.detailItem}>
              <Ionicons name="calendar-outline" size={20} color="#6200ee" />
              <Text style={styles.detailText}>{formatDate(appointment.date)}</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons name="time-outline" size={20} color="#6200ee" />
              <Text style={styles.detailText}>{appointment.time}</Text>
            </View>
            <View style={styles.detailItem}>
              <Ionicons
                name={appointment.type === 'video' ? 'videocam-outline' : 'chatbubble-outline'}
                size={20}
                color="#6200ee"
              />
              <Text style={styles.detailText}>
                {appointment.type === 'video' ? 'Video Consultation' : 'Chat Consultation'}
              </Text>
            </View>
          </View>
          
          {appointment.symptoms && (
            <View style={styles.symptomsContainer}>
              <Text style={styles.symptomsLabel}>Symptoms:</Text>
              <Text style={styles.symptomsText}>{appointment.symptoms}</Text>
            </View>
          )}
          
          {isCompleted && appointment.prescription && (
            <Button
              mode="outlined"
              onPress={() => handleViewPrescription(appointment.prescription)}
              style={styles.prescriptionButton}
              icon="file-document-outline"
            >
              View Prescription
            </Button>
          )}
          
          <View style={styles.actionButtons}>
            {isUpcoming && appointment.type === 'video' && (
              <Button
                mode="contained"
                onPress={() => handleJoinCall(appointment.id)}
                style={[styles.actionButton, styles.joinButton]}
                icon="video"
              >
                Join Call
              </Button>
            )}
            
            {isUpcoming && appointment.type === 'chat' && (
              <Button
                mode="contained"
                onPress={() => handleStartChat(appointment.id)}
                style={[styles.actionButton, styles.chatButton]}
                icon="chat"
              >
                Start Chat
              </Button>
            )}
            
            {isUpcoming && (
              <>
                <Button
                  mode="outlined"
                  onPress={() => handleReschedule(appointment.id)}
                  style={[styles.actionButton, styles.rescheduleButton]}
                  icon="calendar-clock"
                >
                  Reschedule
                </Button>
                
                <Button
                  mode="outlined"
                  onPress={() => handleCancel(appointment.id)}
                  style={[styles.actionButton, styles.cancelButton]}
                  icon="close-circle-outline"
                  textColor="#F44336"
                >
                  Cancel
                </Button>
              </>
            )}
            
            {isCompleted && (
              <Button
                mode="outlined"
                onPress={() => navigation.navigate('DoctorProfile', { doctorId: appointment.doctorId })}
                style={styles.actionButton}
                icon="account-outline"
              >
                Book Again
              </Button>
            )}
          </View>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Search doctor or specialization"
        onChangeText={onChangeSearch}
        value={searchQuery}
        style={styles.searchBar}
      />
      
      <SegmentedButtons
        value={activeTab}
        onValueChange={onChangeTab}
        buttons={[
          { value: 'upcoming', label: 'Upcoming' },
          { value: 'completed', label: 'Completed' },
          { value: 'cancelled', label: 'Cancelled' },
        ]}
        style={styles.tabButtons}
      />
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6200ee" />
          <Text style={styles.loadingText}>Loading appointments...</Text>
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#6200ee']} />
          }
        >
          {filteredAppointments.length > 0 ? (
            filteredAppointments.map(renderAppointmentCard)
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar-outline" size={64} color="#ccc" />
              <Text style={styles.emptyText}>
                {searchQuery
                  ? 'No appointments match your search'
                  : `No ${activeTab} appointments`}
              </Text>
              {activeTab === 'upcoming' && !searchQuery && (
                <Button
                  mode="contained"
                  onPress={() => navigation.navigate('DoctorList')}
                  style={styles.bookButton}
                >
                  Book an Appointment
                </Button>
              )}
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchBar: {
    margin: 16,
    elevation: 2,
  },
  tabButtons: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  bookButton: {
    marginTop: 24,
    backgroundColor: '#6200ee',
  },
  appointmentCard: {
    marginBottom: 16,
    elevation: 2,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  doctorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorDetails: {
    marginLeft: 12,
  },
  doctorName: {
    fontSize: 16,
    marginBottom: 4,
  },
  doctorSpecialization: {
    color: '#666',
  },
  statusChip: {
    height: 28,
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
  prescriptionButton: {
    marginBottom: 12,
    borderColor: '#6200ee',
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionButton: {
    marginBottom: 8,
    flex: 1,
    marginHorizontal: 4,
  },
  joinButton: {
    backgroundColor: '#4CAF50',
  },
  chatButton: {
    backgroundColor: '#2196F3',
  },
  rescheduleButton: {
    borderColor: '#FF9800',
  },
  cancelButton: {
    borderColor: '#F44336',
  },
});

export default AppointmentsScreen;