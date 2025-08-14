import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import {
  Searchbar,
  Card,
  Title,
  Paragraph,
  Avatar,
  Chip,
  Text,
  Button,
  Divider,
  Modal,
  Portal,
  RadioButton,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';

// Mock data for doctors
const mockDoctors = [
  {
    id: '1',
    name: 'Dr. John Smith',
    specialization: 'Cardiologist',
    experience: 10,
    rating: 4.8,
    availability: 'Available Today',
    consultationFee: 50,
    languages: ['English', 'Spanish'],
    image: 'https://randomuser.me/api/portraits/men/1.jpg',
  },
  {
    id: '2',
    name: 'Dr. Sarah Johnson',
    specialization: 'Dermatologist',
    experience: 8,
    rating: 4.7,
    availability: 'Available Tomorrow',
    consultationFee: 45,
    languages: ['English', 'French'],
    image: 'https://randomuser.me/api/portraits/women/1.jpg',
  },
  {
    id: '3',
    name: 'Dr. Michael Brown',
    specialization: 'Neurologist',
    experience: 15,
    rating: 4.9,
    availability: 'Available Today',
    consultationFee: 60,
    languages: ['English', 'German'],
    image: 'https://randomuser.me/api/portraits/men/2.jpg',
  },
  {
    id: '4',
    name: 'Dr. Emily Davis',
    specialization: 'Pediatrician',
    experience: 12,
    rating: 4.6,
    availability: 'Available Today',
    consultationFee: 40,
    languages: ['English', 'Italian'],
    image: 'https://randomuser.me/api/portraits/women/2.jpg',
  },
  {
    id: '5',
    name: 'Dr. Robert Wilson',
    specialization: 'Orthopedic',
    experience: 20,
    rating: 4.9,
    availability: 'Available Tomorrow',
    consultationFee: 70,
    languages: ['English'],
    image: 'https://randomuser.me/api/portraits/men/3.jpg',
  },
  {
    id: '6',
    name: 'Dr. Jennifer Lee',
    specialization: 'Ophthalmologist',
    experience: 9,
    rating: 4.5,
    availability: 'Available Today',
    consultationFee: 55,
    languages: ['English', 'Chinese'],
    image: 'https://randomuser.me/api/portraits/women/3.jpg',
  },
];

// Mock data for specializations
const specializations = [
  { id: '1', name: 'Cardiology' },
  { id: '2', name: 'Dermatology' },
  { id: '3', name: 'Neurology' },
  { id: '4', name: 'Pediatrics' },
  { id: '5', name: 'Orthopedics' },
  { id: '6', name: 'Ophthalmology' },
  { id: '7', name: 'Psychiatry' },
  { id: '8', name: 'Gynecology' },
];

const DoctorListScreen = ({ navigation, route }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [doctors, setDoctors] = useState(mockDoctors);
  const [filteredDoctors, setFilteredDoctors] = useState(mockDoctors);
  const [selectedSpecialization, setSelectedSpecialization] = useState(null);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [sortBy, setSortBy] = useState('rating');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [experienceFilter, setExperienceFilter] = useState('all');
  const [priceRangeFilter, setPriceRangeFilter] = useState('all');

  useEffect(() => {
    // Apply initial filters from route params if available
    if (route.params?.specializationId) {
      const specId = route.params.specializationId;
      const spec = specializations.find(s => s.id === specId);
      if (spec) {
        setSelectedSpecialization(spec.id);
      }
    }

    if (route.params?.searchQuery) {
      setSearchQuery(route.params.searchQuery);
    }
  }, [route.params]);

  useEffect(() => {
    applyFilters();
  }, [searchQuery, selectedSpecialization, sortBy, availabilityFilter, experienceFilter, priceRangeFilter]);

  const onChangeSearch = (query) => {
    setSearchQuery(query);
  };

  const applyFilters = () => {
    let filtered = [...doctors];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(
        (doctor) =>
          doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doctor.specialization.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply specialization filter
    if (selectedSpecialization) {
      const spec = specializations.find(s => s.id === selectedSpecialization);
      if (spec) {
        filtered = filtered.filter(
          (doctor) => doctor.specialization.toLowerCase() === spec.name.toLowerCase()
        );
      }
    }

    // Apply availability filter
    if (availabilityFilter !== 'all') {
      filtered = filtered.filter((doctor) =>
        doctor.availability.toLowerCase().includes(availabilityFilter.toLowerCase())
      );
    }

    // Apply experience filter
    if (experienceFilter !== 'all') {
      switch (experienceFilter) {
        case 'less5':
          filtered = filtered.filter((doctor) => doctor.experience < 5);
          break;
        case '5to10':
          filtered = filtered.filter(
            (doctor) => doctor.experience >= 5 && doctor.experience <= 10
          );
          break;
        case 'more10':
          filtered = filtered.filter((doctor) => doctor.experience > 10);
          break;
      }
    }

    // Apply price range filter
    if (priceRangeFilter !== 'all') {
      switch (priceRangeFilter) {
        case 'less50':
          filtered = filtered.filter((doctor) => doctor.consultationFee < 50);
          break;
        case '50to100':
          filtered = filtered.filter(
            (doctor) => doctor.consultationFee >= 50 && doctor.consultationFee <= 100
          );
          break;
        case 'more100':
          filtered = filtered.filter((doctor) => doctor.consultationFee > 100);
          break;
      }
    }

    // Apply sorting
    switch (sortBy) {
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'experience':
        filtered.sort((a, b) => b.experience - a.experience);
        break;
      case 'priceLow':
        filtered.sort((a, b) => a.consultationFee - b.consultationFee);
        break;
      case 'priceHigh':
        filtered.sort((a, b) => b.consultationFee - a.consultationFee);
        break;
    }

    setFilteredDoctors(filtered);
  };

  const resetFilters = () => {
    setSelectedSpecialization(null);
    setAvailabilityFilter('all');
    setExperienceFilter('all');
    setPriceRangeFilter('all');
    setSortBy('rating');
  };

  const renderDoctorCard = ({ item }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('DoctorProfile', { doctorId: item.id })}
    >
      <Card style={styles.doctorCard}>
        <Card.Content style={styles.doctorCardContent}>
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
            
            <View style={styles.languagesContainer}>
              {item.languages.map((language, index) => (
                <Chip key={index} style={styles.languageChip} textStyle={styles.languageChipText}>
                  {language}
                </Chip>
              ))}
            </View>
            
            <View style={styles.bottomRow}>
              <Text style={styles.consultationFee}>${item.consultationFee}/session</Text>
              <Text style={styles.availability}>{item.availability}</Text>
            </View>
          </View>
        </Card.Content>
        <Card.Actions style={styles.cardActions}>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('BookAppointment', { doctorId: item.id })}
            style={styles.bookButton}
          >
            Book Appointment
          </Button>
        </Card.Actions>
      </Card>
    </TouchableOpacity>
  );

  const renderSpecializationChip = ({ item }) => (
    <Chip
      selected={selectedSpecialization === item.id}
      onPress={() => {
        if (selectedSpecialization === item.id) {
          setSelectedSpecialization(null);
        } else {
          setSelectedSpecialization(item.id);
        }
      }}
      style={[styles.specializationChip, selectedSpecialization === item.id && styles.selectedChip]}
      textStyle={[styles.chipText, selectedSpecialization === item.id && styles.selectedChipText]}
    >
      {item.name}
    </Chip>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Searchbar
          placeholder="Search doctors, specializations..."
          onChangeText={onChangeSearch}
          value={searchQuery}
          style={styles.searchBar}
          icon="magnify"
        />
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setFilterModalVisible(true)}
        >
          <Ionicons name="options-outline" size={24} color="#6200ee" />
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.specializationList}
      >
        <Chip
          selected={!selectedSpecialization}
          onPress={() => setSelectedSpecialization(null)}
          style={[styles.specializationChip, !selectedSpecialization && styles.selectedChip]}
          textStyle={[styles.chipText, !selectedSpecialization && styles.selectedChipText]}
        >
          All
        </Chip>
        {specializations.map((item) => (
          <Chip
            key={item.id}
            selected={selectedSpecialization === item.id}
            onPress={() => {
              if (selectedSpecialization === item.id) {
                setSelectedSpecialization(null);
              } else {
                setSelectedSpecialization(item.id);
              }
            }}
            style={[styles.specializationChip, selectedSpecialization === item.id && styles.selectedChip]}
            textStyle={[styles.chipText, selectedSpecialization === item.id && styles.selectedChipText]}
          >
            {item.name}
          </Chip>
        ))}
      </ScrollView>

      <View style={styles.resultContainer}>
        <Text style={styles.resultText}>{filteredDoctors.length} doctors found</Text>
      </View>

      <FlatList
        data={filteredDoctors}
        renderItem={renderDoctorCard}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.doctorList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No doctors found</Text>
            <Text style={styles.emptySubText}>Try adjusting your filters</Text>
            <Button mode="contained" onPress={resetFilters} style={styles.resetButton}>
              Reset Filters
            </Button>
          </View>
        }
      />

      <Portal>
        <Modal
          visible={filterModalVisible}
          onDismiss={() => setFilterModalVisible(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <ScrollView>
            <Title style={styles.modalTitle}>Filter & Sort</Title>

            <Text style={styles.filterSectionTitle}>Sort By</Text>
            <RadioButton.Group onValueChange={(value) => setSortBy(value)} value={sortBy}>
              <RadioButton.Item label="Top Rated" value="rating" />
              <RadioButton.Item label="Most Experienced" value="experience" />
              <RadioButton.Item label="Price: Low to High" value="priceLow" />
              <RadioButton.Item label="Price: High to Low" value="priceHigh" />
            </RadioButton.Group>

            <Divider style={styles.divider} />

            <Text style={styles.filterSectionTitle}>Availability</Text>
            <RadioButton.Group
              onValueChange={(value) => setAvailabilityFilter(value)}
              value={availabilityFilter}
            >
              <RadioButton.Item label="All" value="all" />
              <RadioButton.Item label="Available Today" value="today" />
              <RadioButton.Item label="Available Tomorrow" value="tomorrow" />
            </RadioButton.Group>

            <Divider style={styles.divider} />

            <Text style={styles.filterSectionTitle}>Experience</Text>
            <RadioButton.Group
              onValueChange={(value) => setExperienceFilter(value)}
              value={experienceFilter}
            >
              <RadioButton.Item label="All" value="all" />
              <RadioButton.Item label="Less than 5 years" value="less5" />
              <RadioButton.Item label="5-10 years" value="5to10" />
              <RadioButton.Item label="More than 10 years" value="more10" />
            </RadioButton.Group>

            <Divider style={styles.divider} />

            <Text style={styles.filterSectionTitle}>Price Range</Text>
            <RadioButton.Group
              onValueChange={(value) => setPriceRangeFilter(value)}
              value={priceRangeFilter}
            >
              <RadioButton.Item label="All" value="all" />
              <RadioButton.Item label="Less than $50" value="less50" />
              <RadioButton.Item label="$50-$100" value="50to100" />
              <RadioButton.Item label="More than $100" value="more100" />
            </RadioButton.Group>

            <View style={styles.modalButtonContainer}>
              <Button mode="outlined" onPress={resetFilters} style={styles.modalButton}>
                Reset
              </Button>
              <Button
                mode="contained"
                onPress={() => setFilterModalVisible(false)}
                style={styles.modalButton}
              >
                Apply
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: 8,
  },
  searchBar: {
    flex: 1,
    elevation: 2,
  },
  filterButton: {
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    backgroundColor: '#fff',
    width: 48,
    borderRadius: 4,
    elevation: 2,
  },
  specializationList: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  specializationChip: {
    marginRight: 8,
    backgroundColor: '#fff',
  },
  selectedChip: {
    backgroundColor: '#6200ee',
  },
  chipText: {
    color: '#6200ee',
  },
  selectedChipText: {
    color: '#fff',
  },
  resultContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  resultText: {
    color: '#666',
  },
  doctorList: {
    padding: 16,
    paddingTop: 0,
  },
  doctorCard: {
    marginBottom: 16,
    elevation: 2,
  },
  doctorCardContent: {
    flexDirection: 'row',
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
    marginBottom: 8,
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
  languagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  languageChip: {
    marginRight: 8,
    marginBottom: 4,
    height: 24,
    backgroundColor: '#E8F5E9',
  },
  languageChipText: {
    fontSize: 10,
    color: '#4CAF50',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  consultationFee: {
    fontWeight: 'bold',
  },
  availability: {
    color: '#4CAF50',
  },
  cardActions: {
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  bookButton: {
    backgroundColor: '#6200ee',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
  },
  emptySubText: {
    color: '#666',
    marginBottom: 16,
  },
  resetButton: {
    marginTop: 8,
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 8,
    padding: 20,
    maxHeight: '80%',
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: 16,
  },
  filterSectionTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 8,
  },
  divider: {
    marginVertical: 16,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    marginBottom: 8,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 8,
  },
});

export default DoctorListScreen;