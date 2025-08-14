import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Share,
  Platform,
  Alert,
} from 'react-native';
import {
  Text,
  Title,
  Paragraph,
  Card,
  Button,
  Divider,
  List,
  Avatar,
  FAB,
  Portal,
  Dialog,
  ActivityIndicator,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';

const PrescriptionDetailsScreen = ({ navigation, route }) => {
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [shareLoading, setShareLoading] = useState(false);
  const [dialogVisible, setDialogVisible] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);

  // Get prescription from route params
  const { prescription } = route.params || {};
  
  // Mock doctor and appointment details
  const doctorDetails = {
    name: 'Dr. Michael Brown',
    specialization: 'Neurologist',
    image: 'https://randomuser.me/api/portraits/men/3.jpg',
    registrationNumber: 'MED12345',
    clinic: 'Neuro Care Center',
    address: '123 Medical Plaza, New York, NY 10001',
  };
  
  const appointmentDetails = {
    date: '2023-10-25',
    time: '11:00 AM',
    type: 'Video Consultation',
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleShare = async () => {
    setShareLoading(true);
    
    try {
      // In a real app, we would generate a shareable link or PDF
      // For now, we'll just share a text summary
      const prescriptionText = `
        Prescription from ${doctorDetails.name} (${doctorDetails.specialization})
        Date: ${formatDate(appointmentDetails.date)}
        
        Medicines:
        ${prescription.medicines.map(med => `- ${med.name} ${med.dosage} - ${med.frequency}`).join('\n')}
        
        Notes: ${prescription.notes}
        
        Follow-up: ${prescription.followUp}
      `;
      
      await Share.share({
        message: prescriptionText,
        title: 'My Prescription',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share prescription');
    } finally {
      setShareLoading(false);
    }
  };

  const handleDownload = () => {
    setDownloadLoading(true);
    
    // Simulate download process
    setTimeout(() => {
      setDownloadLoading(false);
      Alert.alert(
        'Download Complete',
        'Prescription has been saved to your device',
        [{ text: 'OK' }]
      );
    }, 2000);
  };

  const handlePrint = () => {
    setDialogVisible(true);
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.headerContainer}>
              <Title style={styles.title}>Prescription</Title>
              <Text style={styles.prescriptionId}>ID: {prescription.id}</Text>
            </View>
            
            <Divider style={styles.divider} />
            
            <View style={styles.doctorContainer}>
              <Avatar.Image source={{ uri: doctorDetails.image }} size={60} />
              <View style={styles.doctorInfo}>
                <Title style={styles.doctorName}>{doctorDetails.name}</Title>
                <Text style={styles.doctorSpecialization}>{doctorDetails.specialization}</Text>
                <Text style={styles.doctorRegistration}>Reg. No: {doctorDetails.registrationNumber}</Text>
              </View>
            </View>
            
            <View style={styles.clinicContainer}>
              <Text style={styles.clinicName}>{doctorDetails.clinic}</Text>
              <Text style={styles.clinicAddress}>{doctorDetails.address}</Text>
            </View>
            
            <Divider style={styles.divider} />
            
            <View style={styles.appointmentContainer}>
              <View style={styles.appointmentDetail}>
                <Ionicons name="calendar-outline" size={20} color="#6200ee" />
                <Text style={styles.appointmentText}>{formatDate(appointmentDetails.date)}</Text>
              </View>
              <View style={styles.appointmentDetail}>
                <Ionicons name="time-outline" size={20} color="#6200ee" />
                <Text style={styles.appointmentText}>{appointmentDetails.time}</Text>
              </View>
              <View style={styles.appointmentDetail}>
                <Ionicons name="videocam-outline" size={20} color="#6200ee" />
                <Text style={styles.appointmentText}>{appointmentDetails.type}</Text>
              </View>
            </View>
            
            <Divider style={styles.divider} />
            
            <Title style={styles.sectionTitle}>Medicines</Title>
            {prescription.medicines.map((medicine, index) => (
              <List.Item
                key={index}
                title={medicine.name}
                description={`${medicine.dosage} - ${medicine.frequency}`}
                left={props => <List.Icon {...props} icon="pill" color="#6200ee" />}
                style={styles.medicineItem}
              />
            ))}
            
            <Divider style={styles.divider} />
            
            <Title style={styles.sectionTitle}>Doctor's Notes</Title>
            <Card style={styles.notesCard}>
              <Card.Content>
                <Paragraph style={styles.notesText}>{prescription.notes}</Paragraph>
              </Card.Content>
            </Card>
            
            <Divider style={styles.divider} />
            
            <View style={styles.followUpContainer}>
              <Title style={styles.sectionTitle}>Follow-up</Title>
              <Text style={styles.followUpText}>After {prescription.followUp}</Text>
              <Button
                mode="contained"
                onPress={() => navigation.navigate('BookAppointment', { doctorId: '3' })}
                style={styles.followUpButton}
                icon="calendar-plus"
              >
                Book Follow-up
              </Button>
            </View>
          </Card.Content>
        </Card>
      </ScrollView>
      
      <Portal>
        <FAB.Group
          open={fabOpen}
          icon={fabOpen ? 'close' : 'dots-vertical'}
          actions={[
            {
              icon: 'download',
              label: 'Download PDF',
              onPress: handleDownload,
              loading: downloadLoading,
            },
            {
              icon: 'printer',
              label: 'Print',
              onPress: handlePrint,
            },
            {
              icon: 'share-variant',
              label: 'Share',
              onPress: handleShare,
              loading: shareLoading,
            },
          ]}
          onStateChange={({ open }) => setFabOpen(open)}
          style={styles.fab}
        />
      </Portal>
      
      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>Print Prescription</Dialog.Title>
          <Dialog.Content>
            <Paragraph>
              {Platform.OS === 'ios' || Platform.OS === 'android'
                ? 'To print from your mobile device, please download the prescription as a PDF first, then use your device\'s print functionality.'
                : 'Do you want to print this prescription?'}
            </Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Cancel</Button>
            {!(Platform.OS === 'ios' || Platform.OS === 'android') && (
              <Button onPress={() => {
                setDialogVisible(false);
                // In a real app, this would trigger the print dialog
                Alert.alert('Print', 'Sending to printer...');
              }}>
                Print
              </Button>
            )}
            <Button onPress={() => {
              setDialogVisible(false);
              handleDownload();
            }}>
              Download PDF
            </Button>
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
  scrollView: {
    flex: 1,
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  prescriptionId: {
    color: '#666',
  },
  divider: {
    marginVertical: 16,
  },
  doctorContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  doctorInfo: {
    marginLeft: 16,
    flex: 1,
  },
  doctorName: {
    fontSize: 18,
    marginBottom: 4,
  },
  doctorSpecialization: {
    color: '#666',
    marginBottom: 4,
  },
  doctorRegistration: {
    fontSize: 12,
    color: '#666',
  },
  clinicContainer: {
    marginBottom: 16,
  },
  clinicName: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  clinicAddress: {
    color: '#666',
  },
  appointmentContainer: {
    marginBottom: 16,
  },
  appointmentDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  appointmentText: {
    marginLeft: 8,
    color: '#333',
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  medicineItem: {
    paddingVertical: 4,
  },
  notesCard: {
    backgroundColor: '#f9f9f9',
    marginBottom: 16,
  },
  notesText: {
    lineHeight: 22,
  },
  followUpContainer: {
    marginBottom: 16,
  },
  followUpText: {
    fontSize: 16,
    marginBottom: 16,
    color: '#333',
  },
  followUpButton: {
    backgroundColor: '#6200ee',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default PrescriptionDetailsScreen;