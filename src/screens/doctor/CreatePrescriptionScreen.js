import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Text,
  Title,
  Subheading,
  Card,
  Button,
  TextInput,
  Divider,
  ActivityIndicator,
  Portal,
  Dialog,
  IconButton,
  Chip,
  List,
  Checkbox,
  useTheme,
  Avatar,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

// Mock data for appointment details
const mockAppointment = {
  id: '1',
  patientName: 'David Wilson',
  patientAge: 45,
  patientGender: 'Male',
  patientImage: 'https://randomuser.me/api/portraits/men/32.jpg',
  date: '2023-11-15',
  time: '10:00 AM',
  type: 'video',
  status: 'completed',
  symptoms: 'Chest pain, shortness of breath',
  fee: 50,
  isPaid: true,
  patientId: 'p123',
  medicalHistory: [
    { condition: 'Hypertension', since: '2018' },
    { condition: 'Type 2 Diabetes', since: '2020' },
  ],
  allergies: ['Penicillin', 'Sulfa drugs'],
  currentMedications: ['Metformin 500mg', 'Lisinopril 10mg'],
};

// Mock data for common medicines
const commonMedicines = [
  { id: '1', name: 'Amoxicillin', type: 'Antibiotic' },
  { id: '2', name: 'Lisinopril', type: 'ACE Inhibitor' },
  { id: '3', name: 'Metformin', type: 'Antidiabetic' },
  { id: '4', name: 'Atorvastatin', type: 'Statin' },
  { id: '5', name: 'Albuterol', type: 'Bronchodilator' },
  { id: '6', name: 'Omeprazole', type: 'Proton Pump Inhibitor' },
  { id: '7', name: 'Levothyroxine', type: 'Thyroid Hormone' },
  { id: '8', name: 'Ibuprofen', type: 'NSAID' },
  { id: '9', name: 'Acetaminophen', type: 'Analgesic' },
  { id: '10', name: 'Aspirin', type: 'Antiplatelet' },
];

const dosageFrequencies = [
  'Once daily',
  'Twice daily',
  'Three times daily',
  'Four times daily',
  'Every 4 hours',
  'Every 6 hours',
  'Every 8 hours',
  'Every 12 hours',
  'As needed',
  'Before meals',
  'After meals',
  'At bedtime',
];

const dosageDurations = [
  '3 days',
  '5 days',
  '7 days',
  '10 days',
  '14 days',
  '1 month',
  '2 months',
  '3 months',
  '6 months',
  'Ongoing',
];

