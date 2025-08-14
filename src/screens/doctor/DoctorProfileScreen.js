import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import {
  Text,
  Title,
  Subheading,
  TextInput,
  Button,
  Avatar,
  Divider,
  Chip,
  Switch,
  HelperText,
  ActivityIndicator,
  Portal,
  Dialog,
  IconButton,
  List,
  Card,
  useTheme,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../contexts/AuthContext';

// Mock data for doctor profile
const mockDoctorProfile = {
  id: '1',
  name: 'Dr. John Smith',
  email: 'john.smith@example.com',
  phone: '+1 (555) 123-4567',
  profileImage: 'https://randomuser.me/api/portraits/men/1.jpg',
  specialization: 'Cardiologist',
  qualifications: [
    { id: '1', degree: 'MBBS', institution: 'Harvard Medical School', year: '2010' },
    { id: '2', degree: 'MD (Cardiology)', institution: 'Johns Hopkins University', year: '2014' },
    { id: '3', degree: 'Fellowship', institution: 'Mayo Clinic', year: '2016' },
  ],
  experience: [
    { id: '1', position: 'Cardiologist', hospital: 'City Hospital', from: '2016', to: '2020' },
    { id: '2', position: 'Senior Cardiologist', hospital: 'Medical Center', from: '2020', to: 'Present' },
  ],
  about: 'Dr. John Smith is a board-certified cardiologist with over 10 years of experience in diagnosing and treating heart conditions. He specializes in preventive cardiology, heart failure management, and interventional procedures.',
  services: [
    'Cardiac Consultation',
    'ECG Analysis',
    'Echocardiography',
    'Stress Test Evaluation',
    'Heart Disease Management',
    'Preventive Cardiology',
  ],
  languages: ['English', 'Spanish'],
  consultationFee: 50,
  availability: {
    monday: { available: true, slots: ['09:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'] },
    tuesday: { available: true, slots: ['09:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'] },
    wednesday: { available: true, slots: ['09:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'] },
    thursday: { available: true, slots: ['09:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'] },
    friday: { available: true, slots: ['09:00 AM - 12:00 PM', '02:00 PM - 05:00 PM'] },
    saturday: { available: true, slots: ['09:00 AM - 12:00 PM'] },
    sunday: { available: false, slots: [] },
  },
  address: '123 Medical Plaza, Suite 456, New York, NY 10001',
  registrationNumber: 'MED12345',
  ratings: 4.8,
  reviewCount: 87,
};

const DoctorProfileScreen = ({ navigation }) => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editedProfile, setEditedProfile] = useState(null);
  const [errors, setErrors] = useState({});
  const [qualificationDialogVisible, setQualificationDialogVisible] = useState(false);
  const [experienceDialogVisible, setExperienceDialogVisible] = useState(false);
  const [serviceDialogVisible, setServiceDialogVisible] = useState(false);
  const [languageDialogVisible, setLanguageDialogVisible] = useState(false);
  const [newQualification, setNewQualification] = useState({ degree: '', institution: '', year: '' });
  const [newExperience, setNewExperience] = useState({ position: '', hospital: '', from: '', to: '' });
  const [newService, setNewService] = useState('');
  const [newLanguage, setNewLanguage] = useState('');
  const [editingItemId, setEditingItemId] = useState(null);
  
  const theme = useTheme();
  const { user, updateUserProfile } = useAuth();

  useEffect(() => {
    // In a real app, we would fetch data from an API
    // For now, we'll use mock data
    setTimeout(() => {
      setProfile(mockDoctorProfile);
      setEditedProfile(mockDoctorProfile);
      setLoading(false);
    }, 1000);
  }, []);

  const validateForm = () => {
    const newErrors = {};
    
    if (!editedProfile.name) newErrors.name = 'Name is required';
    if (!editedProfile.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(editedProfile.email)) newErrors.email = 'Email is invalid';
    if (!editedProfile.phone) newErrors.phone = 'Phone number is required';
    if (!editedProfile.specialization) newErrors.specialization = 'Specialization is required';
    if (!editedProfile.about) newErrors.about = 'About section is required';
    if (!editedProfile.consultationFee) newErrors.consultationFee = 'Consultation fee is required';
    if (!editedProfile.address) newErrors.address = 'Address is required';
    if (!editedProfile.registrationNumber) newErrors.registrationNumber = 'Registration number is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSaveProfile = async () => {
    if (!validateForm()) return;
    
    setSaving(true);
    
    try {
      // In a real app, we would call an API to update the profile
      // For now, we'll simulate an API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setProfile(editedProfile);
      setEditMode(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handlePickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Permission Required', 'You need to grant permission to access your photos');
      return;
    }
    
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    
    if (!result.canceled) {
      setEditedProfile(prev => ({ ...prev, profileImage: result.assets[0].uri }));
    }
  };

  const handleAddQualification = () => {
    if (!newQualification.degree || !newQualification.institution || !newQualification.year) {
      Alert.alert('Error', 'Please fill all qualification fields');
      return;
    }
    
    if (editingItemId) {
      // Update existing qualification
      const updatedQualifications = editedProfile.qualifications.map(qual => 
        qual.id === editingItemId ? { ...qual, ...newQualification } : qual
      );
      
      setEditedProfile(prev => ({ ...prev, qualifications: updatedQualifications }));
      setEditingItemId(null);
    } else {
      // Add new qualification
      const newQual = {
        id: Date.now().toString(),
        ...newQualification,
      };
      
      setEditedProfile(prev => ({
        ...prev,
        qualifications: [...prev.qualifications, newQual],
      }));
    }
    
    setNewQualification({ degree: '', institution: '', year: '' });
    setQualificationDialogVisible(false);
  };

  const handleEditQualification = (qualification) => {
    setNewQualification(qualification);
    setEditingItemId(qualification.id);
    setQualificationDialogVisible(true);
  };

  const handleDeleteQualification = (id) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this qualification?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedQualifications = editedProfile.qualifications.filter(qual => qual.id !== id);
            setEditedProfile(prev => ({ ...prev, qualifications: updatedQualifications }));
          },
        },
      ]
    );
  };

  const handleAddExperience = () => {
    if (!newExperience.position || !newExperience.hospital || !newExperience.from) {
      Alert.alert('Error', 'Please fill all required experience fields');
      return;
    }
    
    if (editingItemId) {
      // Update existing experience
      const updatedExperiences = editedProfile.experience.map(exp => 
        exp.id === editingItemId ? { ...exp, ...newExperience } : exp
      );
      
      setEditedProfile(prev => ({ ...prev, experience: updatedExperiences }));
      setEditingItemId(null);
    } else {
      // Add new experience
      const newExp = {
        id: Date.now().toString(),
        ...newExperience,
      };
      
      setEditedProfile(prev => ({
        ...prev,
        experience: [...prev.experience, newExp],
      }));
    }
    
    setNewExperience({ position: '', hospital: '', from: '', to: '' });
    setExperienceDialogVisible(false);
  };

  const handleEditExperience = (experience) => {
    setNewExperience(experience);
    setEditingItemId(experience.id);
    setExperienceDialogVisible(true);
  };

  const handleDeleteExperience = (id) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this experience?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedExperiences = editedProfile.experience.filter(exp => exp.id !== id);
            setEditedProfile(prev => ({ ...prev, experience: updatedExperiences }));
          },
        },
      ]
    );
  };

  const handleAddService = () => {
    if (!newService) {
      Alert.alert('Error', 'Please enter a service');
      return;
    }
    
    if (editedProfile.services.includes(newService)) {
      Alert.alert('Error', 'This service already exists');
      return;
    }
    
    setEditedProfile(prev => ({
      ...prev,
      services: [...prev.services, newService],
    }));
    
    setNewService('');
    setServiceDialogVisible(false);
  };

  const handleDeleteService = (service) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this service?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedServices = editedProfile.services.filter(s => s !== service);
            setEditedProfile(prev => ({ ...prev, services: updatedServices }));
          },
        },
      ]
    );
  };

  const handleAddLanguage = () => {
    if (!newLanguage) {
      Alert.alert('Error', 'Please enter a language');
      return;
    }
    
    if (editedProfile.languages.includes(newLanguage)) {
      Alert.alert('Error', 'This language already exists');
      return;
    }
    
    setEditedProfile(prev => ({
      ...prev,
      languages: [...prev.languages, newLanguage],
    }));
    
    setNewLanguage('');
    setLanguageDialogVisible(false);
  };

  const handleDeleteLanguage = (language) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this language?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updatedLanguages = editedProfile.languages.filter(l => l !== language);
            setEditedProfile(prev => ({ ...prev, languages: updatedLanguages }));
          },
        },
      ]
    );
  };

  const handleToggleAvailability = (day) => {
    setEditedProfile(prev => ({
      ...prev,
      availability: {
        ...prev.availability,
        [day]: {
          ...prev.availability[day],
          available: !prev.availability[day].available,
        },
      },
    }));
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.profileImageContainer}>
          {editMode ? (
            <TouchableOpacity onPress={handlePickImage}>
              <Avatar.Image
                source={{ uri: editedProfile.profileImage }}
                size={120}
              />
              <View style={styles.editImageButton}>
                <Ionicons name="camera" size={20} color="#FFFFFF" />
              </View>
            </TouchableOpacity>
          ) : (
            <Avatar.Image
              source={{ uri: profile.profileImage }}
              size={120}
            />
          )}
        </View>
        
        <View style={styles.profileInfo}>
          {editMode ? (
            <TextInput
              label="Full Name"
              value={editedProfile.name}
              onChangeText={(text) => setEditedProfile(prev => ({ ...prev, name: text }))}
              style={styles.input}
              error={!!errors.name}
            />
          ) : (
            <Title style={styles.doctorName}>{profile.name}</Title>
          )}
          
          {editMode ? (
            <TextInput
              label="Specialization"
              value={editedProfile.specialization}
              onChangeText={(text) => setEditedProfile(prev => ({ ...prev, specialization: text }))}
              style={styles.input}
              error={!!errors.specialization}
            />
          ) : (
            <Text style={styles.doctorSpecialization}>{profile.specialization}</Text>
          )}
          
          {!editMode && (
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={16} color="#FFC107" />
              <Text style={styles.ratingText}>{profile.ratings} ({profile.reviewCount} reviews)</Text>
            </View>
          )}
        </View>
        
        {!editMode && (
          <Button
            mode="contained"
            onPress={() => setEditMode(true)}
            style={styles.editButton}
            icon="pencil"
          >
            Edit Profile
          </Button>
        )}
      </View>
      
      <Divider style={styles.divider} />
      
      {/* Contact Information */}
      <Card style={styles.sectionCard}>
        <Card.Title title="Contact Information" />
        <Card.Content>
          {editMode ? (
            <>
              <TextInput
                label="Email"
                value={editedProfile.email}
                onChangeText={(text) => setEditedProfile(prev => ({ ...prev, email: text }))}
                style={styles.input}
                keyboardType="email-address"
                error={!!errors.email}
              />
              {errors.email && <HelperText type="error">{errors.email}</HelperText>}
              
              <TextInput
                label="Phone"
                value={editedProfile.phone}
                onChangeText={(text) => setEditedProfile(prev => ({ ...prev, phone: text }))}
                style={styles.input}
                keyboardType="phone-pad"
                error={!!errors.phone}
              />
              {errors.phone && <HelperText type="error">{errors.phone}</HelperText>}
              
              <TextInput
                label="Address"
                value={editedProfile.address}
                onChangeText={(text) => setEditedProfile(prev => ({ ...prev, address: text }))}
                style={styles.input}
                multiline
                numberOfLines={3}
                error={!!errors.address}
              />
              {errors.address && <HelperText type="error">{errors.address}</HelperText>}
            </>
          ) : (
            <>
              <View style={styles.contactItem}>
                <Ionicons name="mail-outline" size={20} color={theme.colors.primary} />
                <Text style={styles.contactText}>{profile.email}</Text>
              </View>
              
              <View style={styles.contactItem}>
                <Ionicons name="call-outline" size={20} color={theme.colors.primary} />
                <Text style={styles.contactText}>{profile.phone}</Text>
              </View>
              
              <View style={styles.contactItem}>
                <Ionicons name="location-outline" size={20} color={theme.colors.primary} />
                <Text style={styles.contactText}>{profile.address}</Text>
              </View>
            </>
          )}
        </Card.Content>
      </Card>
      
      {/* About */}
      <Card style={styles.sectionCard}>
        <Card.Title title="About" />
        <Card.Content>
          {editMode ? (
            <>
              <TextInput
                label="About"
                value={editedProfile.about}
                onChangeText={(text) => setEditedProfile(prev => ({ ...prev, about: text }))}
                style={styles.input}
                multiline
                numberOfLines={5}
                error={!!errors.about}
              />
              {errors.about && <HelperText type="error">{errors.about}</HelperText>}
            </>
          ) : (
            <Text style={styles.aboutText}>{profile.about}</Text>
          )}
        </Card.Content>
      </Card>
      
      {/* Qualifications */}
      <Card style={styles.sectionCard}>
        <Card.Title 
          title="Qualifications" 
          right={editMode ? (props) => (
            <IconButton 
              {...props} 
              icon="plus" 
              onPress={() => {
                setNewQualification({ degree: '', institution: '', year: '' });
                setEditingItemId(null);
                setQualificationDialogVisible(true);
              }} 
            />
          ) : null}
        />
        <Card.Content>
          {editedProfile.qualifications.length > 0 ? (
            editedProfile.qualifications.map((qualification) => (
              <View key={qualification.id} style={styles.listItem}>
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{qualification.degree}</Text>
                  <Text style={styles.listItemSubtitle}>{qualification.institution}, {qualification.year}</Text>
                </View>
                
                {editMode && (
                  <View style={styles.listItemActions}>
                    <IconButton 
                      icon="pencil" 
                      size={20} 
                      onPress={() => handleEditQualification(qualification)} 
                    />
                    <IconButton 
                      icon="delete" 
                      size={20} 
                      onPress={() => handleDeleteQualification(qualification.id)} 
                    />
                  </View>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No qualifications added yet</Text>
          )}
        </Card.Content>
      </Card>
      
      {/* Experience */}
      <Card style={styles.sectionCard}>
        <Card.Title 
          title="Experience" 
          right={editMode ? (props) => (
            <IconButton 
              {...props} 
              icon="plus" 
              onPress={() => {
                setNewExperience({ position: '', hospital: '', from: '', to: '' });
                setEditingItemId(null);
                setExperienceDialogVisible(true);
              }} 
            />
          ) : null}
        />
        <Card.Content>
          {editedProfile.experience.length > 0 ? (
            editedProfile.experience.map((exp) => (
              <View key={exp.id} style={styles.listItem}>
                <View style={styles.listItemContent}>
                  <Text style={styles.listItemTitle}>{exp.position}</Text>
                  <Text style={styles.listItemSubtitle}>{exp.hospital}</Text>
                  <Text style={styles.listItemSubtitle}>{exp.from} - {exp.to || 'Present'}</Text>
                </View>
                
                {editMode && (
                  <View style={styles.listItemActions}>
                    <IconButton 
                      icon="pencil" 
                      size={20} 
                      onPress={() => handleEditExperience(exp)} 
                    />
                    <IconButton 
                      icon="delete" 
                      size={20} 
                      onPress={() => handleDeleteExperience(exp.id)} 
                    />
                  </View>
                )}
              </View>
            ))
          ) : (
            <Text style={styles.emptyText}>No experience added yet</Text>
          )}
        </Card.Content>
      </Card>
      
      {/* Services */}
      <Card style={styles.sectionCard}>
        <Card.Title 
          title="Services" 
          right={editMode ? (props) => (
            <IconButton 
              {...props} 
              icon="plus" 
              onPress={() => {
                setNewService('');
                setServiceDialogVisible(true);
              }} 
            />
          ) : null}
        />
        <Card.Content>
          <View style={styles.chipContainer}>
            {editedProfile.services.length > 0 ? (
              editedProfile.services.map((service, index) => (
                <Chip
                  key={index}
                  style={styles.chip}
                  onClose={editMode ? () => handleDeleteService(service) : undefined}
                >
                  {service}
                </Chip>
              ))
            ) : (
              <Text style={styles.emptyText}>No services added yet</Text>
            )}
          </View>
        </Card.Content>
      </Card>
      
      {/* Languages */}
      <Card style={styles.sectionCard}>
        <Card.Title 
          title="Languages" 
          right={editMode ? (props) => (
            <IconButton 
              {...props} 
              icon="plus" 
              onPress={() => {
                setNewLanguage('');
                setLanguageDialogVisible(true);
              }} 
            />
          ) : null}
        />
        <Card.Content>
          <View style={styles.chipContainer}>
            {editedProfile.languages.length > 0 ? (
              editedProfile.languages.map((language, index) => (
                <Chip
                  key={index}
                  style={styles.chip}
                  onClose={editMode ? () => handleDeleteLanguage(language) : undefined}
                >
                  {language}
                </Chip>
              ))
            ) : (
              <Text style={styles.emptyText}>No languages added yet</Text>
            )}
          </View>
        </Card.Content>
      </Card>
      
      {/* Consultation Fee */}
      <Card style={styles.sectionCard}>
        <Card.Title title="Consultation Fee" />
        <Card.Content>
          {editMode ? (
            <>
              <TextInput
                label="Fee (USD)"
                value={editedProfile.consultationFee.toString()}
                onChangeText={(text) => setEditedProfile(prev => ({ ...prev, consultationFee: text }))}
                style={styles.input}
                keyboardType="numeric"
                error={!!errors.consultationFee}
              />
              {errors.consultationFee && <HelperText type="error">{errors.consultationFee}</HelperText>}
            </>
          ) : (
            <Text style={styles.feeText}>${profile.consultationFee} per consultation</Text>
          )}
        </Card.Content>
      </Card>
      
      {/* Registration Number */}
      <Card style={styles.sectionCard}>
        <Card.Title title="Registration Number" />
        <Card.Content>
          {editMode ? (
            <>
              <TextInput
                label="Registration Number"
                value={editedProfile.registrationNumber}
                onChangeText={(text) => setEditedProfile(prev => ({ ...prev, registrationNumber: text }))}
                style={styles.input}
                error={!!errors.registrationNumber}
              />
              {errors.registrationNumber && <HelperText type="error">{errors.registrationNumber}</HelperText>}
            </>
          ) : (
            <Text style={styles.registrationText}>{profile.registrationNumber}</Text>
          )}
        </Card.Content>
      </Card>
      
      {/* Availability */}
      <Card style={styles.sectionCard}>
        <Card.Title title="Availability" />
        <Card.Content>
          {Object.entries(editedProfile.availability).map(([day, { available, slots }]) => (
            <View key={day} style={styles.availabilityItem}>
              <View style={styles.availabilityDay}>
                <Text style={styles.dayText}>{day.charAt(0).toUpperCase() + day.slice(1)}</Text>
                {editMode && (
                  <Switch
                    value={available}
                    onValueChange={() => handleToggleAvailability(day)}
                    color={theme.colors.primary}
                  />
                )}
              </View>
              
              {available ? (
                <View style={styles.slotsContainer}>
                  {slots.map((slot, index) => (
                    <Chip key={index} style={styles.slotChip}>{slot}</Chip>
                  ))}
                </View>
              ) : (
                <Text style={styles.unavailableText}>Not Available</Text>
              )}
            </View>
          ))}
        </Card.Content>
      </Card>
      
      {/* Action Buttons */}
      {editMode && (
        <View style={styles.actionButtons}>
          <Button
            mode="outlined"
            onPress={() => {
              setEditedProfile(profile);
              setEditMode(false);
              setErrors({});
            }}
            style={styles.cancelButton}
            disabled={saving}
          >
            Cancel
          </Button>
          
          <Button
            mode="contained"
            onPress={handleSaveProfile}
            style={styles.saveButton}
            loading={saving}
            disabled={saving}
          >
            Save Changes
          </Button>
        </View>
      )}
      
      {/* Dialogs */}
      <Portal>
        {/* Qualification Dialog */}
        <Dialog visible={qualificationDialogVisible} onDismiss={() => setQualificationDialogVisible(false)}>
          <Dialog.Title>{editingItemId ? 'Edit Qualification' : 'Add Qualification'}</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Degree"
              value={newQualification.degree}
              onChangeText={(text) => setNewQualification(prev => ({ ...prev, degree: text }))}
              style={styles.dialogInput}
            />
            
            <TextInput
              label="Institution"
              value={newQualification.institution}
              onChangeText={(text) => setNewQualification(prev => ({ ...prev, institution: text }))}
              style={styles.dialogInput}
            />
            
            <TextInput
              label="Year"
              value={newQualification.year}
              onChangeText={(text) => setNewQualification(prev => ({ ...prev, year: text }))}
              style={styles.dialogInput}
              keyboardType="numeric"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setQualificationDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleAddQualification}>{editingItemId ? 'Update' : 'Add'}</Button>
          </Dialog.Actions>
        </Dialog>
        
        {/* Experience Dialog */}
        <Dialog visible={experienceDialogVisible} onDismiss={() => setExperienceDialogVisible(false)}>
          <Dialog.Title>{editingItemId ? 'Edit Experience' : 'Add Experience'}</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Position"
              value={newExperience.position}
              onChangeText={(text) => setNewExperience(prev => ({ ...prev, position: text }))}
              style={styles.dialogInput}
            />
            
            <TextInput
              label="Hospital/Clinic"
              value={newExperience.hospital}
              onChangeText={(text) => setNewExperience(prev => ({ ...prev, hospital: text }))}
              style={styles.dialogInput}
            />
            
            <TextInput
              label="From (Year)"
              value={newExperience.from}
              onChangeText={(text) => setNewExperience(prev => ({ ...prev, from: text }))}
              style={styles.dialogInput}
              keyboardType="numeric"
            />
            
            <TextInput
              label="To (Year or 'Present')"
              value={newExperience.to}
              onChangeText={(text) => setNewExperience(prev => ({ ...prev, to: text }))}
              style={styles.dialogInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setExperienceDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleAddExperience}>{editingItemId ? 'Update' : 'Add'}</Button>
          </Dialog.Actions>
        </Dialog>
        
        {/* Service Dialog */}
        <Dialog visible={serviceDialogVisible} onDismiss={() => setServiceDialogVisible(false)}>
          <Dialog.Title>Add Service</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Service"
              value={newService}
              onChangeText={setNewService}
              style={styles.dialogInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setServiceDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleAddService}>Add</Button>
          </Dialog.Actions>
        </Dialog>
        
        {/* Language Dialog */}
        <Dialog visible={languageDialogVisible} onDismiss={() => setLanguageDialogVisible(false)}>
          <Dialog.Title>Add Language</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Language"
              value={newLanguage}
              onChangeText={setNewLanguage}
              style={styles.dialogInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setLanguageDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleAddLanguage}>Add</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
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
  profileHeader: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  profileImageContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  editImageButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#2196F3',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    alignItems: 'center',
    marginBottom: 16,
  },
  doctorName: {
    fontSize: 24,
    marginBottom: 4,
    textAlign: 'center',
  },
  doctorSpecialization: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    marginLeft: 4,
    color: '#666',
  },
  editButton: {
    marginTop: 8,
  },
  divider: {
    marginVertical: 8,
  },
  sectionCard: {
    margin: 8,
    borderRadius: 8,
  },
  input: {
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactText: {
    marginLeft: 12,
    color: '#333',
  },
  aboutText: {
    color: '#333',
    lineHeight: 22,
  },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  listItemContent: {
    flex: 1,
  },
  listItemTitle: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  listItemSubtitle: {
    color: '#666',
  },
  listItemActions: {
    flexDirection: 'row',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    margin: 4,
  },
  feeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  registrationText: {
    fontSize: 16,
    color: '#333',
  },
  availabilityItem: {
    marginBottom: 16,
  },
  availabilityDay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  slotsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  slotChip: {
    margin: 4,
    backgroundColor: '#E3F2FD',
  },
  unavailableText: {
    color: '#999',
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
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
  },
  emptyText: {
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    padding: 16,
  },
});

export default DoctorProfileScreen;