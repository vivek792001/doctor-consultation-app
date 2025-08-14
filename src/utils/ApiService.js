import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// Base URL for API calls
const API_URL = 'https://api.doctorconsultation.com/v1'; // Replace with your actual API URL

// Default headers for API requests
const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};

// Timeout for API requests (in milliseconds)
const REQUEST_TIMEOUT = 30000; // 30 seconds

class ApiService {
  constructor() {
    this.apiUrl = API_URL;
    this.defaultHeaders = DEFAULT_HEADERS;
  }

  // Set the API URL (useful for switching between environments)
  setApiUrl(url) {
    this.apiUrl = url;
  }

  // Get the authentication token from secure storage
  async getAuthToken() {
    try {
      return await SecureStore.getItemAsync('authToken');
    } catch (error) {
      console.error('Error retrieving auth token:', error);
      return null;
    }
  }

  // Get headers with authentication token
  async getHeaders(customHeaders = {}) {
    const token = await this.getAuthToken();
    const headers = { ...this.defaultHeaders, ...customHeaders };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }

  // Handle API response
  async handleResponse(response) {
    const contentType = response.headers.get('content-type');
    const isJson = contentType && contentType.includes('application/json');
    
    // Parse response based on content type
    const data = isJson ? await response.json() : await response.text();
    
    // Check if response is successful
    if (response.ok) {
      return data;
    }
    
    // Handle error response
    const error = {
      status: response.status,
      statusText: response.statusText,
      data,
    };
    
    // Handle authentication errors
    if (response.status === 401) {
      // Token expired or invalid, clear token
      await SecureStore.deleteItemAsync('authToken');
      // You might want to trigger a logout action here
    }
    
    throw error;
  }

