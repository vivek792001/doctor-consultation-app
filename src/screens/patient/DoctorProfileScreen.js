import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import {
  Text,
  Title,
  Paragraph,
  Avatar,
  Button,
  Card,
  Chip,
  Divider,
  List,
  IconButton,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../../contexts/AuthContext';
import { getDoctorById, getDoctorReviews, getDoctorAvailability } from '../../services/supabaseService';

const DoctorProfileScreen = ({ navigation, route }) => {
  const [doctor, setDoctor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('about');
  const { state: authState } = useContext(AuthContext);

  useEffect(() => {
    const fetchDoctorData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const doctorId = route.params?.doctorId;
        if (!doctorId) {
          throw new Error('Doctor ID is required');
        }
        
        // Fetch doctor details
        const { data: doctorData, error: doctorError } = await getDoctorById(doctorId);
        if (doctorError) throw doctorError;
        if (!doctorData) throw new Error('Doctor not found');
        
        setDoctor(doctorData);
        
        // Fetch doctor reviews
        const { data: reviewsData, error: reviewsError } = await getDoctorReviews(doctorId);
        if (reviewsError) throw reviewsError;
        setReviews(reviewsData || []);
        
        // Fetch doctor availability
        const { data: availabilityData, error: availabilityError } = await getDoctorAvailability(doctorId);
        if (availabilityError) throw availabilityError;
        setAvailability(availabilityData || []);
        
      } catch (err) {
        console.error('Error fetching doctor data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDoctorData();
  }, [route.params?.doctorId]);

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#0066CC" />
        <Text style={styles.loadingText}>Loading doctor details...</Text>
      </View>
    );
  }
  
  if (error || !doctor) {
    return (
      <View style={[styles.container, styles.errorContainer]}>
        <Ionicons name="alert-circle" size={50} color="#B00020" />
        <Text style={styles.errorText}>Error: {error || 'Doctor not found'}</Text>
        <Button mode="contained" onPress={() => navigation.goBack()}>
          Go Back
        </Button>
      </View>
    );
  }

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const halfStar = rating - fullStars >= 0.5;

    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(
          <Ionicons key={`star-${i}`} name="star" size={16} color="#FFC107" style={styles.starIcon} />
        );
      } else if (i === fullStars && halfStar) {
        stars.push(
          <Ionicons key={`star-half-${i}`} name="star-half" size={16} color="#FFC107" style={styles.starIcon} />
        );
      } else {
        stars.push(
          <Ionicons key={`star-outline-${i}`} name="star-outline" size={16} color="#FFC107" style={styles.starIcon} />
        );
      }
    }

    return stars;
  };

  const renderReviewStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Ionicons
          key={`review-star-${i}`}
          name={i < rating ? 'star' : 'star-outline'}
          size={14}
          color="#FFC107"
          style={styles.reviewStarIcon}
        />
      );
    }
    return stars;
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <View style={styles.doctorInfoContainer}>
          <Avatar.Image source={{ uri: doctor.image }} size={100} />
          <View style={styles.doctorInfo}>
            <Title style={styles.doctorName}>{doctor.name}</Title>
            <Paragraph style={styles.doctorSpecialization}>{doctor.specialization}</Paragraph>
            <View style={styles.ratingContainer}>
              {renderStars(doctor.rating)}
              <Text style={styles.ratingText}>
                {doctor.rating} ({doctor.totalReviews} reviews)
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{doctor.experience}+</Text>
            <Text style={styles.statLabel}>Experience</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{doctor.totalReviews}+</Text>
            <Text style={styles.statLabel}>Patients</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{doctor.rating}</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
        </View>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'about' && styles.activeTabButton]}
          onPress={() => setActiveTab('about')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'about' && styles.activeTabButtonText]}>
            About
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'reviews' && styles.activeTabButton]}
          onPress={() => setActiveTab('reviews')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'reviews' && styles.activeTabButtonText]}>
            Reviews
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeTab === 'availability' && styles.activeTabButton]}
          onPress={() => setActiveTab('availability')}
        >
          <Text style={[styles.tabButtonText, activeTab === 'availability' && styles.activeTabButtonText]}>
            Availability
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'about' ? (
        <View style={styles.contentContainer}>
          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.sectionTitle}>About</Title>
              <Paragraph style={styles.aboutText}>{doctor.about}</Paragraph>
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.sectionTitle}>Specializations</Title>
              <View style={styles.specializationsContainer}>
                {doctor.services.map((service, index) => (
                  <Chip key={index} style={styles.specializationChip}>
                    {service}
                  </Chip>
                ))}
              </View>
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.sectionTitle}>Information</Title>
              
              <List.Item
                title="Consultation Fee"
                description={`$${doctor.consultationFee} per session`}
                left={() => <List.Icon icon="cash" color="#6200ee" />}
                titleStyle={styles.infoTitle}
                descriptionStyle={styles.infoDescription}
              />
              
              <Divider />
              
              <List.Item
                title="Languages"
                description={doctor.languages.join(', ')}
                left={() => <List.Icon icon="translate" color="#6200ee" />}
                titleStyle={styles.infoTitle}
                descriptionStyle={styles.infoDescription}
              />
              
              <Divider />
              
              <List.Item
                title="Qualification"
                description={doctor.qualification}
                left={() => <List.Icon icon="school" color="#6200ee" />}
                titleStyle={styles.infoTitle}
                descriptionStyle={styles.infoDescription}
              />
              
              <Divider />
              
              <List.Item
                title="Availability"
                description={availability.length > 0 ? 
                  `${availability.map(slot => slot.day).join(', ')}` : 
                  'Check availability tab for details'}
                left={() => <List.Icon icon="calendar" color="#6200ee" />}
                titleStyle={styles.infoTitle}
                descriptionStyle={styles.infoDescription}
              />
              
              <Divider />
              
              <List.Item
                title="Location"
                description={doctor.location}
                left={() => <List.Icon icon="map-marker" color="#6200ee" />}
                titleStyle={styles.infoTitle}
                descriptionStyle={styles.infoDescription}
              />
            </Card.Content>
          </Card>
        </View>
      ) : activeTab === 'reviews' ? (
        <View style={styles.contentContainer}>
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.reviewsHeader}>
                <Title style={styles.sectionTitle}>Patient Reviews</Title>
                <View style={styles.overallRatingContainer}>
                  <Text style={styles.overallRatingValue}>{doctor.rating}</Text>
                  <View style={styles.overallRatingStars}>{renderStars(doctor.rating)}</View>
                  <Text style={styles.totalReviewsText}>{doctor.totalReviews} reviews</Text>
                </View>
              </View>

              {reviews.length > 0 ? (
                reviews.map((review) => (
                  <View key={review.id} style={styles.reviewItem}>
                    <View style={styles.reviewHeader}>
                      <View style={styles.reviewUser}>
                        <Avatar.Image 
                          source={{ uri: review.patient_image || 'https://via.placeholder.com/40' }} 
                          size={40} 
                        />
                        <View style={styles.reviewUserInfo}>
                          <Text style={styles.reviewUserName}>{review.patient_name}</Text>
                          <Text style={styles.reviewDate}>{new Date(review.created_at).toLocaleDateString()}</Text>
                        </View>
                      </View>
                      <View style={styles.reviewRating}>
                        {renderReviewStars(review.rating)}
                      </View>
                    </View>
                    <Paragraph style={styles.reviewComment}>{review.comment}</Paragraph>
                    <Divider style={styles.reviewDivider} />
                  </View>
                ))
              ) : (
                <View style={styles.noReviewsContainer}>
                  <Ionicons name="chatbubble-outline" size={50} color="#BDBDBD" />
                  <Text style={styles.noReviewsText}>No reviews yet</Text>
                </View>
              )}

              <Button
                mode="text"
                onPress={() => {}}
                style={styles.seeMoreButton}
                labelStyle={styles.seeMoreButtonLabel}
              >
                See More Reviews
              </Button>
            </Card.Content>
          </Card>
        </View>
      ) : (
        <View style={styles.contentContainer}>
          <Card style={styles.card}>
            <Card.Content>
              <Title style={styles.sectionTitle}>Doctor Availability</Title>
              {availability.length > 0 ? (
                <View>
                  {availability.map((slot) => (
                    <View key={slot.id} style={styles.availabilityItem}>
                      <View style={styles.availabilityHeader}>
                        <Text style={styles.availabilityDay}>{slot.day}</Text>
                        <Chip 
                          style={[styles.availabilityChip, { backgroundColor: slot.is_available ? '#E8F5E9' : '#FFEBEE' }]}
                        >
                          {slot.is_available ? 'Available' : 'Unavailable'}
                        </Chip>
                      </View>
                      <Text style={styles.availabilityTime}>{slot.start_time} - {slot.end_time}</Text>
                      <Divider style={styles.availabilityDivider} />
                    </View>
                  ))}
                </View>
              ) : (
                <View style={styles.noAvailabilityContainer}>
                  <Ionicons name="calendar-outline" size={50} color="#BDBDBD" />
                  <Text style={styles.noAvailabilityText}>No availability information</Text>
                </View>
              )}
            </Card.Content>
          </Card>
        </View>
      )}

      <View style={styles.bottomButtonContainer}>
        <Button
          mode="outlined"
          onPress={() => navigation.navigate('ChatDetail', { doctorId: doctor.id })}
          style={styles.chatButton}
          icon="chat"
        >
          Chat
        </Button>
        <Button
          mode="contained"
          onPress={() => navigation.navigate('BookAppointment', { doctorId: doctor.id })}
          style={styles.bookButton}
        >
          Book Appointment
        </Button>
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
    justifyContent: 'center',
    alignItems: 'center',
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
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 2,
  },
  doctorInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  doctorInfo: {
    marginLeft: 20,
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
  starIcon: {
    marginRight: 2,
  },
  ratingText: {
    marginLeft: 4,
    color: '#666',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    padding: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#6200ee',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#ddd',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTabButton: {
    borderBottomWidth: 2,
    borderBottomColor: '#6200ee',
  },
  tabButtonText: {
    color: '#666',
    fontWeight: 'bold',
  },
  activeTabButtonText: {
    color: '#6200ee',
  },
  contentContainer: {
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  aboutText: {
    lineHeight: 22,
  },
  specializationsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  specializationChip: {
    margin: 4,
    backgroundColor: '#E8F5E9',
  },
  infoTitle: {
    fontSize: 14,
  },
  infoDescription: {
    fontSize: 14,
  },
  reviewsHeader: {
    marginBottom: 16,
  },
  overallRatingContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  overallRatingValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#6200ee',
  },
  overallRatingStars: {
    flexDirection: 'row',
    marginVertical: 8,
  },
  totalReviewsText: {
    color: '#666',
  },
  reviewItem: {
    marginBottom: 16,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewUser: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewUserInfo: {
    marginLeft: 12,
  },
  reviewUserName: {
    fontWeight: 'bold',
  },
  reviewDate: {
    fontSize: 12,
    color: '#666',
  },
  reviewRating: {
    flexDirection: 'row',
  },
  reviewStarIcon: {
    marginRight: 2,
  },
  reviewComment: {
    marginBottom: 12,
  },
  reviewDivider: {
    marginVertical: 8,
  },
  seeMoreButton: {
    alignSelf: 'center',
    marginTop: 8,
  },
  seeMoreButtonLabel: {
    color: '#6200ee',
  },
  bottomButtonContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  chatButton: {
    flex: 1,
    marginRight: 8,
    borderColor: '#6200ee',
  },
  bookButton: {
    flex: 2,
    backgroundColor: '#6200ee',
  },
  noReviewsContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noReviewsText: {
    marginTop: 10,
    fontSize: 16,
    color: '#757575',
  },
  noAvailabilityContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noAvailabilityText: {
    marginTop: 10,
    fontSize: 16,
    color: '#757575',
  },
  availabilityItem: {
    marginBottom: 16,
  },
  availabilityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  availabilityDay: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  availabilityChip: {
    height: 28,
  },
  availabilityTime: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  availabilityDivider: {
    marginTop: 8,
  },
});

export default DoctorProfileScreen;