import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import {
  Text,
  Title,
  Searchbar,
  Card,
  Avatar,
  Button,
  Chip,
  Divider,
  ActivityIndicator,
  SegmentedButtons,
  Menu,
  IconButton,
  Dialog,
  Portal,
  Paragraph,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from 'react-native-paper';
import { useAuth } from '../../contexts/AuthContext';

// Mock data for doctor appointments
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
  {
    id: '5',
    patientName: 'Robert Miller',
    patientAge: 62,
    patientGender: 'Male',
    patientImage: 'https://randomuser.me/api/portraits/men/91.jpg',
    date: '2023-11-14',
    time: '03:00 PM',
    type: 'video',
    status: 'completed',
    symptoms: 'Joint pain, stiffness',
    fee: 50,
    isPaid: true,
    notes: 'Prescribed pain medication and recommended physical therapy.',
  },
  {
    id: '6',
    patientName: 'Jennifer White',
    patientAge: 41,
    patientGender: 'Female',
    patientImage: 'https://randomuser.me/api/portraits/women/12.jpg',
    date: '2023-11-14',
    time: '10:30 AM',
    type: 'chat',
    status: 'completed',
    symptoms: 'Sore throat, cough',
    fee: 40,
    isPaid: true,
    notes: 'Diagnosed with strep throat. Prescribed antibiotics for 7 days.',
  },
  {
    id: '7',
    patientName: 'Thomas Anderson',
    patientAge: 38,
    patientGender: 'Male',
    patientImage: 'https://randomuser.me/api/portraits/men/45.jpg',
    date: '2023-11-13',
    time: '01:00 PM',
    type: 'video',
    status: 'cancelled',
    symptoms: 'Fever, body ache',
    fee: 50,
    isPaid: false,
    cancellationReason: 'Patient requested cancellation',
  },
];

const DoctorAppointmentsScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [cancelDialogVisible, setCancelDialogVisible] = useState(false);
  const [prescriptionDialogVisible, setPrescriptionDialogVisible] = useState(false);
  
  const theme = useTheme();
  const { user } = useAuth();

  useEffect(() => {
    // In a real app, we would fetch data from an API
    // For now, we'll use mock data
    setTimeout(() => {
      setAppointments(mockAppointments);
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
    
    let filtered = [...appointments];
    
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(appointment => appointment.status === statusFilter);
    }
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(appointment => 
        appointment.patientName.toLowerCase().includes(query) ||
        appointment.symptoms?.toLowerCase().includes(query) ||
        appointment.date.includes(query) ||
        appointment.time.toLowerCase().includes(query)
      );
    }
    
    // Sort by date and time
    filtered.sort((a, b) => {
      const dateA = new Date(`${a.date} ${a.time}`);
      const dateB = new Date(`${b.date} ${b.time}`);
      return dateB - dateA; // Most recent first
    });
    
    return filtered;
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

  const handleCreatePrescription = (appointmentId) => {
    navigation.navigate('CreatePrescription', { appointmentId });
  };

  const handleViewPrescription = (appointmentId) => {
    navigation.navigate('PrescriptionDetails', { appointmentId });
  };

  const handleCancelAppointment = () => {
    // In a real app, we would call an API to cancel the appointment
    if (selectedAppointment) {
      const updatedAppointments = appointments.map(appointment => {
        if (appointment.id === selectedAppointment.id) {
          return { ...appointment, status: 'cancelled', cancellationReason: 'Cancelled by doctor' };
        }
        return appointment;
      });
      
      setAppointments(updatedAppointments);
      setCancelDialogVisible(false);
      setSelectedAppointment(null);
    }
  };

  const renderAppointmentCard = (appointment) => {
    const isToday = new Date(appointment.date).toDateString() === new Date().toDateString();
    const isPast = new Date(`${appointment.date} ${appointment.time}`) < new Date();
    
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
            
            <View style={styles.statusContainer}>
              <Chip
                style={[
                  styles.statusChip,
                  appointment.status === 'upcoming' ? styles.upcomingChip :
                  appointment.status === 'completed' ? styles.completedChip :
                  styles.cancelledChip
                ]}
                textStyle={{ color: '#FFFFFF' }}
              >
                {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
              </Chip>
              
              <Chip
                style={[styles.typeChip, appointment.type === 'video' ? styles.videoChip : styles.chatChip]}
                textStyle={{ color: '#FFFFFF' }}
                icon={appointment.type === 'video' ? 'video' : 'chat'}
              >
                {appointment.type === 'video' ? 'Video' : 'Chat'}
              </Chip>
            </View>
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
              <Text style={styles.detailText}>
                ${appointment.fee} {appointment.isPaid ? '(Paid)' : '(Unpaid)'}
              </Text>
            </View>
          </View>
          
          {appointment.symptoms && (
            <View style={styles.symptomsContainer}>
              <Text style={styles.symptomsLabel}>Symptoms:</Text>
              <Text style={styles.symptomsText}>{appointment.symptoms}</Text>
            </View>
          )}
          
          {appointment.notes && (
            <View style={styles.notesContainer}>
              <Text style={styles.notesLabel}>Notes:</Text>
              <Text style={styles.notesText}>{appointment.notes}</Text>
            </View>
          )}
          
          {appointment.cancellationReason && (
            <View style={styles.cancellationContainer}>
              <Text style={styles.cancellationLabel}>Cancellation Reason:</Text>
              <Text style={styles.cancellationText}>{appointment.cancellationReason}</Text>
            </View>
          )}
          
          <View style={styles.actionButtons}>
            {appointment.status === 'upcoming' && (
              <>
                <Button
                  mode="contained"
                  onPress={() => handleStartConsultation(appointment)}
                  style={[styles.actionButton, styles.startButton]}
                  icon={appointment.type === 'video' ? 'video' : 'chat'}
                  disabled={!isToday}
                >
                  {isToday ? 'Start' : 'Scheduled'}
                </Button>
                
                <Button
                  mode="outlined"
                  onPress={() => {
                    setSelectedAppointment(appointment);
                    setCancelDialogVisible(true);
                  }}
                  style={styles.actionButton}
                  icon="close-circle"
                >
                  Cancel
                </Button>
              </>
            )}
            
            {appointment.status === 'completed' && (
              <>
                <Button
                  mode="contained"
                  onPress={() => handleCreatePrescription(appointment.id)}
                  style={[styles.actionButton, styles.prescriptionButton]}
                  icon="file-document-edit"
                >
                  {appointment.hasPrescription ? 'Edit Prescription' : 'Create Prescription'}
                </Button>
                
                {appointment.hasPrescription && (
                  <Button
                    mode="outlined"
                    onPress={() => handleViewPrescription(appointment.id)}
                    style={styles.actionButton}
                    icon="file-document"
                  >
                    View
                  </Button>
                )}
              </>
            )}
            
            <Button
              mode="outlined"
              onPress={() => handleViewPatientProfile(appointment.id)}
              style={styles.actionButton}
              icon="account"
            >
              Profile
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
        <Text style={styles.loadingText}>Loading appointments...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search appointments"
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
      </View>
      
      <SegmentedButtons
        value={statusFilter}
        onValueChange={setStatusFilter}
        buttons={[
          { value: 'all', label: 'All' },
          { value: 'upcoming', label: 'Upcoming' },
          { value: 'completed', label: 'Completed' },
          { value: 'cancelled', label: 'Cancelled' },
        ]}
        style={styles.segmentedButtons}
      />
      
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[theme.colors.primary]} />
        }
        style={styles.scrollView}
      >
        {getFilteredAppointments().length > 0 ? (
          getFilteredAppointments().map(renderAppointmentCard)
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              No {statusFilter !== 'all' ? statusFilter : ''} appointments found
              {searchQuery ? ` matching "${searchQuery}"` : ''}
            </Text>
          </View>
        )}
      </ScrollView>
      
      <Portal>
        <Dialog visible={cancelDialogVisible} onDismiss={() => setCancelDialogVisible(false)}>
          <Dialog.Title>Cancel Appointment</Dialog.Title>
          <Dialog.Content>
            <Paragraph>
              Are you sure you want to cancel the appointment with {selectedAppointment?.patientName} on {selectedAppointment ? formatDate(selectedAppointment.date) : ''} at {selectedAppointment?.time}?
            </Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setCancelDialogVisible(false)}>No</Button>
            <Button onPress={handleCancelAppointment}>Yes, Cancel</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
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
  searchContainer: {
    padding: 16,
    paddingBottom: 8,
  },
  searchbar: {
    elevation: 2,
    borderRadius: 8,
  },
  segmentedButtons: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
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
    flex: 1,
  },
  patientDetails: {
    marginLeft: 12,
    flex: 1,
  },
  patientName: {
    fontSize: 16,
    marginBottom: 4,
  },
  patientMetadata: {
    color: '#666',
  },
  statusContainer: {
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 8,
  },
  statusChip: {
    height: 28,
  },
  upcomingChip: {
    backgroundColor: '#2196F3',
  },
  completedChip: {
    backgroundColor: '#4CAF50',
  },
  cancelledChip: {
    backgroundColor: '#F44336',
  },
  typeChip: {
    height: 28,
  },
  videoChip: {
    backgroundColor: '#673AB7',
  },
  chatChip: {
    backgroundColor: '#009688',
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
  notesContainer: {
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  notesLabel: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  notesText: {
    color: '#333',
  },
  cancellationContainer: {
    backgroundColor: '#FFEBEE',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  cancellationLabel: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cancellationText: {
    color: '#333',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    minWidth: 100,
  },
  startButton: {
    backgroundColor: '#4CAF50',
  },
  prescriptionButton: {
    backgroundColor: '#2196F3',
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
});

export default DoctorAppointmentsScreen;