import React, { useState, useContext } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { TextInput, Button, Text, Title, Snackbar, SegmentedButtons } from 'react-native-paper';
import { AuthContext } from '../../contexts/AuthContext';
import * as ImagePicker from 'expo-image-picker';

const RegisterScreen = ({ navigation }) => {
  const [userType, setUserType] = useState('patient');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [confirmSecureTextEntry, setConfirmSecureTextEntry] = useState(true);
  const [loading, setLoading] = useState(false);
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  // Doctor specific fields
  const [specialization, setSpecialization] = useState('');
  const [qualification, setQualification] = useState('');
  const [experience, setExperience] = useState('');
  
  // Patient specific fields
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('male');
  
  // Profile picture
  const [profilePicture, setProfilePicture] = useState(null);

  const { register } = useContext(AuthContext);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (status !== 'granted') {
      setSnackbarMessage('Permission to access media library is required!');
      setSnackbarVisible(true);
      return;
    }
    
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    
    if (!result.canceled) {
      setProfilePicture(result.assets[0].uri);
    }
  };

  const handleRegister = async () => {
    // Validate inputs
    if (!name || !email || !password || !confirmPassword || !phone) {
      setSnackbarMessage('Please fill in all required fields');
      setSnackbarVisible(true);
      return;
    }
    
    if (password !== confirmPassword) {
      setSnackbarMessage('Passwords do not match');
      setSnackbarVisible(true);
      return;
    }
    
    if (userType === 'doctor' && (!specialization || !qualification || !experience)) {
      setSnackbarMessage('Please fill in all doctor details');
      setSnackbarVisible(true);
      return;
    }
    
    if (userType === 'patient' && (!age || !gender)) {
      setSnackbarMessage('Please fill in all patient details');
      setSnackbarVisible(true);
      return;
    }
    
    setLoading(true);
    
    // Prepare user data based on user type
    const userData = {
      name,
      email,
      phone,
      profilePicture,
    };
    
    if (userType === 'doctor') {
      userData.specialization = specialization;
      userData.qualification = qualification;
      userData.experience = parseInt(experience, 10);
      userData.rating = 0;
      userData.availability = [];
    } else {
      userData.age = parseInt(age, 10);
      userData.gender = gender;
      userData.medicalHistory = [];
    }
    
    const result = await register(userData, userType);
    setLoading(false);
    
    if (!result.success) {
      setSnackbarMessage(result.error || 'Registration failed');
      setSnackbarVisible(true);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Title style={styles.title}>Create Account</Title>
        
        <SegmentedButtons
          value={userType}
          onValueChange={setUserType}
          buttons={[
            { value: 'patient', label: 'Patient' },
            { value: 'doctor', label: 'Doctor' },
          ]}
          style={styles.segmentedButtons}
        />
        
        <View style={styles.formContainer}>
          <TextInput
            label="Full Name"
            value={name}
            onChangeText={setName}
            mode="outlined"
            style={styles.input}
          />
          
          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />
          
          <TextInput
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            mode="outlined"
            keyboardType="phone-pad"
            style={styles.input}
          />
          
          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry={secureTextEntry}
            right={
              <TextInput.Icon
                icon={secureTextEntry ? 'eye-off' : 'eye'}
                onPress={() => setSecureTextEntry(!secureTextEntry)}
              />
            }
            style={styles.input}
          />
          
          <TextInput
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            mode="outlined"
            secureTextEntry={confirmSecureTextEntry}
            right={
              <TextInput.Icon
                icon={confirmSecureTextEntry ? 'eye-off' : 'eye'}
                onPress={() => setConfirmSecureTextEntry(!confirmSecureTextEntry)}
              />
            }
            style={styles.input}
          />
          
          {userType === 'doctor' ? (
            // Doctor specific fields
            <>
              <TextInput
                label="Specialization"
                value={specialization}
                onChangeText={setSpecialization}
                mode="outlined"
                style={styles.input}
              />
              
              <TextInput
                label="Qualification"
                value={qualification}
                onChangeText={setQualification}
                mode="outlined"
                style={styles.input}
              />
              
              <TextInput
                label="Years of Experience"
                value={experience}
                onChangeText={setExperience}
                mode="outlined"
                keyboardType="numeric"
                style={styles.input}
              />
            </>
          ) : (
            // Patient specific fields
            <>
              <TextInput
                label="Age"
                value={age}
                onChangeText={setAge}
                mode="outlined"
                keyboardType="numeric"
                style={styles.input}
              />
              
              <SegmentedButtons
                value={gender}
                onValueChange={setGender}
                buttons={[
                  { value: 'male', label: 'Male' },
                  { value: 'female', label: 'Female' },
                  { value: 'other', label: 'Other' },
                ]}
                style={styles.segmentedButtons}
              />
            </>
          )}
          
          <Button
            mode="outlined"
            onPress={pickImage}
            style={styles.imageButton}
            icon="camera"
          >
            {profilePicture ? 'Change Profile Picture' : 'Upload Profile Picture'}
          </Button>
          
          <Button
            mode="contained"
            onPress={handleRegister}
            loading={loading}
            disabled={loading}
            style={styles.button}
          >
            Register
          </Button>
          
          <View style={styles.loginContainer}>
            <Text>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginText}>Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      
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
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 24,
  },
  segmentedButtons: {
    marginBottom: 20,
  },
  formContainer: {
    width: '100%',
  },
  input: {
    marginBottom: 16,
  },
  imageButton: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
    paddingVertical: 6,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  loginText: {
    color: '#6200ee',
    fontWeight: 'bold',
  },
});

export default RegisterScreen;