const CreatePrescriptionScreen = ({ route, navigation }) => {
  const { appointmentId } = route.params || {};
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [appointment, setAppointment] = useState(null);
  const [prescription, setPrescription] = useState({
    medicines: [],
    diagnosis: '',
    notes: '',
    advice: '',
    followUp: '',
    tests: [],
  });
  const [medicineDialogVisible, setMedicineDialogVisible] = useState(false);
  const [testDialogVisible, setTestDialogVisible] = useState(false);
  const [newMedicine, setNewMedicine] = useState({
    name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: '',
  });
  const [newTest, setNewTest] = useState('');
  const [editingMedicineIndex, setEditingMedicineIndex] = useState(null);
  const [medicineSearchQuery, setMedicineSearchQuery] = useState('');
  const [frequencyDropdownVisible, setFrequencyDropdownVisible] = useState(false);
  const [durationDropdownVisible, setDurationDropdownVisible] = useState(false);
  
  const theme = useTheme();
  const { user } = useAuth();

  useEffect(() => {
    // In a real app, we would fetch data from an API
    // For now, we'll use mock data
    setTimeout(() => {
      setAppointment(mockAppointment);
      setLoading(false);
    }, 1000);
  }, [appointmentId]);

  const handleAddMedicine = () => {
    if (!newMedicine.name) {
      Alert.alert('Error', 'Medicine name is required');
      return;
    }
    
    if (editingMedicineIndex !== null) {
      // Update existing medicine
      const updatedMedicines = [...prescription.medicines];
      updatedMedicines[editingMedicineIndex] = { ...newMedicine };
      
      setPrescription(prev => ({
        ...prev,
        medicines: updatedMedicines,
      }));
    } else {
      // Add new medicine
      setPrescription(prev => ({
        ...prev,
        medicines: [...prev.medicines, { ...newMedicine }],
      }));
    }
    
    setNewMedicine({
      name: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: '',
    });
    setEditingMedicineIndex(null);
    setMedicineDialogVisible(false);
  };

  const handleEditMedicine = (index) => {
    setNewMedicine({ ...prescription.medicines[index] });
    setEditingMedicineIndex(index);
    setMedicineDialogVisible(true);
  };

  const handleDeleteMedicine = (index) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this medicine?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedMedicines = prescription.medicines.filter((_, i) => i !== index);
            setPrescription(prev => ({ ...prev, medicines: updatedMedicines }));
          },
        },
      ]
    );
  };

  const handleAddTest = () => {
    if (!newTest) {
      Alert.alert('Error', 'Test name is required');
      return;
    }
    
    if (prescription.tests.includes(newTest)) {
      Alert.alert('Error', 'This test is already added');
      return;
    }
    
    setPrescription(prev => ({
      ...prev,
      tests: [...prev.tests, newTest],
    }));
    
    setNewTest('');
    setTestDialogVisible(false);
  };

  const handleDeleteTest = (index) => {
    const updatedTests = prescription.tests.filter((_, i) => i !== index);
    setPrescription(prev => ({ ...prev, tests: updatedTests }));
  };

  const handleSelectCommonMedicine = (medicine) => {
    setNewMedicine(prev => ({ ...prev, name: medicine.name }));
    setMedicineSearchQuery('');
  };

  const handleSelectFrequency = (frequency) => {
    setNewMedicine(prev => ({ ...prev, frequency }));
    setFrequencyDropdownVisible(false);
  };

  const handleSelectDuration = (duration) => {
    setNewMedicine(prev => ({ ...prev, duration }));
    setDurationDropdownVisible(false);
  };

  const handleSavePrescription = async () => {
    if (prescription.medicines.length === 0) {
      Alert.alert('Error', 'Please add at least one medicine');
      return;
    }
    
    if (!prescription.diagnosis) {
      Alert.alert('Error', 'Diagnosis is required');
      return;
    }
    
    setSaving(true);
    
    try {
      // In a real app, we would call an API to save the prescription
      // For now, we'll simulate an API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      Alert.alert(
        'Success',
        'Prescription created successfully',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to create prescription. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const filteredMedicines = medicineSearchQuery
    ? commonMedicines.filter(medicine =>
        medicine.name.toLowerCase().includes(medicineSearchQuery.toLowerCase()) ||
        medicine.type.toLowerCase().includes(medicineSearchQuery.toLowerCase())
      )
    : [];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading appointment details...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView style={styles.container}>
        {/* Patient Information */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.patientHeader}>
              <Avatar.Image source={{ uri: appointment.patientImage }} size={60} />
              <View style={styles.patientInfo}>
                <Title>{appointment.patientName}</Title>
                <Text style={styles.patientDetails}>
                  {appointment.patientAge} years, {appointment.patientGender}
                </Text>
                <Text style={styles.appointmentDate}>
                  Appointment: {new Date(appointment.date).toLocaleDateString()} at {appointment.time}
                </Text>
              </View>
            </View>
            
            <Divider style={styles.divider} />
            
            <Subheading style={styles.sectionTitle}>Medical History</Subheading>
            {appointment.medicalHistory.length > 0 ? (
              appointment.medicalHistory.map((item, index) => (
                <Text key={index} style={styles.medicalHistoryItem}>
                  • {item.condition} (since {item.since})
                </Text>
              ))
            ) : (
              <Text style={styles.emptyText}>No medical history recorded</Text>
            )}
            
            <Subheading style={styles.sectionTitle}>Allergies</Subheading>
            {appointment.allergies.length > 0 ? (
              <View style={styles.chipContainer}>
                {appointment.allergies.map((allergy, index) => (
                  <Chip key={index} style={styles.allergyChip} icon="alert-circle">
                    {allergy}
                  </Chip>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>No allergies recorded</Text>
            )}
            
            <Subheading style={styles.sectionTitle}>Current Medications</Subheading>
            {appointment.currentMedications.length > 0 ? (
              appointment.currentMedications.map((medication, index) => (
                <Text key={index} style={styles.medicationItem}>
                  • {medication}
                </Text>
              ))
            ) : (
              <Text style={styles.emptyText}>No current medications</Text>
            )}
            
            <Subheading style={styles.sectionTitle}>Symptoms</Subheading>
            <Text style={styles.symptomsText}>{appointment.symptoms}</Text>
          </Card.Content>
        </Card>
        
        {/* Prescription Form */}
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.cardTitle}>Prescription</Title>
            
            <Subheading style={styles.sectionTitle}>Diagnosis</Subheading>
            <TextInput
              mode="outlined"
              label="Diagnosis"
              value={prescription.diagnosis}
              onChangeText={(text) => setPrescription(prev => ({ ...prev, diagnosis: text }))}
              style={styles.input}
              multiline
            />
            
            <Subheading style={styles.sectionTitle}>
              Medicines
              <IconButton
                icon="plus"
                size={20}
                onPress={() => {
                  setNewMedicine({
                    name: '',
                    dosage: '',
                    frequency: '',
                    duration: '',
                    instructions: '',
                  });
                  setEditingMedicineIndex(null);
                  setMedicineDialogVisible(true);
                }}
                style={styles.addButton}
              />
            </Subheading>
            
            {prescription.medicines.length > 0 ? (
              prescription.medicines.map((medicine, index) => (
                <Card key={index} style={styles.medicineCard}>
                  <Card.Content>
                    <View style={styles.medicineHeader}>
                      <Title style={styles.medicineName}>{medicine.name}</Title>
                      <View style={styles.medicineActions}>
                        <IconButton
                          icon="pencil"
                          size={20}
                          onPress={() => handleEditMedicine(index)}
                        />
                        <IconButton
                          icon="delete"
                          size={20}
                          onPress={() => handleDeleteMedicine(index)}
                        />
                      </View>
                    </View>
                    
                    <View style={styles.medicineDetails}>
                      {medicine.dosage && (
                        <Text style={styles.medicineInfo}>
                          <Text style={styles.medicineLabel}>Dosage:</Text> {medicine.dosage}
                        </Text>
                      )}
                      
                      {medicine.frequency && (
                        <Text style={styles.medicineInfo}>
                          <Text style={styles.medicineLabel}>Frequency:</Text> {medicine.frequency}
                        </Text>
                      )}
                      
                      {medicine.duration && (
                        <Text style={styles.medicineInfo}>
                          <Text style={styles.medicineLabel}>Duration:</Text> {medicine.duration}
                        </Text>
                      )}
                      
                      {medicine.instructions && (
                        <Text style={styles.medicineInfo}>
                          <Text style={styles.medicineLabel}>Instructions:</Text> {medicine.instructions}
                        </Text>
                      )}
                    </View>
                  </Card.Content>
                </Card>
              ))
            ) : (
              <Text style={styles.emptyText}>No medicines added yet</Text>
            )}
            
            <Subheading style={styles.sectionTitle}>
              Recommended Tests
              <IconButton
                icon="plus"
                size={20}
                onPress={() => {
                  setNewTest('');
                  setTestDialogVisible(true);
                }}
                style={styles.addButton}
              />
            </Subheading>
            
            {prescription.tests.length > 0 ? (
              <View style={styles.chipContainer}>
                {prescription.tests.map((test, index) => (
                  <Chip
                    key={index}
                    style={styles.testChip}
                    icon="flask"
                    onClose={() => handleDeleteTest(index)}
                  >
                    {test}
                  </Chip>
                ))}
              </View>
            ) : (
              <Text style={styles.emptyText}>No tests recommended</Text>
            )}
            
            <Subheading style={styles.sectionTitle}>Additional Notes</Subheading>
            <TextInput
              mode="outlined"
              label="Notes"
              value={prescription.notes}
              onChangeText={(text) => setPrescription(prev => ({ ...prev, notes: text }))}
              style={styles.input}
              multiline
              numberOfLines={3}
            />
            
            <Subheading style={styles.sectionTitle}>Advice</Subheading>
            <TextInput
              mode="outlined"
              label="Advice"
              value={prescription.advice}
              onChangeText={(text) => setPrescription(prev => ({ ...prev, advice: text }))}
              style={styles.input}
              multiline
              numberOfLines={3}
            />
            
            <Subheading style={styles.sectionTitle}>Follow-up</Subheading>
            <TextInput
              mode="outlined"
              label="Follow-up (e.g., 2 weeks, 1 month)"
              value={prescription.followUp}
              onChangeText={(text) => setPrescription(prev => ({ ...prev, followUp: text }))}
              style={styles.input}
            />
          </Card.Content>
        </Card>
        
        <View style={styles.buttonContainer}>
          <Button
            mode="outlined"
            onPress={() => navigation.goBack()}
            style={styles.cancelButton}
            disabled={saving}
          >
            Cancel
          </Button>
          
          <Button
            mode="contained"
            onPress={handleSavePrescription}
            style={styles.saveButton}
            loading={saving}
            disabled={saving}
          >
            Save Prescription
          </Button>
        </View>
      </ScrollView>
      
      <Portal>
        {/* Medicine Dialog */}
        <Dialog visible={medicineDialogVisible} onDismiss={() => setMedicineDialogVisible(false)}>
          <Dialog.Title>{editingMedicineIndex !== null ? 'Edit Medicine' : 'Add Medicine'}</Dialog.Title>
          <Dialog.Content>
            <TextInput
              mode="outlined"
              label="Medicine Name"
              value={newMedicine.name}
              onChangeText={(text) => setNewMedicine(prev => ({ ...prev, name: text }))}
              style={styles.dialogInput}
              right={<TextInput.Icon icon="magnify" onPress={() => {}} />}
              onChangeText={(text) => {
                setNewMedicine(prev => ({ ...prev, name: text }));
                setMedicineSearchQuery(text);
              }}
            />
            
            {medicineSearchQuery.length > 0 && filteredMedicines.length > 0 && (
              <Card style={styles.suggestionsCard}>
                <Card.Content>
                  {filteredMedicines.map((medicine) => (
                    <TouchableOpacity
                      key={medicine.id}
                      style={styles.suggestionItem}
                      onPress={() => handleSelectCommonMedicine(medicine)}
                    >
                      <Text>{medicine.name}</Text>
                      <Text style={styles.medicineType}>{medicine.type}</Text>
                    </TouchableOpacity>
                  ))}
                </Card.Content>
              </Card>
            )}
            
            <TextInput
              mode="outlined"
              label="Dosage (e.g., 500mg, 5ml)"
              value={newMedicine.dosage}
              onChangeText={(text) => setNewMedicine(prev => ({ ...prev, dosage: text }))}
              style={styles.dialogInput}
            />
            
            <TextInput
              mode="outlined"
              label="Frequency"
              value={newMedicine.frequency}
              onChangeText={(text) => setNewMedicine(prev => ({ ...prev, frequency: text }))}
              style={styles.dialogInput}
              right={<TextInput.Icon icon="menu-down" onPress={() => setFrequencyDropdownVisible(true)} />}
            />
            
            {frequencyDropdownVisible && (
              <Card style={styles.dropdownCard}>
                <Card.Content>
                  <ScrollView style={{ maxHeight: 150 }}>
                    {dosageFrequencies.map((frequency, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.dropdownItem}
                        onPress={() => handleSelectFrequency(frequency)}
                      >
                        <Text>{frequency}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </Card.Content>
              </Card>
            )}
            
            <TextInput
              mode="outlined"
              label="Duration"
              value={newMedicine.duration}
              onChangeText={(text) => setNewMedicine(prev => ({ ...prev, duration: text }))}
              style={styles.dialogInput}
              right={<TextInput.Icon icon="menu-down" onPress={() => setDurationDropdownVisible(true)} />}
            />
            
            {durationDropdownVisible && (
              <Card style={styles.dropdownCard}>
                <Card.Content>
                  <ScrollView style={{ maxHeight: 150 }}>
                    {dosageDurations.map((duration, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.dropdownItem}
                        onPress={() => handleSelectDuration(duration)}
                      >
                        <Text>{duration}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </Card.Content>
              </Card>
            )}
            
            <TextInput
              mode="outlined"
              label="Special Instructions"
              value={newMedicine.instructions}
              onChangeText={(text) => setNewMedicine(prev => ({ ...prev, instructions: text }))}
              style={styles.dialogInput}
              multiline
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setMedicineDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleAddMedicine}>{editingMedicineIndex !== null ? 'Update' : 'Add'}</Button>
          </Dialog.Actions>
        </Dialog>
        
        {/* Test Dialog */}
        <Dialog visible={testDialogVisible} onDismiss={() => setTestDialogVisible(false)}>
          <Dialog.Title>Add Test</Dialog.Title>
          <Dialog.Content>
            <TextInput
              mode="outlined"
              label="Test Name"
              value={newTest}
              onChangeText={setNewTest}
              style={styles.dialogInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setTestDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleAddTest}>Add</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </KeyboardAvoidingView>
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
  card: {
    margin: 16,
    borderRadius: 8,
  },
  cardTitle: {
    marginBottom: 16,
  },
  patientHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  patientInfo: {
    marginLeft: 16,
    flex: 1,
  },
  patientDetails: {
    color: '#666',
    marginBottom: 4,
  },
  appointmentDate: {
    color: '#666',
  },
  divider: {
    marginVertical: 16,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 8,
    fontWeight: 'bold',
  },
  medicalHistoryItem: {
    marginBottom: 8,
    color: '#333',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  allergyChip: {
    margin: 4,
    backgroundColor: '#FFEBEE',
  },
  testChip: {
    margin: 4,
    backgroundColor: '#E8F5E9',
  },
  medicationItem: {
    marginBottom: 8,
    color: '#333',
  },
  symptomsText: {
    color: '#333',
    marginBottom: 8,
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  addButton: {
    marginLeft: 8,
  },
  medicineCard: {
    marginBottom: 12,
    backgroundColor: '#F5F5F5',
  },
  medicineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  medicineName: {
    fontSize: 16,
    flex: 1,
  },
  medicineActions: {
    flexDirection: 'row',
  },
  medicineDetails: {
    marginTop: 8,
  },
  medicineInfo: {
    marginBottom: 4,
    color: '#333',
  },
  medicineLabel: {
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#999',
    fontStyle: 'italic',
    marginBottom: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 16,
  },
  cancelButton: {
    flex: 1,
    marginRight: 8,
  },
  saveButton: {
    flex: 1,
    marginLeft: 8,
  },
  dialogInput: {
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  suggestionsCard: {
    marginBottom: 12,
  },
  suggestionItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  medicineType: {
    color: '#666',
    fontSize: 12,
  },
  dropdownCard: {
    marginBottom: 12,
    position: 'relative',
    zIndex: 1,
  },
  dropdownItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
});

export default CreatePrescriptionScreen;