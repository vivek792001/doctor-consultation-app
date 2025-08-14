import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
} from 'react-native';
import {
  Text,
  Appbar,
  Surface,
  TextInput,
  Button,
  Avatar,
  Chip,
  Divider,
  Portal,
  Modal,
  RadioButton,
  IconButton,
  useTheme,
} from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

const PostCallScreen = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { appointmentId, callDuration } = route.params || {};
  
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [showFollowUpModal, setShowFollowUpModal] = useState(false);
  const [followUpType, setFollowUpType] = useState('video');
  
  // Mock appointment data
  const appointmentDetails = {
    id: appointmentId || '1',
    doctorName: 'Dr. John Smith',
    doctorSpecialization: 'Cardiologist',
    doctorImage: 'https://randomuser.me/api/portraits/men/1.jpg',
    patientName: 'David Wilson',
    patientImage: 'https://randomuser.me/api/portraits/men/32.jpg',
    date: new Date(),
    callDuration: callDuration || 720, // 12 minutes in seconds
  };
  
  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleRating = (value) => {
    setRating(value);
  };

  const handleSubmitFeedback = () => {
    // In a real app, we would submit the feedback to the API
    console.log('Submitting feedback:', { rating, feedback });
    
    // Navigate back to appointments screen
    navigation.navigate('Appointments');
  };

  const handleScheduleFollowUp = () => {
    setShowFollowUpModal(false);
    
    // Navigate to booking screen with pre-filled doctor info
    navigation.navigate('BookAppointment', {
      doctorId: appointmentDetails.id,
      isFollowUp: true,
      consultationType: followUpType,
    });
  };

  const renderRatingStars = () => {
    const stars = [];
    
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => handleRating(i)}
          style={styles.starContainer}
        >
          <Ionicons
            name={i <= rating ? 'star' : 'star-outline'}
            size={36}
            color={i <= rating ? '#FFC107' : '#CCCCCC'}
          />
        </TouchableOpacity>
      );
    }
    
    return <View style={styles.ratingContainer}>{stars}</View>;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : null}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <Appbar.Header>
          <Appbar.BackAction onPress={() => navigation.goBack()} />
          <Appbar.Content title="Call Summary" />
        </Appbar.Header>
        
        <ScrollView style={styles.scrollView}>
          <Surface style={styles.callSummaryCard}>
            <View style={styles.doctorInfoContainer}>
              <Avatar.Image
                source={{ uri: appointmentDetails.doctorImage }}
                size={60}
              />
              <View style={styles.doctorTextContainer}>
                <Text style={styles.doctorName}>{appointmentDetails.doctorName}</Text>
                <Text style={styles.doctorSpecialization}>
                  {appointmentDetails.doctorSpecialization}
                </Text>
              </View>
            </View>
            
            <Divider style={styles.divider} />
            
            <View style={styles.callDetailsContainer}>
              <View style={styles.callDetailItem}>
                <Ionicons name="calendar" size={20} color={colors.primary} />
                <Text style={styles.callDetailText}>
                  {appointmentDetails.date.toLocaleDateString()}
                </Text>
              </View>
              
              <View style={styles.callDetailItem}>
                <Ionicons name="time" size={20} color={colors.primary} />
                <Text style={styles.callDetailText}>
                  {appointmentDetails.date.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </Text>
              </View>
              
              <View style={styles.callDetailItem}>
                <Ionicons name="hourglass" size={20} color={colors.primary} />
                <Text style={styles.callDetailText}>
                  Duration: {formatDuration(appointmentDetails.callDuration)}
                </Text>
              </View>
            </View>
          </Surface>
          
          <Surface style={styles.actionsCard}>
            <Text style={styles.sectionTitle}>Actions</Text>
            
            <View style={styles.actionsContainer}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => setShowPrescriptionModal(true)}
              >
                <View style={[styles.actionIconContainer, { backgroundColor: '#E3F2FD' }]}>
                  <Ionicons name="document-text" size={24} color="#2196F3" />
                </View>
                <Text style={styles.actionText}>View Prescription</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => navigation.navigate('Chat', { appointmentId: appointmentDetails.id })}
              >
                <View style={[styles.actionIconContainer, { backgroundColor: '#E8F5E9' }]}>
                  <Ionicons name="chatbubbles" size={24} color="#4CAF50" />
                </View>
                <Text style={styles.actionText}>Continue Chat</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => setShowFollowUpModal(true)}
              >
                <View style={[styles.actionIconContainer, { backgroundColor: '#FFF3E0' }]}>
                  <Ionicons name="calendar" size={24} color="#FF9800" />
                </View>
                <Text style={styles.actionText}>Schedule Follow-up</Text>
              </TouchableOpacity>
            </View>
          </Surface>
          
          <Surface style={styles.feedbackCard}>
            <Text style={styles.sectionTitle}>Rate your experience</Text>
            
            {renderRatingStars()}
            
            <TextInput
              label="Additional Feedback (Optional)"
              value={feedback}
              onChangeText={setFeedback}
              multiline
              numberOfLines={4}
              mode="outlined"
              style={styles.feedbackInput}
            />
            
            <Button
              mode="contained"
              onPress={handleSubmitFeedback}
              style={styles.submitButton}
              disabled={rating === 0}
            >
              Submit Feedback
            </Button>
          </Surface>
        </ScrollView>
        
        {/* Prescription Modal */}
        <Portal>
          <Modal
            visible={showPrescriptionModal}
            onDismiss={() => setShowPrescriptionModal(false)}
            contentContainerStyle={styles.modalContainer}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Prescription</Text>
              <IconButton
                icon="close"
                size={24}
                onPress={() => setShowPrescriptionModal(false)}
              />
            </View>
            
            <Divider />
            
            <ScrollView style={styles.prescriptionContainer}>
              <View style={styles.prescriptionHeader}>
                <Text style={styles.prescriptionTitle}>Dr. John Smith</Text>
                <Text style={styles.prescriptionSubtitle}>Cardiologist</Text>
                <Text style={styles.prescriptionDate}>
                  Date: {new Date().toLocaleDateString()}
                </Text>
              </View>
              
              <Divider style={styles.prescriptionDivider} />
              
              <View style={styles.patientInfoSection}>
                <Text style={styles.prescriptionSectionTitle}>Patient Information</Text>
                <Text>Name: David Wilson</Text>
                <Text>Age: 45 years</Text>
                <Text>Gender: Male</Text>
              </View>
              
              <View style={styles.diagnosisSection}>
                <Text style={styles.prescriptionSectionTitle}>Diagnosis</Text>
                <Text>Hypertension (Primary)</Text>
                <Text>Elevated cholesterol levels</Text>
              </View>
              
              <View style={styles.medicationsSection}>
                <Text style={styles.prescriptionSectionTitle}>Medications</Text>
                
                <View style={styles.medicationItem}>
                  <Text style={styles.medicationName}>1. Lisinopril 10mg</Text>
                  <Text style={styles.medicationInstructions}>
                    Take 1 tablet by mouth once daily
                  </Text>
                  <Text style={styles.medicationDuration}>Duration: 30 days</Text>
                </View>
                
                <View style={styles.medicationItem}>
                  <Text style={styles.medicationName}>2. Atorvastatin 20mg</Text>
                  <Text style={styles.medicationInstructions}>
                    Take 1 tablet by mouth at bedtime
                  </Text>
                  <Text style={styles.medicationDuration}>Duration: 30 days</Text>
                </View>
              </View>
              
              <View style={styles.testsSection}>
                <Text style={styles.prescriptionSectionTitle}>Recommended Tests</Text>
                <Text>- Complete Blood Count (CBC)</Text>
                <Text>- Lipid Profile</Text>
                <Text>- Kidney Function Test</Text>
              </View>
              
              <View style={styles.adviceSection}>
                <Text style={styles.prescriptionSectionTitle}>Advice</Text>
                <Text>- Reduce salt intake</Text>
                <Text>- Regular exercise (30 minutes daily)</Text>
                <Text>- Monitor blood pressure regularly</Text>
                <Text>- Avoid excessive alcohol consumption</Text>
              </View>
              
              <View style={styles.followUpSection}>
                <Text style={styles.prescriptionSectionTitle}>Follow-up</Text>
                <Text>Schedule a follow-up appointment in 2 weeks</Text>
              </View>
              
              <View style={styles.signatureSection}>
                <Text style={styles.doctorSignature}>Dr. John Smith</Text>
                <Text>MD, Cardiology</Text>
                <Text>License #: MED12345</Text>
              </View>
            </ScrollView>
            
            <View style={styles.modalActions}>
              <Button
                mode="outlined"
                onPress={() => console.log('Download prescription')}
                icon="download"
                style={styles.modalButton}
              >
                Download
              </Button>
              
              <Button
                mode="contained"
                onPress={() => setShowPrescriptionModal(false)}
                style={styles.modalButton}
              >
                Close
              </Button>
            </View>
          </Modal>
        </Portal>
        
        {/* Follow-up Modal */}
        <Portal>
          <Modal
            visible={showFollowUpModal}
            onDismiss={() => setShowFollowUpModal(false)}
            contentContainerStyle={styles.modalContainer}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Schedule Follow-up</Text>
              <IconButton
                icon="close"
                size={24}
                onPress={() => setShowFollowUpModal(false)}
              />
            </View>
            
            <Divider />
            
            <View style={styles.followUpModalContent}>
              <Text style={styles.followUpText}>
                Schedule a follow-up appointment with Dr. John Smith
              </Text>
              
              <Text style={styles.consultationTypeTitle}>Consultation Type</Text>
              
              <RadioButton.Group
                onValueChange={value => setFollowUpType(value)}
                value={followUpType}
              >
                <View style={styles.consultationTypeOption}>
                  <RadioButton value="video" />
                  <View style={styles.consultationTypeInfo}>
                    <Text style={styles.consultationTypeLabel}>Video Consultation</Text>
                    <Text style={styles.consultationTypeDescription}>
                      Talk to the doctor through a video call
                    </Text>
                  </View>
                  <Ionicons name="videocam" size={24} color={colors.primary} />
                </View>
                
                <Divider style={styles.optionDivider} />
                
                <View style={styles.consultationTypeOption}>
                  <RadioButton value="chat" />
                  <View style={styles.consultationTypeInfo}>
                    <Text style={styles.consultationTypeLabel}>Chat Consultation</Text>
                    <Text style={styles.consultationTypeDescription}>
                      Chat with the doctor through messages
                    </Text>
                  </View>
                  <Ionicons name="chatbubbles" size={24} color={colors.primary} />
                </View>
                
                <Divider style={styles.optionDivider} />
                
                <View style={styles.consultationTypeOption}>
                  <RadioButton value="in-person" />
                  <View style={styles.consultationTypeInfo}>
                    <Text style={styles.consultationTypeLabel}>In-person Visit</Text>
                    <Text style={styles.consultationTypeDescription}>
                      Visit the doctor at their clinic
                    </Text>
                  </View>
                  <Ionicons name="medical" size={24} color={colors.primary} />
                </View>
              </RadioButton.Group>
            </View>
            
            <View style={styles.modalActions}>
              <Button
                mode="outlined"
                onPress={() => setShowFollowUpModal(false)}
                style={styles.modalButton}
              >
                Cancel
              </Button>
              
              <Button
                mode="contained"
                onPress={handleScheduleFollowUp}
                style={styles.modalButton}
              >
                Continue
              </Button>
            </View>
          </Modal>
        </Portal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  callSummaryCard: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
  },
  doctorInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  doctorTextContainer: {
    marginLeft: 16,
  },
  doctorName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  doctorSpecialization: {
    fontSize: 14,
    color: '#666',
  },
  divider: {
    marginVertical: 12,
  },
  callDetailsContainer: {
    marginTop: 8,
  },
  callDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  callDetailText: {
    marginLeft: 8,
    fontSize: 14,
  },
  actionsCard: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  actionButton: {
    alignItems: 'center',
    width: '30%',
  },
  actionIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  actionText: {
    textAlign: 'center',
    fontSize: 12,
  },
  feedbackCard: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
  },
  ratingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  starContainer: {
    padding: 8,
  },
  feedbackInput: {
    marginBottom: 16,
  },
  submitButton: {
    marginTop: 8,
  },
  modalContainer: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 8,
    maxHeight: '80%',
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  prescriptionContainer: {
    padding: 16,
    maxHeight: 500,
  },
  prescriptionHeader: {
    alignItems: 'center',
    marginBottom: 16,
  },
  prescriptionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  prescriptionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  prescriptionDate: {
    fontSize: 12,
    color: '#666',
  },
  prescriptionDivider: {
    marginVertical: 16,
  },
  patientInfoSection: {
    marginBottom: 16,
  },
  prescriptionSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  diagnosisSection: {
    marginBottom: 16,
  },
  medicationsSection: {
    marginBottom: 16,
  },
  medicationItem: {
    marginBottom: 12,
    paddingLeft: 8,
  },
  medicationName: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  medicationInstructions: {
    marginBottom: 2,
  },
  medicationDuration: {
    fontStyle: 'italic',
    fontSize: 12,
  },
  testsSection: {
    marginBottom: 16,
  },
  adviceSection: {
    marginBottom: 16,
  },
  followUpSection: {
    marginBottom: 16,
  },
  signatureSection: {
    marginTop: 24,
    alignItems: 'flex-end',
  },
  doctorSignature: {
    fontWeight: 'bold',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  modalButton: {
    marginLeft: 8,
  },
  followUpModalContent: {
    padding: 16,
  },
  followUpText: {
    fontSize: 16,
    marginBottom: 16,
  },
  consultationTypeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  consultationTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  consultationTypeInfo: {
    flex: 1,
    marginLeft: 8,
  },
  consultationTypeLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  consultationTypeDescription: {
    fontSize: 12,
    color: '#666',
  },
  optionDivider: {
    marginVertical: 8,
  },
});

export default PostCallScreen;