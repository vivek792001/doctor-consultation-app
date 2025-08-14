import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Switch,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import {
  Text,
  List,
  Divider,
  Button,
  Dialog,
  Portal,
  TextInput,
  RadioButton,
  Appbar,
  useTheme,
  Avatar,
  IconButton,
  Snackbar,
} from 'react-native-paper';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { useAuth } from '../../contexts/AuthContext';

const SettingsScreen = ({ navigation }) => {
  const theme = useTheme();
  const { user, logout, updateUserProfile } = useAuth();
  
  // Theme settings
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [themeDialogVisible, setThemeDialogVisible] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('system');
  
  // Notification settings
  const [appointmentReminders, setAppointmentReminders] = useState(true);
  const [messageNotifications, setMessageNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [marketingEmails, setMarketingEmails] = useState(false);
  
  // Privacy settings
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);
  const [shareProfileData, setShareProfileData] = useState(true);
  
  // Password change
  const [passwordDialogVisible, setPasswordDialogVisible] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  
  // Language settings
  const [languageDialogVisible, setLanguageDialogVisible] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('english');
  
  // Feedback
  const [feedbackDialogVisible, setFeedbackDialogVisible] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  
  // Snackbar
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  // Delete account dialog
  const [deleteAccountDialogVisible, setDeleteAccountDialogVisible] = useState(false);
  const [deleteAccountConfirmation, setDeleteAccountConfirmation] = useState('');

  useEffect(() => {
    // Load saved settings
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      // In a real app, these would be loaded from an API or local storage
      const savedTheme = await SecureStore.getItemAsync('appTheme') || 'system';
      setSelectedTheme(savedTheme);
      setIsDarkMode(savedTheme === 'dark' || 
        (savedTheme === 'system' && Platform.OS === 'ios' ? 
          false : // Placeholder for actual system theme detection
          false));
      
      // Load notification settings
      const appointmentReminders = await SecureStore.getItemAsync('appointmentReminders');
      setAppointmentReminders(appointmentReminders !== 'false');
      
      const messageNotifications = await SecureStore.getItemAsync('messageNotifications');
      setMessageNotifications(messageNotifications !== 'false');
      
      const emailNotifications = await SecureStore.getItemAsync('emailNotifications');
      setEmailNotifications(emailNotifications !== 'false');
      
      const marketingEmails = await SecureStore.getItemAsync('marketingEmails');
      setMarketingEmails(marketingEmails === 'true');
      
      // Load privacy settings
      const showOnlineStatus = await SecureStore.getItemAsync('showOnlineStatus');
      setShowOnlineStatus(showOnlineStatus !== 'false');
      
      const shareProfileData = await SecureStore.getItemAsync('shareProfileData');
      setShareProfileData(shareProfileData !== 'false');
      
      // Load language setting
      const language = await SecureStore.getItemAsync('appLanguage') || 'english';
      setSelectedLanguage(language);
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async (key, value) => {
    try {
      await SecureStore.setItemAsync(key, String(value));
      showSnackbar('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      showSnackbar('Failed to save settings');
    }
  };

  const handleThemeChange = async (theme) => {
    setSelectedTheme(theme);
    setThemeDialogVisible(false);
    await saveSettings('appTheme', theme);
    
    // In a real app, this would trigger a theme change in the app
    setIsDarkMode(theme === 'dark' || 
      (theme === 'system' && Platform.OS === 'ios' ? 
        false : // Placeholder for actual system theme detection
        false));
  };

  const handleLanguageChange = async (language) => {
    setSelectedLanguage(language);
    setLanguageDialogVisible(false);
    await saveSettings('appLanguage', language);
    showSnackbar('Language updated successfully');
  };

  const handlePasswordChange = async () => {
    // Reset error
    setPasswordError('');
    
    // Validate inputs
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('All fields are required');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    
    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters');
      return;
    }
    
    // In a real app, this would call an API to change the password
    try {
      // Simulate API call
      setTimeout(() => {
        setPasswordDialogVisible(false);
        resetPasswordFields();
        showSnackbar('Password changed successfully');
      }, 1000);
    } catch (error) {
      setPasswordError('Failed to change password. Please try again.');
    }
  };

  const resetPasswordFields = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError('');
  };

  const handleSendFeedback = async () => {
    if (!feedbackText.trim()) {
      showSnackbar('Please enter your feedback');
      return;
    }
    
    // In a real app, this would send the feedback to a server
    try {
      // Simulate API call
      setTimeout(() => {
        setFeedbackDialogVisible(false);
        setFeedbackText('');
        showSnackbar('Feedback sent successfully');
      }, 1000);
    } catch (error) {
      showSnackbar('Failed to send feedback');
    }
  };

  const handleDeleteAccount = async () => {
    if (deleteAccountConfirmation !== 'DELETE') {
      showSnackbar('Please type DELETE to confirm');
      return;
    }
    
    // In a real app, this would call an API to delete the account
    try {
      // Simulate API call
      setTimeout(() => {
        setDeleteAccountDialogVisible(false);
        setDeleteAccountConfirmation('');
        logout();
        // Navigation would happen automatically due to auth state change
      }, 1000);
    } catch (error) {
      showSnackbar('Failed to delete account');
    }
  };

  const showSnackbar = (message) => {
    setSnackbarMessage(message);
    setSnackbarVisible(true);
  };

  const getLanguageLabel = (code) => {
    const languages = {
      english: 'English',
      spanish: 'Español',
      french: 'Français',
      german: 'Deutsch',
      chinese: '中文',
      hindi: 'हिन्दी',
    };
    return languages[code] || code;
  };

  const getThemeLabel = (theme) => {
    const themes = {
      light: 'Light',
      dark: 'Dark',
      system: 'System Default',
    };
    return themes[theme] || theme;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Settings" />
      </Appbar.Header>
      
      <ScrollView style={styles.scrollView}>
        {/* Account Section */}
        <View style={styles.profileSection}>
          <Avatar.Image 
            size={80} 
            source={user?.profilePicture ? { uri: user.profilePicture } : require('../../../assets/default-avatar.png')} 
            style={styles.profileImage}
          />
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || 'User Name'}</Text>
            <Text style={styles.profileEmail}>{user?.email || 'user@example.com'}</Text>
            <Button 
              mode="outlined" 
              onPress={() => navigation.navigate('EditProfile')}
              style={styles.editProfileButton}
              labelStyle={{ fontSize: 12 }}
            >
              Edit Profile
            </Button>
          </View>
        </View>
        
        <Divider style={styles.divider} />
        
        {/* Appearance Section */}
        <Text style={styles.sectionTitle}>Appearance</Text>
        <List.Item
          title="Theme"
          description={getThemeLabel(selectedTheme)}
          left={props => <List.Icon {...props} icon="theme-light-dark" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => setThemeDialogVisible(true)}
          style={styles.listItem}
        />
        <List.Item
          title="Language"
          description={getLanguageLabel(selectedLanguage)}
          left={props => <List.Icon {...props} icon="translate" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => setLanguageDialogVisible(true)}
          style={styles.listItem}
        />
        
        <Divider style={styles.divider} />
        
        {/* Notifications Section */}
        <Text style={styles.sectionTitle}>Notifications</Text>
        <List.Item
          title="Appointment Reminders"
          description="Receive reminders for upcoming appointments"
          left={props => <List.Icon {...props} icon="calendar-clock" />}
          right={() => (
            <Switch
              value={appointmentReminders}
              onValueChange={(value) => {
                setAppointmentReminders(value);
                saveSettings('appointmentReminders', value);
              }}
              color={theme.colors.primary}
            />
          )}
          style={styles.listItem}
        />
        <List.Item
          title="Message Notifications"
          description="Receive notifications for new messages"
          left={props => <List.Icon {...props} icon="message-text" />}
          right={() => (
            <Switch
              value={messageNotifications}
              onValueChange={(value) => {
                setMessageNotifications(value);
                saveSettings('messageNotifications', value);
              }}
              color={theme.colors.primary}
            />
          )}
          style={styles.listItem}
        />
        <List.Item
          title="Email Notifications"
          description="Receive important updates via email"
          left={props => <List.Icon {...props} icon="email" />}
          right={() => (
            <Switch
              value={emailNotifications}
              onValueChange={(value) => {
                setEmailNotifications(value);
                saveSettings('emailNotifications', value);
              }}
              color={theme.colors.primary}
            />
          )}
          style={styles.listItem}
        />
        <List.Item
          title="Marketing Emails"
          description="Receive promotional offers and newsletters"
          left={props => <List.Icon {...props} icon="email-newsletter" />}
          right={() => (
            <Switch
              value={marketingEmails}
              onValueChange={(value) => {
                setMarketingEmails(value);
                saveSettings('marketingEmails', value);
              }}
              color={theme.colors.primary}
            />
          )}
          style={styles.listItem}
        />
        
        <Divider style={styles.divider} />
        
        {/* Privacy Section */}
        <Text style={styles.sectionTitle}>Privacy</Text>
        <List.Item
          title="Show Online Status"
          description="Allow others to see when you're online"
          left={props => <List.Icon {...props} icon="account-check" />}
          right={() => (
            <Switch
              value={showOnlineStatus}
              onValueChange={(value) => {
                setShowOnlineStatus(value);
                saveSettings('showOnlineStatus', value);
              }}
              color={theme.colors.primary}
            />
          )}
          style={styles.listItem}
        />
        <List.Item
          title="Share Profile Data"
          description="Share your profile data with doctors"
          left={props => <List.Icon {...props} icon="account-details" />}
          right={() => (
            <Switch
              value={shareProfileData}
              onValueChange={(value) => {
                setShareProfileData(value);
                saveSettings('shareProfileData', value);
              }}
              color={theme.colors.primary}
            />
          )}
          style={styles.listItem}
        />
        <List.Item
          title="Privacy Policy"
          description="Read our privacy policy"
          left={props => <List.Icon {...props} icon="shield-account" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => navigation.navigate('PrivacyPolicy')}
          style={styles.listItem}
        />
        
        <Divider style={styles.divider} />
        
        {/* Security Section */}
        <Text style={styles.sectionTitle}>Security</Text>
        <List.Item
          title="Change Password"
          description="Update your account password"
          left={props => <List.Icon {...props} icon="lock" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => setPasswordDialogVisible(true)}
          style={styles.listItem}
        />
        <List.Item
          title="Two-Factor Authentication"
          description="Add an extra layer of security"
          left={props => <List.Icon {...props} icon="two-factor-authentication" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => navigation.navigate('TwoFactorAuth')}
          style={styles.listItem}
        />
        
        <Divider style={styles.divider} />
        
        {/* Support Section */}
        <Text style={styles.sectionTitle}>Support</Text>
        <List.Item
          title="Help Center"
          description="Get help with using the app"
          left={props => <List.Icon {...props} icon="help-circle" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => navigation.navigate('HelpCenter')}
          style={styles.listItem}
        />
        <List.Item
          title="Contact Support"
          description="Get in touch with our support team"
          left={props => <List.Icon {...props} icon="headset" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => navigation.navigate('ContactSupport')}
          style={styles.listItem}
        />
        <List.Item
          title="Send Feedback"
          description="Help us improve the app"
          left={props => <List.Icon {...props} icon="comment-text-outline" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => setFeedbackDialogVisible(true)}
          style={styles.listItem}
        />
        
        <Divider style={styles.divider} />
        
        {/* About Section */}
        <Text style={styles.sectionTitle}>About</Text>
        <List.Item
          title="About Us"
          description="Learn more about our company"
          left={props => <List.Icon {...props} icon="information" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => navigation.navigate('AboutUs')}
          style={styles.listItem}
        />
        <List.Item
          title="Terms of Service"
          description="Read our terms of service"
          left={props => <List.Icon {...props} icon="file-document" />}
          right={props => <List.Icon {...props} icon="chevron-right" />}
          onPress={() => navigation.navigate('TermsOfService')}
          style={styles.listItem}
        />
        <List.Item
          title="App Version"
          description="1.0.0"
          left={props => <List.Icon {...props} icon="cellphone-information" />}
          style={styles.listItem}
        />
        
        <Divider style={styles.divider} />
        
        {/* Account Actions */}
        <View style={styles.accountActions}>
          <Button 
            mode="outlined" 
            icon="logout" 
            onPress={() => {
              Alert.alert(
                'Logout',
                'Are you sure you want to logout?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Logout', onPress: () => logout() },
                ]
              );
            }}
            style={styles.logoutButton}
          >
            Logout
          </Button>
          
          <Button 
            mode="outlined" 
            icon="account-remove" 
            onPress={() => setDeleteAccountDialogVisible(true)}
            style={styles.deleteAccountButton}
            labelStyle={{ color: theme.colors.error }}
          >
            Delete Account
          </Button>
        </View>
      </ScrollView>
      
      {/* Theme Dialog */}
      <Portal>
        <Dialog visible={themeDialogVisible} onDismiss={() => setThemeDialogVisible(false)}>
          <Dialog.Title>Choose Theme</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group onValueChange={handleThemeChange} value={selectedTheme}>
              <RadioButton.Item label="Light" value="light" />
              <RadioButton.Item label="Dark" value="dark" />
              <RadioButton.Item label="System Default" value="system" />
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setThemeDialogVisible(false)}>Cancel</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      
      {/* Language Dialog */}
      <Portal>
        <Dialog visible={languageDialogVisible} onDismiss={() => setLanguageDialogVisible(false)}>
          <Dialog.Title>Choose Language</Dialog.Title>
          <Dialog.Content>
            <RadioButton.Group onValueChange={handleLanguageChange} value={selectedLanguage}>
              <RadioButton.Item label="English" value="english" />
              <RadioButton.Item label="Español" value="spanish" />
              <RadioButton.Item label="Français" value="french" />
              <RadioButton.Item label="Deutsch" value="german" />
              <RadioButton.Item label="中文" value="chinese" />
              <RadioButton.Item label="हिन्दी" value="hindi" />
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setLanguageDialogVisible(false)}>Cancel</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      
      {/* Password Change Dialog */}
      <Portal>
        <Dialog visible={passwordDialogVisible} onDismiss={() => {
          setPasswordDialogVisible(false);
          resetPasswordFields();
        }}>
          <Dialog.Title>Change Password</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Current Password"
              value={currentPassword}
              onChangeText={setCurrentPassword}
              secureTextEntry
              mode="outlined"
              style={styles.dialogInput}
            />
            <TextInput
              label="New Password"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              mode="outlined"
              style={styles.dialogInput}
            />
            <TextInput
              label="Confirm New Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              mode="outlined"
              style={styles.dialogInput}
            />
            {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => {
              setPasswordDialogVisible(false);
              resetPasswordFields();
            }}>Cancel</Button>
            <Button onPress={handlePasswordChange}>Change</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      
      {/* Feedback Dialog */}
      <Portal>
        <Dialog visible={feedbackDialogVisible} onDismiss={() => setFeedbackDialogVisible(false)}>
          <Dialog.Title>Send Feedback</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Your Feedback"
              value={feedbackText}
              onChangeText={setFeedbackText}
              multiline
              numberOfLines={4}
              mode="outlined"
              style={styles.dialogInput}
              placeholder="Tell us what you think about the app..."
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setFeedbackDialogVisible(false)}>Cancel</Button>
            <Button onPress={handleSendFeedback}>Send</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      
      {/* Delete Account Dialog */}
      <Portal>
        <Dialog visible={deleteAccountDialogVisible} onDismiss={() => {
          setDeleteAccountDialogVisible(false);
          setDeleteAccountConfirmation('');
        }}>
          <Dialog.Title>Delete Account</Dialog.Title>
          <Dialog.Content>
            <Text style={styles.deleteWarningText}>
              Warning: This action cannot be undone. All your data will be permanently deleted.
            </Text>
            <Text style={styles.deleteConfirmText}>
              To confirm, type "DELETE" in the field below:
            </Text>
            <TextInput
              value={deleteAccountConfirmation}
              onChangeText={setDeleteAccountConfirmation}
              mode="outlined"
              style={styles.dialogInput}
              autoCapitalize="characters"
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => {
              setDeleteAccountDialogVisible(false);
              setDeleteAccountConfirmation('');
            }}>Cancel</Button>
            <Button 
              onPress={handleDeleteAccount}
              textColor={theme.colors.error}
            >
              Delete
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
      
      {/* Snackbar */}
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  profileSection: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  profileImage: {
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  editProfileButton: {
    alignSelf: 'flex-start',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 8,
  },
  divider: {
    marginVertical: 8,
  },
  listItem: {
    paddingVertical: 8,
  },
  accountActions: {
    padding: 16,
    marginBottom: 32,
  },
  logoutButton: {
    marginBottom: 16,
  },
  deleteAccountButton: {
    borderColor: 'red',
  },
  dialogInput: {
    marginBottom: 16,
  },
  errorText: {
    color: 'red',
    marginTop: 8,
  },
  deleteWarningText: {
    color: 'red',
    marginBottom: 16,
  },
  deleteConfirmText: {
    marginBottom: 16,
  },
});

export default SettingsScreen;