  // Create a request with timeout
  createRequestWithTimeout(promise) {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        reject(new Error('Request timeout'));
      }, REQUEST_TIMEOUT);
    });
    
    return Promise.race([promise, timeoutPromise]);
  }

  // GET request
  async get(endpoint, params = {}, customHeaders = {}) {
    try {
      const headers = await this.getHeaders(customHeaders);
      const url = new URL(`${this.apiUrl}${endpoint}`);
      
      // Add query parameters
      Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null) {
          url.searchParams.append(key, params[key]);
        }
      });
      
      const response = await this.createRequestWithTimeout(
        fetch(url.toString(), {
          method: 'GET',
          headers,
        })
      );
      
      return await this.handleResponse(response);
    } catch (error) {
      this.handleError(error, 'GET', endpoint);
      throw error;
    }
  }

  // POST request
  async post(endpoint, data = {}, customHeaders = {}) {
    try {
      const headers = await this.getHeaders(customHeaders);
      const response = await this.createRequestWithTimeout(
        fetch(`${this.apiUrl}${endpoint}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(data),
        })
      );
      
      return await this.handleResponse(response);
    } catch (error) {
      this.handleError(error, 'POST', endpoint);
      throw error;
    }
  }

  // PUT request
  async put(endpoint, data = {}, customHeaders = {}) {
    try {
      const headers = await this.getHeaders(customHeaders);
      const response = await this.createRequestWithTimeout(
        fetch(`${this.apiUrl}${endpoint}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify(data),
        })
      );
      
      return await this.handleResponse(response);
    } catch (error) {
      this.handleError(error, 'PUT', endpoint);
      throw error;
    }
  }

  // PATCH request
  async patch(endpoint, data = {}, customHeaders = {}) {
    try {
      const headers = await this.getHeaders(customHeaders);
      const response = await this.createRequestWithTimeout(
        fetch(`${this.apiUrl}${endpoint}`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify(data),
        })
      );
      
      return await this.handleResponse(response);
    } catch (error) {
      this.handleError(error, 'PATCH', endpoint);
      throw error;
    }
  }

  // DELETE request
  async delete(endpoint, customHeaders = {}) {
    try {
      const headers = await this.getHeaders(customHeaders);
      const response = await this.createRequestWithTimeout(
        fetch(`${this.apiUrl}${endpoint}`, {
          method: 'DELETE',
          headers,
        })
      );
      
      return await this.handleResponse(response);
    } catch (error) {
      this.handleError(error, 'DELETE', endpoint);
      throw error;
    }
  }

  // Upload file
  async uploadFile(endpoint, file, onProgress, customHeaders = {}) {
    try {
      const token = await this.getAuthToken();
      const headers = { ...customHeaders };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      // Create form data
      const formData = new FormData();
      
      // Add file to form data
      formData.append('file', {
        uri: Platform.OS === 'ios' ? file.uri.replace('file://', '') : file.uri,
        name: file.name || 'file',
        type: file.type || 'application/octet-stream',
      });
      
      // Use XMLHttpRequest for progress tracking
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        // Track upload progress
        if (onProgress) {
          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) {
              const percentComplete = (event.loaded / event.total) * 100;
              onProgress(percentComplete);
            }
          };
        }
        
        // Handle response
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const response = JSON.parse(xhr.responseText);
              resolve(response);
            } catch (error) {
              resolve(xhr.responseText);
            }
          } else {
            reject({
              status: xhr.status,
              statusText: xhr.statusText,
              data: xhr.responseText,
            });
          }
        };
        
        // Handle error
        xhr.onerror = () => {
          reject({
            status: xhr.status,
            statusText: xhr.statusText,
            data: xhr.responseText,
          });
        };
        
        // Handle timeout
        xhr.ontimeout = () => {
          reject(new Error('Request timeout'));
        };
        
        // Open connection
        xhr.open('POST', `${this.apiUrl}${endpoint}`, true);
        
        // Set timeout
        xhr.timeout = REQUEST_TIMEOUT;
        
        // Set headers
        Object.keys(headers).forEach(key => {
          xhr.setRequestHeader(key, headers[key]);
        });
        
        // Send request
        xhr.send(formData);
      });
    } catch (error) {
      this.handleError(error, 'UPLOAD', endpoint);
      throw error;
    }
  }

  // Handle API errors
  handleError(error, method, endpoint) {
    console.error(`API ${method} Error (${endpoint}):`, error);
    
    // You can add additional error handling logic here
    // For example, logging to a service like Sentry
    
    // Return a standardized error object
    return {
      message: error.message || 'An unexpected error occurred',
      status: error.status || 500,
      endpoint,
      method,
    };
  }

  // Authentication endpoints
  async login(email, password) {
    return this.post('/auth/login', { email, password });
  }

  async register(userData) {
    return this.post('/auth/register', userData);
  }

  async logout() {
    return this.post('/auth/logout');
  }

  async refreshToken() {
    const refreshToken = await SecureStore.getItemAsync('refreshToken');
    return this.post('/auth/refresh-token', { refreshToken });
  }

  async forgotPassword(email) {
    return this.post('/auth/forgot-password', { email });
  }

  async resetPassword(token, newPassword) {
    return this.post('/auth/reset-password', { token, newPassword });
  }

  async verifyEmail(token) {
    return this.post('/auth/verify-email', { token });
  }

  // User endpoints
  async getUserProfile() {
    return this.get('/user/profile');
  }

  async updateUserProfile(userData) {
    return this.put('/user/profile', userData);
  }

  async updateUserAvatar(file, onProgress) {
    return this.uploadFile('/user/avatar', file, onProgress);
  }

  async changePassword(currentPassword, newPassword) {
    return this.put('/user/password', { currentPassword, newPassword });
  }

  // Doctor endpoints
  async getDoctors(params) {
    return this.get('/doctors', params);
  }

  async getDoctorById(doctorId) {
    return this.get(`/doctors/${doctorId}`);
  }

  async getDoctorReviews(doctorId, params) {
    return this.get(`/doctors/${doctorId}/reviews`, params);
  }

  async getDoctorAvailability(doctorId, date) {
    return this.get(`/doctors/${doctorId}/availability`, { date });
  }

  async updateDoctorProfile(doctorData) {
    return this.put('/doctor/profile', doctorData);
  }

  async updateDoctorAvailability(availabilityData) {
    return this.put('/doctor/availability', availabilityData);
  }

  // Appointment endpoints
  async getAppointments(params) {
    return this.get('/appointments', params);
  }

  async getAppointmentById(appointmentId) {
    return this.get(`/appointments/${appointmentId}`);
  }

  async createAppointment(appointmentData) {
    return this.post('/appointments', appointmentData);
  }

  async updateAppointment(appointmentId, appointmentData) {
    return this.put(`/appointments/${appointmentId}`, appointmentData);
  }

  async cancelAppointment(appointmentId, reason) {
    return this.post(`/appointments/${appointmentId}/cancel`, { reason });
  }

  async rescheduleAppointment(appointmentId, newDate, newTime) {
    return this.post(`/appointments/${appointmentId}/reschedule`, { newDate, newTime });
  }

  // Prescription endpoints
  async getPrescriptions(params) {
    return this.get('/prescriptions', params);
  }

  async getPrescriptionById(prescriptionId) {
    return this.get(`/prescriptions/${prescriptionId}`);
  }

  async createPrescription(prescriptionData) {
    return this.post('/prescriptions', prescriptionData);
  }

  async updatePrescription(prescriptionId, prescriptionData) {
    return this.put(`/prescriptions/${prescriptionId}`, prescriptionData);
  }

  // Payment endpoints
  async getPayments(params) {
    return this.get('/payments', params);
  }

  async getPaymentById(paymentId) {
    return this.get(`/payments/${paymentId}`);
  }

  async createPayment(paymentData) {
    return this.post('/payments', paymentData);
  }

  async refundPayment(paymentId, reason) {
    return this.post(`/payments/${paymentId}/refund`, { reason });
  }

  // Chat endpoints
  async getChats() {
    return this.get('/chats');
  }

  async getChatById(chatId) {
    return this.get(`/chats/${chatId}`);
  }

  async getChatMessages(chatId, params) {
    return this.get(`/chats/${chatId}/messages`, params);
  }

  async sendChatMessage(chatId, message) {
    return this.post(`/chats/${chatId}/messages`, { message });
  }

  async uploadChatAttachment(chatId, file, onProgress) {
    return this.uploadFile(`/chats/${chatId}/attachments`, file, onProgress);
  }

  // Review endpoints
  async createReview(doctorId, reviewData) {
    return this.post(`/doctors/${doctorId}/reviews`, reviewData);
  }

  async updateReview(reviewId, reviewData) {
    return this.put(`/reviews/${reviewId}`, reviewData);
  }

  async deleteReview(reviewId) {
    return this.delete(`/reviews/${reviewId}`);
  }

  // Admin endpoints
  async getAdminDashboard() {
    return this.get('/admin/dashboard');
  }

  async getAdminUsers(params) {
    return this.get('/admin/users', params);
  }

  async getAdminDoctors(params) {
    return this.get('/admin/doctors', params);
  }

  async approveDoctorAccount(doctorId) {
    return this.post(`/admin/doctors/${doctorId}/approve`);
  }

  async rejectDoctorAccount(doctorId, reason) {
    return this.post(`/admin/doctors/${doctorId}/reject`, { reason });
  }

  async getAdminTransactions(params) {
    return this.get('/admin/transactions', params);
  }

  async getAdminDisputes(params) {
    return this.get('/admin/disputes', params);
  }

  async resolveDispute(disputeId, resolution) {
    return this.post(`/admin/disputes/${disputeId}/resolve`, resolution);
  }
}

export default new ApiService();