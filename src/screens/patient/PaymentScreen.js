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
  Paragraph,
  Card,
  Button,
  RadioButton,
  TextInput,
  Divider,
  ActivityIndicator,
  Snackbar,
} from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';

// Mock payment methods
const paymentMethods = [
  { id: 'card', name: 'Credit/Debit Card', icon: 'card-outline' },
  { id: 'upi', name: 'UPI', icon: 'phone-portrait-outline' },
  { id: 'netbanking', name: 'Net Banking', icon: 'globe-outline' },
  { id: 'wallet', name: 'Wallet', icon: 'wallet-outline' },
];

const PaymentScreen = ({ navigation, route }) => {
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [snackbarVisible, setSnackbarVisible] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  
  // Get appointment details from route params
  const {
    doctorId,
    appointmentDate,
    appointmentTime,
    consultationType,
    amount,
  } = route.params || {};

  // Format date for display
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

  const validateCardDetails = () => {
    if (cardNumber.length < 16) {
      setSnackbarMessage('Please enter a valid card number');
      setSnackbarVisible(true);
      return false;
    }
    
    if (cardExpiry.length < 5) {
      setSnackbarMessage('Please enter a valid expiry date (MM/YY)');
      setSnackbarVisible(true);
      return false;
    }
    
    if (cardCvv.length < 3) {
      setSnackbarMessage('Please enter a valid CVV');
      setSnackbarVisible(true);
      return false;
    }
    
    if (cardName.length < 3) {
      setSnackbarMessage('Please enter the cardholder name');
      setSnackbarVisible(true);
      return false;
    }
    
    return true;
  };

  const validateUpiId = () => {
    // Basic UPI ID validation (username@provider)
    const upiRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
    if (!upiRegex.test(upiId)) {
      setSnackbarMessage('Please enter a valid UPI ID (e.g., username@upi)');
      setSnackbarVisible(true);
      return false;
    }
    return true;
  };

  const handlePayment = () => {
    // Validate payment details based on selected method
    let isValid = false;
    
    switch (paymentMethod) {
      case 'card':
        isValid = validateCardDetails();
        break;
      case 'upi':
        isValid = validateUpiId();
        break;
      case 'netbanking':
      case 'wallet':
        // For demo purposes, we'll consider these valid without additional validation
        isValid = true;
        break;
    }
    
    if (!isValid) return;
    
    // Simulate payment processing
    setLoading(true);
    
    // In a real app, this would be an API call to a payment gateway
    setTimeout(() => {
      setLoading(false);
      
      // Show success alert
      Alert.alert(
        'Payment Successful',
        'Your appointment has been booked successfully!',
        [
          {
            text: 'View Appointment',
            onPress: () => {
              // Navigate to appointments screen
              navigation.navigate('Appointments');
            },
          },
        ],
        { cancelable: false }
      );
    }, 2000);
  };

  const formatCardNumber = (text) => {
    // Remove all non-digit characters
    const cleaned = text.replace(/\D/g, '');
    // Limit to 16 digits
    const truncated = cleaned.substring(0, 16);
    // Add spaces after every 4 digits
    const formatted = truncated.replace(/(.{4})/g, '$1 ').trim();
    return formatted;
  };

  const formatCardExpiry = (text) => {
    // Remove all non-digit characters
    const cleaned = text.replace(/\D/g, '');
    // Limit to 4 digits
    const truncated = cleaned.substring(0, 4);
    // Add slash after first 2 digits
    if (truncated.length > 2) {
      return `${truncated.substring(0, 2)}/${truncated.substring(2)}`;
    }
    return truncated;
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Appointment Summary</Title>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Date</Text>
            <Text style={styles.summaryValue}>{formatDate(appointmentDate)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Time</Text>
            <Text style={styles.summaryValue}>{appointmentTime}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Consultation Type</Text>
            <Text style={styles.summaryValue}>
              {consultationType === 'video' ? 'Video Call' : 'Chat'}
            </Text>
          </View>
          <Divider style={styles.divider} />
          <View style={styles.summaryItem}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>${amount}</Text>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.sectionTitle}>Payment Method</Title>
          <RadioButton.Group
            onValueChange={(value) => setPaymentMethod(value)}
            value={paymentMethod}
          >
            {paymentMethods.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={styles.paymentMethodItem}
                onPress={() => setPaymentMethod(method.id)}
              >
                <View style={styles.paymentMethodLeft}>
                  <RadioButton.Android value={method.id} color="#6200ee" />
                  <Ionicons name={method.icon} size={24} color="#6200ee" style={styles.paymentIcon} />
                  <Text style={styles.paymentMethodName}>{method.name}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </RadioButton.Group>
        </Card.Content>
      </Card>

      {paymentMethod === 'card' && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Card Details</Title>
            <TextInput
              label="Card Number"
              value={cardNumber}
              onChangeText={(text) => setCardNumber(formatCardNumber(text))}
              style={styles.input}
              keyboardType="numeric"
              maxLength={19} // 16 digits + 3 spaces
              placeholder="1234 5678 9012 3456"
              left={<TextInput.Icon icon="credit-card" />}
            />
            <View style={styles.cardDetailsRow}>
              <TextInput
                label="Expiry Date"
                value={cardExpiry}
                onChangeText={(text) => setCardExpiry(formatCardExpiry(text))}
                style={[styles.input, styles.expiryInput]}
                keyboardType="numeric"
                maxLength={5} // MM/YY
                placeholder="MM/YY"
              />
              <TextInput
                label="CVV"
                value={cardCvv}
                onChangeText={(text) => setCardCvv(text.replace(/\D/g, '').substring(0, 3))}
                style={[styles.input, styles.cvvInput]}
                keyboardType="numeric"
                maxLength={3}
                secureTextEntry
                placeholder="123"
              />
            </View>
            <TextInput
              label="Cardholder Name"
              value={cardName}
              onChangeText={setCardName}
              style={styles.input}
              placeholder="John Doe"
              left={<TextInput.Icon icon="account" />}
            />
          </Card.Content>
        </Card>
      )}

      {paymentMethod === 'upi' && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>UPI Details</Title>
            <TextInput
              label="UPI ID"
              value={upiId}
              onChangeText={setUpiId}
              style={styles.input}
              placeholder="username@upi"
              left={<TextInput.Icon icon="at" />}
            />
            <Paragraph style={styles.upiNote}>
              Please enter your UPI ID in the format username@upi
            </Paragraph>
          </Card.Content>
        </Card>
      )}

      {paymentMethod === 'netbanking' && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Select Bank</Title>
            <View style={styles.bankList}>
              {['SBI', 'HDFC', 'ICICI', 'Axis', 'Kotak', 'Yes Bank'].map((bank) => (
                <TouchableOpacity key={bank} style={styles.bankItem}>
                  <Text style={styles.bankName}>{bank}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card.Content>
        </Card>
      )}

      {paymentMethod === 'wallet' && (
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Select Wallet</Title>
            <View style={styles.walletList}>
              {['Paytm', 'PhonePe', 'Amazon Pay', 'Google Pay', 'Mobikwik'].map((wallet) => (
                <TouchableOpacity key={wallet} style={styles.walletItem}>
                  <Text style={styles.walletName}>{wallet}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </Card.Content>
        </Card>
      )}

      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          onPress={handlePayment}
          style={styles.payButton}
          loading={loading}
          disabled={loading}
        >
          {loading ? 'Processing...' : `Pay $${amount}`}
        </Button>
      </View>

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
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  card: {
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  summaryLabel: {
    color: '#666',
  },
  summaryValue: {
    fontWeight: 'bold',
  },
  totalLabel: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  totalValue: {
    fontWeight: 'bold',
    color: '#6200ee',
    fontSize: 18,
  },
  divider: {
    marginVertical: 12,
  },
  paymentMethodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentIcon: {
    marginRight: 12,
  },
  paymentMethodName: {
    fontWeight: 'bold',
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  cardDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  expiryInput: {
    flex: 1,
    marginRight: 8,
  },
  cvvInput: {
    flex: 1,
    marginLeft: 8,
  },
  upiNote: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
  bankList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  bankItem: {
    width: '48%',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  bankName: {
    fontWeight: 'bold',
  },
  walletList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  walletItem: {
    width: '48%',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  walletName: {
    fontWeight: 'bold',
  },
  buttonContainer: {
    marginBottom: 24,
  },
  payButton: {
    backgroundColor: '#6200ee',
    paddingVertical: 8,
  },
});

export default PaymentScreen;