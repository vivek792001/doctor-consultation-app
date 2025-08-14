import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {
  Text,
  Title,
  Paragraph,
  Avatar,
  Button,
  Card,
  Divider,
  RadioButton,
  Snackbar,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { Calendar } from 'react-native-calendars';

// Mock data for doctor details
const mockDoctorDetails = {
  id: '1',
  name: 'Dr. John Smith',
  specialization: 'Cardiologist',
  rating: 4.8,
  consultationFee: 50,
  image: 'https://randomuser.me/api/portraits/men/1.jpg',
  availableDates: {
    '2023-11-01': { available: true },
    '2023-11-02': { available: true },
    '2023-11-03': { available: true },
    '2023-11-06': { available: true },
    '2023-11-07': { available: true },
    '2023-11-08': { available: true },
    '2023-11-09': { available: true },
    '2023-11-10': { available: true },
    '2023-11-13': { available: true },
    '2023-11-14': { available: true },
    '2023-11-15': { available: true },
  },
};

// Mock time slots
const mockTimeSlots = [
  { id: '1', time: '09:00 AM', available: true },
  { id: '2', time: '10:00 AM', available: true },
  { id: '3', time: '11:00 AM', available: false },
  { id: '4', time: '12:00 PM', available: true },
  { id: '5', time: '02:00 PM', available: true },
  { id: '6', time: '03:00 PM', available: false },
  { id: '7', time: '04:00 PM', available: true },
  { id: '8', time: '05:00 PM', available: true },
];

const BookAppointmentScreen = ({ navigation, route }) => {
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [consultationType, setConsultationType] = useState('video');
  const [markedDates, setMarkedDates] = useState({});
  const [timeSlots, setTimeSlots] = useState([]);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');

  useEffect(() => {
    // In a real app, we would fetch the doctor details from an API
    // For now, we'll use mock data
    const doctorId = route.params?.doctorId;
    if (doctorId) {
      // Simulate API call
      setTimeout(() => {
        setDoctor(mockDoctorDetails);
        
        // Format dates for the calendar
        const formattedDates = {};
        Object.keys(mockDoctorDetails.availableDates).forEach(date => {
          formattedDates[date] = {
            selected: false,
            marked: true,
            dotColor: '#4CAF50',
          };
        });
        setMarkedDates(formattedDates);
        
        setLoading(false);
      }, 500);
    }
  }, [route.params]);

  const handleDateSelect = (date) => {
    // Check if the date is available
    if (doctor.availableDates[date.dateString]?.available) {
      // Update selected date
      setSelectedDate(date.dateString);
      
      // Update marked dates to show selection
      const updatedMarkedDates = { ...markedDates };
      
      // Reset previously selected date
      Object.keys(updatedMarkedDates).forEach(key => {
        if (updatedMarkedDates[key].selected) {
          updatedMarkedDates[key] = {
            ...updatedMarkedDates[key],
            selected: false,
          };
        }
      });
      
      // Mark new selected date
      updatedMarkedDates[date.dateString] = {
        ...updatedMarkedDates[date.dateString],
        selected: true,
        selectedColor: '#6200ee',
      };
      
      setMarkedDates(updatedMarkedDates);
      
      // Load time slots for the selected date
      // In a real app, this would be an API call
      setTimeSlots(mockTimeSlots);
      setSelectedTimeSlot(null); // Reset selected time slot
    }
  };

  const handleTimeSlotSelect = (slotId) => {
    setSelectedTimeSlot(slotId);
  };

  const handleBookAppointment = () => {
    if (!selectedDate || !selectedTimeSlot) {
      setSnackbarMessage('Please select both date and time for your appointment');
      setSnackbarVisible(true);
      return;
    }
    
    // In a real app, this would be an API call to book the appointment
    // For now, we'll navigate to the payment screen
    navigation.navigate('Payment', {
      doctorId: doctor.id,
      appointmentDate: selectedDate,
      appointmentTime: timeSlots.find(slot => slot.id === selectedTimeSlot)?.time,
      consultationType,
      amount: doctor.consultationFee,
    });
  };

  if (loading || !doctor) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text>Loading doctor details...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={styles.doctorCard}>
        <Card.Content style={styles.doctorCardContent}>
          <Avatar.Image source={{ uri: doctor.image }} size={60} />
          <View style={styles.doctorInfo}>
            <Title style={styles.doctorName}>{doctor.name}</Title>
            <Paragraph style={styles.doctorSpecialization}>{doctor.specialization}</Paragraph>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={16} color="#FFC107" />
              <Text style={styles.ratingText}>{doctor.rating}</Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Select Date</Title>
          <Calendar
            markedDates={markedDates}
            onDayPress={handleDateSelect}
            minDate={new Date().toISOString().split('T')[0]}
            theme={{
              todayTextColor: '#6200ee',
              arrowColor: '#6200ee',
              dotColor: '#4CAF50',
              selectedDayBackgroundColor: '#6200ee',
            }}
          />
        </Card.Content>
      </Card>

      {selectedDate && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Select Time</Title>
            <View style={styles.timeSlotsContainer}>
              {timeSlots.map((slot) => (
                <TouchableOpacity
                  key={slot.id}
                  style={[
                    styles.timeSlot,
                    !slot.available && styles.unavailableTimeSlot,
                    selectedTimeSlot === slot.id && styles.selectedTimeSlot,
                  ]}
                  onPress={() => slot.available && handleTimeSlotSelect(slot.id)}
                  disabled={!slot.available}
                >
                  <Text
                    style={[
                      styles.timeSlotText,
                      !slot.available && styles.unavailableTimeSlotText,
                      selectedTimeSlot === slot.id && styles.selectedTimeSlotText,
                    ]}
                  >
                    {slot.time}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card.Content>
        </Card>
      )}

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Consultation Type</Title>
          <RadioButton.Group
            onValueChange={(value) => setConsultationType(value)}
            value={consultationType}
          >
            <View style={styles.consultationTypeContainer}>
              <View style={styles.radioButtonContainer}>
                <RadioButton.Android value="video" color="#6200ee" />
                <View style={styles.consultationTypeInfo}>
                  <Text style={styles.consultationTypeTitle}>Video Consultation</Text>
                  <Text style={styles.consultationTypeDescription}>
                    Talk to the doctor through a video call
                  </Text>
                </View>
              </View>
              <Ionicons name="videocam" size={24} color="#6200ee" />
            </View>

            <Divider style={styles.divider} />

            <View style={styles.consultationTypeContainer}>
              <View style={styles.radioButtonContainer}>
                <RadioButton.Android value="chat" color="#6200ee" />
                <View style={styles.consultationTypeInfo}>
                  <Text style={styles.consultationTypeTitle}>Chat Consultation</Text>
                  <Text style={styles.consultationTypeDescription}>
                    Chat with the doctor through messages
                  </Text>
                </View>
              </View>
              <Ionicons name="chatbubble" size={24} color="#6200ee" />
            </View>
          </RadioButton.Group>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Fee Details</Title>
          <View style={styles.feeContainer}>
            <Text style={styles.feeLabel}>Consultation Fee</Text>
            <Text style={styles.feeValue}>${doctor.consultationFee}</Text>
          </View>
          <Divider style={styles.divider} />
          <View style={styles.feeContainer}>
            <Text style={styles.feeTotalLabel}>Total Amount</Text>
            <Text style={styles.feeTotalValue}>${doctor.consultationFee}</Text>
          </View>
        </Card.Content>
      </Card>

      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          onPress={handleBookAppointment}
          style={styles.bookButton}
          disabled={!selectedDate || !selectedTimeSlot}
        >
          Proceed to Payment
        </Button>
      </View>

      <Snackbar
        visible={snackbarVisible}
        onDismiss={() => setSnackbarVisible(false)}
        duration={3000}
        action={{
          label: 'OK',
          onPress: () => setSnackbarVisible(false),
        }}
      >
        {snackbarMessage}
      </Snackbar>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  doctorCard: {
    marginBottom: 16,
    elevation: 2,
  },
  doctorCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doctorInfo: {
    marginLeft: 16,
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    marginBottom: 4,
  },
  doctorSpecialization: {
    color: '#666',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    marginLeft: 4,
    color: '#666',
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  timeSlotsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  timeSlot: {
    width: '48%',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#6200ee',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  unavailableTimeSlot: {
    borderColor: '#ddd',
    backgroundColor: '#f5f5f5',
  },
  selectedTimeSlot: {
    backgroundColor: '#6200ee',
  },
  timeSlotText: {
    color: '#6200ee',
    fontWeight: 'bold',
  },
  unavailableTimeSlotText: {
    color: '#999',
  },
  selectedTimeSlotText: {
    color: '#fff',
  },
  consultationTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  radioButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  consultationTypeInfo: {
    marginLeft: 8,
  },
  consultationTypeTitle: {
    fontWeight: 'bold',
  },
  consultationTypeDescription: {
    color: '#666',
    fontSize: 12,
  },
  divider: {
    marginVertical: 12,
  },
  feeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  feeLabel: {
    color: '#666',
  },
  feeValue: {
    fontWeight: 'bold',
  },
  feeTotalLabel: {
    fontWeight: 'bold',
  },
  feeTotalValue: {
    fontWeight: 'bold',
    color: '#6200ee',
    fontSize: 18,
  },
  buttonContainer: {
    marginBottom: 24,
  },
  bookButton: {
    backgroundColor: '#6200ee',
    paddingVertical: 8,
  },
});

export default BookAppointmentScreen;