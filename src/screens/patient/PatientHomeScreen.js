import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { Text, Card, Title, Paragraph, Searchbar, Chip, Avatar, Button } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../contexts/AuthContext';
import { getDoctors, getSpecializations, getUpcomingAppointments } from '../../services/supabaseService';

const PatientHomeScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { state: authState } = useContext(AuthContext);

  // Fetch data from Supabase
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch doctors
        const { data: doctorsData, error: doctorsError } = await getDoctors();
        if (doctorsError) throw doctorsError;
        setDoctors(doctorsData || []);
        
        // Fetch specializations
        const { data: specializationsData, error: specializationsError } = await getSpecializations();
        if (specializationsError) throw specializationsError;
        setSpecializations(specializationsData || []);
        
        // Fetch upcoming appointments
        if (authState.user?.id) {
          const { data: appointmentsData, error: appointmentsError } = await getUpcomingAppointments(authState.user.id);
          if (appointmentsError) throw appointmentsError;
          setUpcomingAppointments(appointmentsData || []);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
    
    // Set up real-time subscription for appointments
    const setupSubscriptions = async () => {
      if (authState.user?.id) {
        // This would be implemented in supabaseService.js
        // subscribeToAppointments(authState.user.id, () => fetchData());
      }
    };
    
    setupSubscriptions();
  }, [authState.user?.id]);

  const onChangeSearch = (query) => setSearchQuery(query);

  const handleSpecializationSelect = (id) => {
    if (selectedSpecialization === id) {
      setSelectedSpecialization(null);
    } else {
      setSelectedSpecialization(id);
      navigation.navigate('DoctorList', { specializationId: id });
    }
  };
  
  // Filter doctors based on search query
  const filteredDoctors = doctors.filter(doctor => {
    return doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           doctor.specialization.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Show loading indicator while fetching data
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0066CC" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }
  
  // Show error message if there was an error
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle" size={50} color="#B00020" />
        <Text style={styles.errorText}>Error: {error}</Text>
        <Button mode="contained" onPress={() => navigation.reset({index: 0, routes: [{name: 'PatientHome'}]})}>
          Retry
        </Button>
      </View>
    );
  }
  
  const renderDoctorCard = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('DoctorProfile', { doctorId: item.id })}
    >
      <Card style={styles.doctorCard}>
        <View style={styles.doctorCardContent}>
          <Avatar.Image source={{ uri: item.image }} size={80} />
          <View style={styles.doctorInfo}>
            <Title style={styles.doctorName}>{item.name}</Title>
            <Paragraph style={styles.doctorSpecialization}>{item.specialization}</Paragraph>
            <View style={styles.doctorDetails}>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={16} color="#FFC107" />
                <Text style={styles.ratingText}>{item.rating}</Text>
              </View>
              <Text style={styles.experience}>{item.experience} years exp</Text>
            </View>
            <Text style={styles.availability}>{item.availability}</Text>
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );

  const renderSpecializationItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.specializationItem,
        selectedSpecialization === item.id && styles.selectedSpecialization,
      ]}
      onPress={() => handleSpecializationSelect(item.id)}
    >
      <View style={styles.specializationIconContainer}>
        <Ionicons
          name={item.icon}
          size={24}
          color={selectedSpecialization === item.id ? '#fff' : '#6200ee'}
        />
      </View>
      <Text
        style={[
          styles.specializationText,
          selectedSpecialization === item.id && styles.selectedSpecializationText,
        ]}
      >
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.userName}>John Doe</Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('Profile')}
          style={styles.profileButton}
        >
          <Avatar.Image
            source={{ uri: 'https://randomuser.me/api/portraits/men/1.jpg' }}
            size={40}
          />
        </TouchableOpacity>
      </View>

      <Searchbar
        placeholder="Search doctors, specializations..."
        onChangeText={onChangeSearch}
        value={searchQuery}
        style={styles.searchBar}
        icon="magnify"
        onSubmitEditing={() => navigation.navigate('DoctorList', { searchQuery })}
      />

      {upcomingAppointments.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Appointment</Text>
          {upcomingAppointments.map((appointment) => (
            <Card key={appointment.id} style={styles.appointmentCard}>
              <Card.Content style={styles.appointmentCardContent}>
                <Avatar.Image 
                  source={{ uri: appointment.doctor_image || 'https://via.placeholder.com/60' }} 
                  size={60} 
                />
                <View style={styles.appointmentInfo}>
                  <Title style={styles.appointmentDoctorName}>{appointment.doctor_name}</Title>
                  <Paragraph style={styles.appointmentSpecialization}>
                    {appointment.specialization}
                  </Paragraph>
                  <View style={styles.appointmentDateTime}>
                    <Ionicons name="calendar-outline" size={16} color="#666" />
                    <Text style={styles.appointmentDateTimeText}>
                      {new Date(appointment.appointment_date).toLocaleDateString()} at {appointment.appointment_time}
                    </Text>
                  </View>
                </View>
              </Card.Content>
              <Card.Actions style={styles.appointmentActions}>
                <Button
                  mode="contained"
                  onPress={() => navigation.navigate('VideoConsultation', { appointmentId: appointment.id })}
                  style={styles.videoButton}
                  labelStyle={styles.videoButtonLabel}
                  icon="video"
                >
                  Join Video
                </Button>
                <Button
                  mode="outlined"
                  onPress={() => navigation.navigate('ChatDetail', { doctorId: appointment.id })}
                  style={styles.chatButton}
                  labelStyle={styles.chatButtonLabel}
                  icon="chat"
                >
                  Chat
                </Button>
              </Card.Actions>
            </Card>
          ))}
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Specializations</Text>
        <FlatList
          data={specializations}
          renderItem={renderSpecializationItem}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.specializationList}
        />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Top Doctors</Text>
          <TouchableOpacity onPress={() => navigation.navigate('DoctorList')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>
        {filteredDoctors.length > 0 ? (
          <FlatList
            data={filteredDoctors}
            renderItem={renderDoctorCard}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            scrollEnabled={false}
          />
        ) : (
          <View style={styles.noResultsContainer}>
            <Ionicons name="search" size={50} color="#BDBDBD" />
            <Text style={styles.noResultsText}>No doctors found</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Health Services</Text>
        <View style={styles.servicesContainer}>
          <TouchableOpacity
            style={styles.serviceItem}
            onPress={() => navigation.navigate('MedicalRecords')}
          >
            <View style={[styles.serviceIconContainer, { backgroundColor: '#E3F2FD' }]}>
              <Ionicons name="document-text" size={24} color="#2196F3" />
            </View>
            <Text style={styles.serviceText}>Medical Records</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.serviceItem}
            onPress={() => navigation.navigate('PrescriptionView')}
          >
            <View style={[styles.serviceIconContainer, { backgroundColor: '#E8F5E9' }]}>
              <Ionicons name="medkit" size={24} color="#4CAF50" />
            </View>
            <Text style={styles.serviceText}>Prescriptions</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.serviceItem}>
            <View style={[styles.serviceIconContainer, { backgroundColor: '#FFF3E0' }]}>
              <Ionicons name="flask" size={24} color="#FF9800" />
            </View>
            <Text style={styles.serviceText}>Lab Tests</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.serviceItem}>
            <View style={[styles.serviceIconContainer, { backgroundColor: '#F3E5F5' }]}>
              <Ionicons name="fitness" size={24} color="#9C27B0" />
            </View>
            <Text style={styles.serviceText}>Health Tips</Text>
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
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#555',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 10,
    marginBottom: 20,
    fontSize: 16,
    color: '#B00020',
  },
  noResultsContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noResultsText: {
    marginTop: 10,
    fontSize: 16,
    color: '#757575',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: {
    fontSize: 16,
    color: '#666',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  profileButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  searchBar: {
    marginBottom: 16,
    elevation: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  seeAllText: {
    color: '#6200ee',
    fontWeight: 'bold',
  },
  specializationList: {
    paddingVertical: 8,
  },
  specializationItem: {
    alignItems: 'center',
    marginRight: 16,
    width: 100,
  },
  specializationIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#EDE7F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  selectedSpecialization: {
    backgroundColor: '#6200ee',
    borderRadius: 12,
    padding: 8,
  },
  specializationText: {
    textAlign: 'center',
    fontSize: 14,
  },
  selectedSpecializationText: {
    color: '#fff',
  },
  doctorCard: {
    marginBottom: 12,
    elevation: 2,
  },
  doctorCardContent: {
    flexDirection: 'row',
    padding: 16,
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
  doctorDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  ratingText: {
    marginLeft: 4,
    color: '#666',
  },
  experience: {
    color: '#666',
  },
  availability: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  appointmentCard: {
    marginBottom: 12,
    elevation: 2,
  },
  appointmentCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appointmentInfo: {
    marginLeft: 16,
    flex: 1,
  },
  appointmentDoctorName: {
    fontSize: 16,
    marginBottom: 4,
  },
  appointmentSpecialization: {
    color: '#666',
    marginBottom: 4,
  },
  appointmentDateTime: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  appointmentDateTimeText: {
    marginLeft: 4,
    color: '#666',
  },
  appointmentActions: {
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  videoButton: {
    marginRight: 12,
    backgroundColor: '#6200ee',
  },
  videoButtonLabel: {
    fontSize: 12,
  },
  chatButton: {
    borderColor: '#6200ee',
  },
  chatButtonLabel: {
    fontSize: 12,
    color: '#6200ee',
  },
  servicesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  serviceItem: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    elevation: 2,
  },
  serviceIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  serviceText: {
    textAlign: 'center',
    fontWeight: 'bold',
  },
});

export default PatientHomeScreen;