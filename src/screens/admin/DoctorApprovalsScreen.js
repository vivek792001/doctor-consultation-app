import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Image,
  Dimensions,
} from 'react-native';
import {
  Text,
  Card,
  Title,
  Paragraph,
  Button,
  Searchbar,
  Divider,
  List,
  Avatar,
  Chip,
  Badge,
  ActivityIndicator,
  useTheme,
  Dialog,
  Portal,
  IconButton,
  Appbar,
  SegmentedButtons,
} from 'react-native-paper';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

// Mock data for doctor approvals
const mockDoctorApprovals = [
  {
    id: 'd1',
    name: 'Dr. Sarah Johnson',
    specialization: 'Cardiologist',
    experience: 8,
    qualification: 'MD, DM Cardiology',
    registrationNumber: 'MED-2023-45678',
    email: 'sarah.johnson@example.com',
    phone: '+1 234-567-8901',
    image: 'https://randomuser.me/api/portraits/women/22.jpg',
    submittedDate: '2023-08-15',
    documents: [
      { id: 'doc1', name: 'Medical License', url: 'https://example.com/license.pdf' },
      { id: 'doc2', name: 'Board Certification', url: 'https://example.com/certification.pdf' },
      { id: 'doc3', name: 'Identity Proof', url: 'https://example.com/identity.pdf' },
    ],
    about: 'Experienced cardiologist with a focus on preventive cardiology and heart failure management. Completed residency at Mayo Clinic and fellowship at Cleveland Clinic.',
    languages: ['English', 'Spanish'],
    consultationFee: 100,
  },
  {
    id: 'd2',
    name: 'Dr. Michael Chen',
    specialization: 'Neurologist',
    experience: 12,
    qualification: 'MD, DM Neurology',
    registrationNumber: 'MED-2023-56789',
    email: 'michael.chen@example.com',
    phone: '+1 345-678-9012',
    image: 'https://randomuser.me/api/portraits/men/23.jpg',
    submittedDate: '2023-08-16',
    documents: [
      { id: 'doc1', name: 'Medical License', url: 'https://example.com/license.pdf' },
      { id: 'doc2', name: 'Board Certification', url: 'https://example.com/certification.pdf' },
      { id: 'doc3', name: 'Identity Proof', url: 'https://example.com/identity.pdf' },
    ],
    about: 'Board-certified neurologist specializing in stroke management and neurodegenerative disorders. Previously served as department head at University Hospital.',
    languages: ['English', 'Mandarin'],
    consultationFee: 120,
  },
  {
    id: 'd3',
    name: 'Dr. Emily Rodriguez',
    specialization: 'Pediatrician',
    experience: 6,
    qualification: 'MD, DCH',
    registrationNumber: 'MED-2023-67890',
    email: 'emily.rodriguez@example.com',
    phone: '+1 456-789-0123',
    image: 'https://randomuser.me/api/portraits/women/24.jpg',
    submittedDate: '2023-08-17',
    documents: [
      { id: 'doc1', name: 'Medical License', url: 'https://example.com/license.pdf' },
      { id: 'doc2', name: 'Board Certification', url: 'https://example.com/certification.pdf' },
      { id: 'doc3', name: 'Identity Proof', url: 'https://example.com/identity.pdf' },
    ],
    about: 'Compassionate pediatrician with special interest in childhood development and preventive care. Trained at Children\'s Hospital of Philadelphia.',
    languages: ['English', 'Spanish', 'Portuguese'],
    consultationFee: 85,
  },
  {
    id: 'd4',
    name: 'Dr. James Wilson',
    specialization: 'Orthopedic Surgeon',
    experience: 15,
    qualification: 'MD, MS Orthopedics',
    registrationNumber: 'MED-2023-78901',
    email: 'james.wilson@example.com',
    phone: '+1 567-890-1234',
    image: 'https://randomuser.me/api/portraits/men/25.jpg',
    submittedDate: '2023-08-18',
    documents: [
      { id: 'doc1', name: 'Medical License', url: 'https://example.com/license.pdf' },
      { id: 'doc2', name: 'Board Certification', url: 'https://example.com/certification.pdf' },
      { id: 'doc3', name: 'Identity Proof', url: 'https://example.com/identity.pdf' },
    ],
    about: 'Orthopedic surgeon with expertise in joint replacement and sports medicine. Published researcher with multiple patents for orthopedic devices.',
    languages: ['English'],
    consultationFee: 150,
  },
  {
    id: 'd5',
    name: 'Dr. Lisa Wong',
    specialization: 'Dermatologist',
    experience: 10,
    qualification: 'MD, DVD',
    registrationNumber: 'MED-2023-89012',
    email: 'lisa.wong@example.com',
    phone: '+1 678-901-2345',
    image: 'https://randomuser.me/api/portraits/women/26.jpg',
    submittedDate: '2023-08-19',
    documents: [
      { id: 'doc1', name: 'Medical License', url: 'https://example.com/license.pdf' },
      { id: 'doc2', name: 'Board Certification', url: 'https://example.com/certification.pdf' },
      { id: 'doc3', name: 'Identity Proof', url: 'https://example.com/identity.pdf' },
    ],
    about: 'Dermatologist specializing in cosmetic dermatology and skin cancer treatment. Trained at NYU and previously practiced at Mount Sinai Hospital.',
    languages: ['English', 'Cantonese'],
    consultationFee: 110,
  },
];

const DoctorApprovalsScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [doctorApprovals, setDoctorApprovals] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [detailsDialogVisible, setDetailsDialogVisible] = useState(false);
  const [confirmDialogVisible, setConfirmDialogVisible] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmDoctorId, setConfirmDoctorId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('pending');
  
  const theme = useTheme();
  const { user } = useAuth();

  useEffect(() => {
    // In a real app, we would fetch data from an API
    // For now, we'll use mock data
    loadData();
  }, []);

  const loadData = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setDoctorApprovals(mockDoctorApprovals);
      setLoading(false);
    }, 1000);
  };

  const onRefresh = () => {
    setRefreshing(true);
    // Simulate API call
    setTimeout(() => {
      loadData();
      setRefreshing(false);
    }, 1000);
  };

  const handleViewDoctorDetails = (doctorId) => {
    const doctor = doctorApprovals.find(d => d.id === doctorId);
    if (doctor) {
      setSelectedDoctor(doctor);
      setDetailsDialogVisible(true);
    }
  };

  const handleApproveDoctor = (doctorId) => {
    setConfirmAction('approve');
    setConfirmDoctorId(doctorId);
    setConfirmDialogVisible(true);
  };

  const handleRejectDoctor = (doctorId) => {
    setConfirmAction('reject');
    setConfirmDoctorId(doctorId);
    setConfirmDialogVisible(true);
  };

  const confirmActionHandler = () => {
    // In a real app, we would call an API to approve/reject the doctor
    // For now, we'll just remove the doctor from the list
    setDoctorApprovals(doctorApprovals.filter(doctor => doctor.id !== confirmDoctorId));
    setConfirmDialogVisible(false);
    setConfirmAction(null);
    setConfirmDoctorId(null);
  };

  const filteredDoctors = doctorApprovals.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doctor.specialization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doctor.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    // For now, all doctors in our mock data are 'pending'
    // In a real app, we would filter by status as well
    return matchesSearch;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading doctor approvals...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Doctor Approvals" />
        <Appbar.Action icon="refresh" onPress={onRefresh} />
      </Appbar.Header>

      <Searchbar
        placeholder="Search by name, specialization, email..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchBar}
      />

      <SegmentedButtons
        value={statusFilter}
        onValueChange={setStatusFilter}
        buttons={[
          { value: 'pending', label: 'Pending' },
          { value: 'approved', label: 'Approved' },
          { value: 'rejected', label: 'Rejected' },
        ]}
        style={styles.segmentedButtons}
      />

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        style={styles.scrollView}
      >
        {filteredDoctors.length > 0 ? (
          filteredDoctors.map((doctor) => (
            <Card key={doctor.id} style={styles.doctorCard}>
              <Card.Content>
                <View style={styles.doctorHeader}>
                  <Avatar.Image source={{ uri: doctor.image }} size={60} />
                  <View style={styles.doctorInfo}>
                    <Title style={styles.doctorName}>{doctor.name}</Title>
                    <Text style={styles.doctorSpecialization}>
                      {doctor.specialization} • {doctor.experience} yrs exp
                    </Text>
                    <Text style={styles.doctorContact}>
                      {doctor.email} • {doctor.phone}
                    </Text>
                  </View>
                </View>

                <Divider style={styles.divider} />

                <View style={styles.doctorDetailsRow}>
                  <View style={styles.doctorDetailItem}>
                    <Text style={styles.detailLabel}>Qualification</Text>
                    <Text style={styles.detailValue}>{doctor.qualification}</Text>
                  </View>
                  <View style={styles.doctorDetailItem}>
                    <Text style={styles.detailLabel}>Registration</Text>
                    <Text style={styles.detailValue}>{doctor.registrationNumber}</Text>
                  </View>
                </View>

                <View style={styles.doctorDetailsRow}>
                  <View style={styles.doctorDetailItem}>
                    <Text style={styles.detailLabel}>Consultation Fee</Text>
                    <Text style={styles.detailValue}>${doctor.consultationFee}</Text>
                  </View>
                  <View style={styles.doctorDetailItem}>
                    <Text style={styles.detailLabel}>Submitted On</Text>
                    <Text style={styles.detailValue}>
                      {new Date(doctor.submittedDate).toLocaleDateString()}
                    </Text>
                  </View>
                </View>

                <Text style={styles.documentsLabel}>Uploaded Documents</Text>
                <View style={styles.documentsContainer}>
                  {doctor.documents.map((document) => (
                    <Chip
                      key={document.id}
                      icon="file-document"
                      style={styles.documentChip}
                      onPress={() => console.log('View document:', document.url)}
                    >
                      {document.name}
                    </Chip>
                  ))}
                </View>

                <View style={styles.actionButtonsContainer}>
                  <Button
                    mode="outlined"
                    icon="eye"
                    onPress={() => handleViewDoctorDetails(doctor.id)}
                    style={styles.viewButton}
                  >
                    View Details
                  </Button>
                  <Button
                    mode="contained"
                    icon="check"
                    onPress={() => handleApproveDoctor(doctor.id)}
                    style={styles.approveButton}
                  >
                    Approve
                  </Button>
                  <Button
                    mode="outlined"
                    icon="close"
                    onPress={() => handleRejectDoctor(doctor.id)}
                    style={styles.rejectButton}
                  >
                    Reject
                  </Button>
                </View>
              </Card.Content>
            </Card>
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="doctor" size={64} color="#ccc" />
            <Text style={styles.emptyText}>
              No {statusFilter} doctor approvals found
            </Text>
            {searchQuery ? (
              <Button
                mode="outlined"
                onPress={() => setSearchQuery('')}
                style={styles.clearSearchButton}
              >
                Clear Search
              </Button>
            ) : null}
          </View>
        )}
      </ScrollView>

      <Portal>
        {/* Doctor Details Dialog */}
        <Dialog
          visible={detailsDialogVisible}
          onDismiss={() => setDetailsDialogVisible(false)}
          style={styles.detailsDialog}
        >
          <Dialog.Title>Doctor Details</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogScrollArea}>
            <ScrollView>
              {selectedDoctor && (
                <View style={styles.doctorDetailsContainer}>
                  <View style={styles.doctorProfileHeader}>
                    <Avatar.Image source={{ uri: selectedDoctor.image }} size={80} />
                    <View style={styles.doctorProfileInfo}>
                      <Title>{selectedDoctor.name}</Title>
                      <Text style={styles.doctorProfileSpecialization}>
                        {selectedDoctor.specialization}
                      </Text>
                      <Text style={styles.doctorProfileExperience}>
                        {selectedDoctor.experience} years of experience
                      </Text>
                    </View>
                  </View>

                  <Divider style={styles.detailsDivider} />

                  <Text style={styles.sectionTitle}>Contact Information</Text>
                  <List.Item
                    title="Email"
                    description={selectedDoctor.email}
                    left={props => <List.Icon {...props} icon="email" />}
                  />
                  <List.Item
                    title="Phone"
                    description={selectedDoctor.phone}
                    left={props => <List.Icon {...props} icon="phone" />}
                  />

                  <Text style={styles.sectionTitle}>Professional Information</Text>
                  <List.Item
                    title="Qualification"
                    description={selectedDoctor.qualification}
                    left={props => <List.Icon {...props} icon="school" />}
                  />
                  <List.Item
                    title="Registration Number"
                    description={selectedDoctor.registrationNumber}
                    left={props => <List.Icon {...props} icon="card-account-details" />}
                  />
                  <List.Item
                    title="Consultation Fee"
                    description={`$${selectedDoctor.consultationFee}`}
                    left={props => <List.Icon {...props} icon="cash" />}
                  />

                  <Text style={styles.sectionTitle}>About</Text>
                  <Paragraph style={styles.aboutText}>{selectedDoctor.about}</Paragraph>

                  <Text style={styles.sectionTitle}>Languages</Text>
                  <View style={styles.languagesContainer}>
                    {selectedDoctor.languages.map((language, index) => (
                      <Chip key={index} style={styles.languageChip}>
                        {language}
                      </Chip>
                    ))}
                  </View>

                  <Text style={styles.sectionTitle}>Documents</Text>
                  {selectedDoctor.documents.map((document) => (
                    <List.Item
                      key={document.id}
                      title={document.name}
                      description="Click to view"
                      left={props => <List.Icon {...props} icon="file-document" />}
                      right={props => <List.Icon {...props} icon="open-in-new" />}
                      onPress={() => console.log('View document:', document.url)}
                      style={styles.documentItem}
                    />
                  ))}
                </View>
              )}
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => setDetailsDialogVisible(false)}>Close</Button>
            <Button
              mode="contained"
              onPress={() => {
                setDetailsDialogVisible(false);
                handleApproveDoctor(selectedDoctor.id);
              }}
              style={styles.dialogApproveButton}
            >
              Approve
            </Button>
            <Button
              mode="outlined"
              onPress={() => {
                setDetailsDialogVisible(false);
                handleRejectDoctor(selectedDoctor.id);
              }}
              style={styles.dialogRejectButton}
            >
              Reject
            </Button>
          </Dialog.Actions>
        </Dialog>

        {/* Confirmation Dialog */}
        <Dialog
          visible={confirmDialogVisible}
          onDismiss={() => setConfirmDialogVisible(false)}
        >
          <Dialog.Title>
            {confirmAction === 'approve' ? 'Approve Doctor' : 'Reject Doctor'}
          </Dialog.Title>
          <Dialog.Content>
            <Paragraph>
              {confirmAction === 'approve'
                ? 'Are you sure you want to approve this doctor? They will be able to start accepting appointments.'
                : 'Are you sure you want to reject this doctor? You can provide feedback for reapplication.'}
            </Paragraph>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setConfirmDialogVisible(false)}>Cancel</Button>
            <Button
              mode={confirmAction === 'approve' ? 'contained' : 'outlined'}
              onPress={confirmActionHandler}
              style={confirmAction === 'approve' ? styles.approveButton : styles.rejectButton}
            >
              {confirmAction === 'approve' ? 'Approve' : 'Reject'}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    color: '#666',
  },
  searchBar: {
    margin: 16,
    elevation: 2,
  },
  segmentedButtons: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  scrollView: {
    flex: 1,
  },
  doctorCard: {
    margin: 16,
    marginTop: 0,
    marginBottom: 16,
    borderRadius: 8,
  },
  doctorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  doctorInfo: {
    marginLeft: 16,
    flex: 1,
  },
  doctorName: {
    fontSize: 18,
  },
  doctorSpecialization: {
    color: '#666',
    marginTop: 2,
  },
  doctorContact: {
    color: '#999',
    fontSize: 12,
    marginTop: 2,
  },
  divider: {
    marginBottom: 16,
  },
  doctorDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  doctorDetailItem: {
    flex: 1,
  },
  detailLabel: {
    color: '#666',
    fontSize: 12,
  },
  detailValue: {
    fontWeight: 'bold',
  },
  documentsLabel: {
    color: '#666',
    fontSize: 12,
    marginBottom: 8,
  },
  documentsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  documentChip: {
    margin: 4,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  viewButton: {
    flex: 1,
    marginRight: 8,
  },
  approveButton: {
    flex: 1,
    marginRight: 8,
    backgroundColor: '#4CAF50',
  },
  rejectButton: {
    flex: 1,
    borderColor: '#F44336',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    color: '#999',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 16,
  },
  clearSearchButton: {
    marginTop: 8,
  },
  detailsDialog: {
    maxHeight: Dimensions.get('window').height * 0.8,
  },
  dialogScrollArea: {
    paddingHorizontal: 0,
  },
  doctorDetailsContainer: {
    padding: 16,
  },
  doctorProfileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  doctorProfileInfo: {
    marginLeft: 16,
    flex: 1,
  },
  doctorProfileSpecialization: {
    color: '#666',
  },
  doctorProfileExperience: {
    color: '#666',
    fontSize: 12,
    marginTop: 2,
  },
  detailsDivider: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  aboutText: {
    color: '#333',
    lineHeight: 20,
  },
  languagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  languageChip: {
    margin: 4,
  },
  documentItem: {
    paddingVertical: 4,
  },
  dialogApproveButton: {
    backgroundColor: '#4CAF50',
  },
  dialogRejectButton: {
    borderColor: '#F44336',
  },
});

export default DoctorApprovalsScreen;