# Doctor Consultation App - API Documentation

This document outlines the API endpoints for the Doctor Consultation App.

## Base URL

```
https://api.doctorconsultation.com/v1
```

## Authentication

All API requests (except public endpoints) require authentication using JWT tokens.

### Headers

```
Authorization: Bearer {token}
```

## Response Format

All responses follow this standard format:

```json
{
  "success": true,
  "data": {},
  "message": "Operation successful",
  "errors": []
}
```

For errors:

```json
{
  "success": false,
  "data": null,
  "message": "Operation failed",
  "errors": ["Error message 1", "Error message 2"]
}
```

## Error Codes

- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 422: Validation Error
- 429: Too Many Requests
- 500: Server Error

## Endpoints

### Authentication

#### Register User

```
POST /auth/register
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "phone": "+1234567890",
  "password": "securePassword123",
  "name": "John Doe",
  "role": "patient"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "patient",
    "token": "jwt_token"
  },
  "message": "Registration successful",
  "errors": []
}
```

#### Login

```
POST /auth/login
```

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

OR

```json
{
  "phone": "+1234567890",
  "password": "securePassword123"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "patient",
    "token": "jwt_token"
  },
  "message": "Login successful",
  "errors": []
}
```

#### Social Login

```
POST /auth/social-login
```

**Request Body:**

```json
{
  "provider": "google",
  "token": "provider_token"
}
```

**Response:** Same as regular login

#### Phone Login (OTP)

```
POST /auth/phone/send-otp
```

**Request Body:**

```json
{
  "phone": "+1234567890"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "verification_id": "verification_id"
  },
  "message": "OTP sent successfully",
  "errors": []
}
```

```
POST /auth/phone/verify-otp
```

**Request Body:**

```json
{
  "verification_id": "verification_id",
  "otp": "123456"
}
```

**Response:** Same as regular login

#### Refresh Token

```
POST /auth/refresh-token
```

**Request Body:**

```json
{
  "refresh_token": "refresh_token"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "token": "new_jwt_token",
    "refresh_token": "new_refresh_token"
  },
  "message": "Token refreshed successfully",
  "errors": []
}
```

#### Forgot Password

```
POST /auth/forgot-password
```

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

**Response:**

```json
{
  "success": true,
  "data": null,
  "message": "Password reset link sent to your email",
  "errors": []
}
```

#### Reset Password

```
POST /auth/reset-password
```

**Request Body:**

```json
{
  "token": "reset_token",
  "password": "newSecurePassword123",
  "password_confirmation": "newSecurePassword123"
}
```

**Response:**

```json
{
  "success": true,
  "data": null,
  "message": "Password reset successful",
  "errors": []
}
```

#### Change Password

```
POST /auth/change-password
```

**Request Body:**

```json
{
  "current_password": "currentPassword123",
  "new_password": "newSecurePassword123",
  "new_password_confirmation": "newSecurePassword123"
}
```

**Response:**

```json
{
  "success": true,
  "data": null,
  "message": "Password changed successfully",
  "errors": []
}
```

#### Logout

```
POST /auth/logout
```

**Response:**

```json
{
  "success": true,
  "data": null,
  "message": "Logged out successfully",
  "errors": []
}
```

### User Profile

#### Get Current User

```
GET /users/me
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "phone": "+1234567890",
    "name": "John Doe",
    "role": "patient",
    "profile_picture": "url_to_image",
    "created_at": "timestamp",
    "updated_at": "timestamp",
    "last_login": "timestamp",
    "is_verified": true,
    "is_active": true
  },
  "message": "User retrieved successfully",
  "errors": []
}
```

#### Update User Profile

```
PUT /users/me
```

**Request Body:**

```json
{
  "name": "John Smith",
  "email": "john.smith@example.com",
  "phone": "+1987654321"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "john.smith@example.com",
    "phone": "+1987654321",
    "name": "John Smith",
    "role": "patient",
    "profile_picture": "url_to_image",
    "created_at": "timestamp",
    "updated_at": "timestamp",
    "last_login": "timestamp",
    "is_verified": true,
    "is_active": true
  },
  "message": "Profile updated successfully",
  "errors": []
}
```

#### Upload Profile Picture

```
POST /users/me/profile-picture
```

**Request Body:**
Form data with 'profile_picture' file

**Response:**

```json
{
  "success": true,
  "data": {
    "profile_picture": "url_to_image"
  },
  "message": "Profile picture uploaded successfully",
  "errors": []
}
```

### Patient Profile

#### Get Patient Profile

```
GET /patients/me
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "age": 30,
    "gender": "male",
    "blood_group": "O+",
    "height": 175,
    "weight": 70,
    "allergies": ["Peanuts", "Penicillin"],
    "chronic_diseases": ["Asthma"],
    "emergency_contact_name": "Jane Doe",
    "emergency_contact_phone": "+1234567890",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "postal_code": "10001",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Patient profile retrieved successfully",
  "errors": []
}
```

#### Update Patient Profile

```
PUT /patients/me
```

**Request Body:**

```json
{
  "age": 31,
  "gender": "male",
  "blood_group": "O+",
  "height": 175,
  "weight": 72,
  "allergies": ["Peanuts", "Penicillin"],
  "chronic_diseases": ["Asthma"],
  "emergency_contact_name": "Jane Doe",
  "emergency_contact_phone": "+1234567890",
  "address": "123 Main St",
  "city": "New York",
  "state": "NY",
  "country": "USA",
  "postal_code": "10001"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "age": 31,
    "gender": "male",
    "blood_group": "O+",
    "height": 175,
    "weight": 72,
    "allergies": ["Peanuts", "Penicillin"],
    "chronic_diseases": ["Asthma"],
    "emergency_contact_name": "Jane Doe",
    "emergency_contact_phone": "+1234567890",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "postal_code": "10001",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Patient profile updated successfully",
  "errors": []
}
```

### Doctor Profile

#### Get Doctor Profile

```
GET /doctors/me
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "specialization": {
      "id": "uuid",
      "name": "Cardiology",
      "description": "Heart specialist",
      "icon": "url_to_icon"
    },
    "license_number": "MED12345",
    "registration_number": "REG67890",
    "years_of_experience": 10,
    "consultation_fee": 50.00,
    "about": "Experienced cardiologist with 10 years of practice",
    "address": "456 Medical Plaza",
    "city": "Boston",
    "state": "MA",
    "country": "USA",
    "postal_code": "02108",
    "is_approved": true,
    "approval_date": "timestamp",
    "rejection_reason": null,
    "created_at": "timestamp",
    "updated_at": "timestamp",
    "qualifications": [
      {
        "id": "uuid",
        "degree": "MD",
        "institution": "Harvard Medical School",
        "year": 2010
      }
    ],
    "services": [
      {
        "id": "uuid",
        "name": "Cardiac Consultation",
        "description": "General heart checkup"
      }
    ],
    "languages": [
      {
        "id": "uuid",
        "language": "English",
        "proficiency": "native"
      }
    ],
    "availability": [
      {
        "id": "uuid",
        "day_of_week": 1,
        "start_time": "09:00:00",
        "end_time": "17:00:00",
        "is_available": true
      }
    ],
    "special_dates": [
      {
        "id": "uuid",
        "date": "2023-12-25",
        "is_available": false,
        "reason": "Christmas Holiday"
      }
    ],
    "average_rating": 4.8,
    "total_reviews": 45
  },
  "message": "Doctor profile retrieved successfully",
  "errors": []
}
```

#### Update Doctor Profile

```
PUT /doctors/me
```

**Request Body:**

```json
{
  "specialization_id": "uuid",
  "license_number": "MED12345",
  "registration_number": "REG67890",
  "years_of_experience": 12,
  "consultation_fee": 60.00,
  "about": "Experienced cardiologist with 12 years of practice",
  "address": "456 Medical Plaza",
  "city": "Boston",
  "state": "MA",
  "country": "USA",
  "postal_code": "02108"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "uuid",
    "specialization": {
      "id": "uuid",
      "name": "Cardiology",
      "description": "Heart specialist",
      "icon": "url_to_icon"
    },
    "license_number": "MED12345",
    "registration_number": "REG67890",
    "years_of_experience": 12,
    "consultation_fee": 60.00,
    "about": "Experienced cardiologist with 12 years of practice",
    "address": "456 Medical Plaza",
    "city": "Boston",
    "state": "MA",
    "country": "USA",
    "postal_code": "02108",
    "is_approved": true,
    "approval_date": "timestamp",
    "rejection_reason": null,
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Doctor profile updated successfully",
  "errors": []
}
```

#### Manage Doctor Qualifications

```
POST /doctors/me/qualifications
```

**Request Body:**

```json
{
  "degree": "Fellowship",
  "institution": "Mayo Clinic",
  "year": 2015
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "doctor_id": "uuid",
    "degree": "Fellowship",
    "institution": "Mayo Clinic",
    "year": 2015,
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Qualification added successfully",
  "errors": []
}
```

```
PUT /doctors/me/qualifications/{qualification_id}
```

**Request Body:**

```json
{
  "degree": "Fellowship",
  "institution": "Cleveland Clinic",
  "year": 2015
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "doctor_id": "uuid",
    "degree": "Fellowship",
    "institution": "Cleveland Clinic",
    "year": 2015,
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Qualification updated successfully",
  "errors": []
}
```

```
DELETE /doctors/me/qualifications/{qualification_id}
```

**Response:**

```json
{
  "success": true,
  "data": null,
  "message": "Qualification deleted successfully",
  "errors": []
}
```

#### Manage Doctor Services

Similar to qualifications, with endpoints:

```
POST /doctors/me/services
PUT /doctors/me/services/{service_id}
DELETE /doctors/me/services/{service_id}
```

#### Manage Doctor Languages

Similar to qualifications, with endpoints:

```
POST /doctors/me/languages
PUT /doctors/me/languages/{language_id}
DELETE /doctors/me/languages/{language_id}
```

#### Manage Doctor Availability

```
POST /doctors/me/availability
```

**Request Body:**

```json
{
  "day_of_week": 2,
  "start_time": "09:00:00",
  "end_time": "17:00:00",
  "is_available": true
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "doctor_id": "uuid",
    "day_of_week": 2,
    "start_time": "09:00:00",
    "end_time": "17:00:00",
    "is_available": true,
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Availability added successfully",
  "errors": []
}
```

```
PUT /doctors/me/availability/{availability_id}
```

**Request Body:**

```json
{
  "day_of_week": 2,
  "start_time": "10:00:00",
  "end_time": "18:00:00",
  "is_available": true
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "doctor_id": "uuid",
    "day_of_week": 2,
    "start_time": "10:00:00",
    "end_time": "18:00:00",
    "is_available": true,
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Availability updated successfully",
  "errors": []
}
```

```
DELETE /doctors/me/availability/{availability_id}
```

**Response:**

```json
{
  "success": true,
  "data": null,
  "message": "Availability deleted successfully",
  "errors": []
}
```

#### Manage Special Dates

Similar to availability, with endpoints:

```
POST /doctors/me/special-dates
PUT /doctors/me/special-dates/{special_date_id}
DELETE /doctors/me/special-dates/{special_date_id}
```

### Doctor Discovery

#### List Specializations

```
GET /specializations
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Cardiology",
      "description": "Heart specialist",
      "icon": "url_to_icon",
      "created_at": "timestamp",
      "updated_at": "timestamp"
    },
    {
      "id": "uuid",
      "name": "Dermatology",
      "description": "Skin specialist",
      "icon": "url_to_icon",
      "created_at": "timestamp",
      "updated_at": "timestamp"
    }
  ],
  "message": "Specializations retrieved successfully",
  "errors": []
}
```

#### Search Doctors

```
GET /doctors
```

**Query Parameters:**

- `specialization_id`: Filter by specialization
- `name`: Search by doctor name
- `min_rating`: Minimum rating (1-5)
- `max_fee`: Maximum consultation fee
- `language`: Filter by language
- `available_on_date`: Filter by availability on specific date (YYYY-MM-DD)
- `available_on_time`: Filter by availability at specific time (HH:MM)
- `page`: Page number for pagination
- `per_page`: Items per page

**Response:**

```json
{
  "success": true,
  "data": {
    "doctors": [
      {
        "id": "uuid",
        "user": {
          "id": "uuid",
          "name": "Dr. Jane Smith",
          "profile_picture": "url_to_image"
        },
        "specialization": {
          "id": "uuid",
          "name": "Cardiology"
        },
        "years_of_experience": 12,
        "consultation_fee": 60.00,
        "languages": ["English", "Spanish"],
        "average_rating": 4.8,
        "total_reviews": 45
      }
    ],
    "pagination": {
      "total": 100,
      "per_page": 10,
      "current_page": 1,
      "last_page": 10,
      "from": 1,
      "to": 10
    }
  },
  "message": "Doctors retrieved successfully",
  "errors": []
}
```

#### Get Doctor Details

```
GET /doctors/{doctor_id}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user": {
      "id": "uuid",
      "name": "Dr. Jane Smith",
      "profile_picture": "url_to_image"
    },
    "specialization": {
      "id": "uuid",
      "name": "Cardiology",
      "description": "Heart specialist",
      "icon": "url_to_icon"
    },
    "license_number": "MED12345",
    "registration_number": "REG67890",
    "years_of_experience": 12,
    "consultation_fee": 60.00,
    "about": "Experienced cardiologist with 12 years of practice",
    "address": "456 Medical Plaza",
    "city": "Boston",
    "state": "MA",
    "country": "USA",
    "postal_code": "02108",
    "qualifications": [
      {
        "id": "uuid",
        "degree": "MD",
        "institution": "Harvard Medical School",
        "year": 2010
      }
    ],
    "services": [
      {
        "id": "uuid",
        "name": "Cardiac Consultation",
        "description": "General heart checkup"
      }
    ],
    "languages": [
      {
        "id": "uuid",
        "language": "English",
        "proficiency": "native"
      }
    ],
    "availability": [
      {
        "id": "uuid",
        "day_of_week": 1,
        "start_time": "09:00:00",
        "end_time": "17:00:00",
        "is_available": true
      }
    ],
    "average_rating": 4.8,
    "total_reviews": 45,
    "reviews": [
      {
        "id": "uuid",
        "patient": {
          "id": "uuid",
          "name": "John Doe",
          "profile_picture": "url_to_image"
        },
        "rating": 5,
        "review": "Excellent doctor, very thorough and caring",
        "is_anonymous": false,
        "created_at": "timestamp"
      }
    ]
  },
  "message": "Doctor details retrieved successfully",
  "errors": []
}
```

### Appointments

#### Get Doctor Time Slots

```
GET /doctors/{doctor_id}/time-slots
```

**Query Parameters:**

- `date`: Date for time slots (YYYY-MM-DD)

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "date": "2023-06-15",
      "start_time": "09:00:00",
      "end_time": "09:30:00",
      "is_booked": false
    },
    {
      "id": "uuid",
      "date": "2023-06-15",
      "start_time": "09:30:00",
      "end_time": "10:00:00",
      "is_booked": true
    }
  ],
  "message": "Time slots retrieved successfully",
  "errors": []
}
```

#### Book Appointment

```
POST /appointments
```

**Request Body:**

```json
{
  "doctor_id": "uuid",
  "time_slot_id": "uuid",
  "type": "video",
  "symptoms": "Chest pain and shortness of breath",
  "notes": "Experiencing symptoms for the past week"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "doctor": {
      "id": "uuid",
      "name": "Dr. Jane Smith",
      "profile_picture": "url_to_image"
    },
    "patient": {
      "id": "uuid",
      "name": "John Doe",
      "profile_picture": "url_to_image"
    },
    "date": "2023-06-15",
    "start_time": "09:00:00",
    "end_time": "09:30:00",
    "type": "video",
    "status": "scheduled",
    "symptoms": "Chest pain and shortness of breath",
    "notes": "Experiencing symptoms for the past week",
    "fee": 60.00,
    "payment_status": "pending",
    "payment_url": "url_to_payment_gateway",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Appointment booked successfully",
  "errors": []
}
```

#### Get Appointments

```
GET /appointments
```

**Query Parameters:**

- `status`: Filter by status (scheduled, confirmed, completed, cancelled, no-show)
- `type`: Filter by type (video, chat, in-person)
- `from_date`: Filter from date (YYYY-MM-DD)
- `to_date`: Filter to date (YYYY-MM-DD)
- `page`: Page number for pagination
- `per_page`: Items per page

**Response:**

```json
{
  "success": true,
  "data": {
    "appointments": [
      {
        "id": "uuid",
        "doctor": {
          "id": "uuid",
          "name": "Dr. Jane Smith",
          "profile_picture": "url_to_image",
          "specialization": "Cardiology"
        },
        "date": "2023-06-15",
        "start_time": "09:00:00",
        "end_time": "09:30:00",
        "type": "video",
        "status": "confirmed",
        "fee": 60.00,
        "payment_status": "completed",
        "created_at": "timestamp",
        "updated_at": "timestamp"
      }
    ],
    "pagination": {
      "total": 20,
      "per_page": 10,
      "current_page": 1,
      "last_page": 2,
      "from": 1,
      "to": 10
    }
  },
  "message": "Appointments retrieved successfully",
  "errors": []
}
```

#### Get Appointment Details

```
GET /appointments/{appointment_id}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "doctor": {
      "id": "uuid",
      "name": "Dr. Jane Smith",
      "profile_picture": "url_to_image",
      "specialization": "Cardiology",
      "phone": "+1234567890",
      "email": "dr.jane@example.com"
    },
    "patient": {
      "id": "uuid",
      "name": "John Doe",
      "profile_picture": "url_to_image",
      "age": 30,
      "gender": "male",
      "phone": "+1987654321",
      "email": "john.doe@example.com"
    },
    "date": "2023-06-15",
    "start_time": "09:00:00",
    "end_time": "09:30:00",
    "type": "video",
    "status": "confirmed",
    "symptoms": "Chest pain and shortness of breath",
    "notes": "Experiencing symptoms for the past week",
    "fee": 60.00,
    "payment": {
      "id": "uuid",
      "amount": 60.00,
      "currency": "USD",
      "payment_method": "card",
      "payment_status": "completed",
      "transaction_id": "txn_12345",
      "created_at": "timestamp"
    },
    "prescription": {
      "id": "uuid",
      "created_at": "timestamp"
    },
    "chat": {
      "id": "uuid",
      "status": "active"
    },
    "video_call_url": "url_to_video_call",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Appointment details retrieved successfully",
  "errors": []
}
```

#### Cancel Appointment

```
POST /appointments/{appointment_id}/cancel
```

**Request Body:**

```json
{
  "cancellation_reason": "Unable to attend due to emergency"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "cancelled",
    "cancellation_reason": "Unable to attend due to emergency",
    "cancelled_by": "patient",
    "updated_at": "timestamp"
  },
  "message": "Appointment cancelled successfully",
  "errors": []
}
```

#### Reschedule Appointment

```
POST /appointments/{appointment_id}/reschedule
```

**Request Body:**

```json
{
  "time_slot_id": "uuid"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "date": "2023-06-16",
    "start_time": "10:00:00",
    "end_time": "10:30:00",
    "updated_at": "timestamp"
  },
  "message": "Appointment rescheduled successfully",
  "errors": []
}
```

### Payments

#### Create Payment

```
POST /payments
```

**Request Body:**

```json
{
  "appointment_id": "uuid",
  "payment_method": "card",
  "payment_token": "token_from_payment_gateway"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "appointment_id": "uuid",
    "amount": 60.00,
    "currency": "USD",
    "payment_method": "card",
    "payment_status": "completed",
    "transaction_id": "txn_12345",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Payment processed successfully",
  "errors": []
}
```

#### Get Payment History

```
GET /payments
```

**Query Parameters:**

- `status`: Filter by status (pending, completed, failed, refunded)
- `from_date`: Filter from date (YYYY-MM-DD)
- `to_date`: Filter to date (YYYY-MM-DD)
- `page`: Page number for pagination
- `per_page`: Items per page

**Response:**

```json
{
  "success": true,
  "data": {
    "payments": [
      {
        "id": "uuid",
        "appointment": {
          "id": "uuid",
          "doctor": {
            "id": "uuid",
            "name": "Dr. Jane Smith"
          },
          "date": "2023-06-15",
          "start_time": "09:00:00"
        },
        "amount": 60.00,
        "currency": "USD",
        "payment_method": "card",
        "payment_status": "completed",
        "transaction_id": "txn_12345",
        "created_at": "timestamp"
      }
    ],
    "pagination": {
      "total": 15,
      "per_page": 10,
      "current_page": 1,
      "last_page": 2,
      "from": 1,
      "to": 10
    }
  },
  "message": "Payment history retrieved successfully",
  "errors": []
}
```

#### Get Payment Details

```
GET /payments/{payment_id}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "appointment": {
      "id": "uuid",
      "doctor": {
        "id": "uuid",
        "name": "Dr. Jane Smith",
        "specialization": "Cardiology"
      },
      "patient": {
        "id": "uuid",
        "name": "John Doe"
      },
      "date": "2023-06-15",
      "start_time": "09:00:00",
      "type": "video"
    },
    "amount": 60.00,
    "currency": "USD",
    "payment_method": "card",
    "payment_status": "completed",
    "transaction_id": "txn_12345",
    "refund_amount": null,
    "refund_reason": null,
    "refund_date": null,
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Payment details retrieved successfully",
  "errors": []
}
```

### Prescriptions

#### Create Prescription (Doctor Only)

```
POST /prescriptions
```

**Request Body:**

```json
{
  "appointment_id": "uuid",
  "diagnosis": "Hypertension",
  "notes": "Patient should monitor blood pressure regularly",
  "advice": "Reduce salt intake and exercise regularly",
  "follow_up_date": "2023-07-15",
  "medicines": [
    {
      "name": "Lisinopril",
      "dosage": "10mg",
      "frequency": "Once daily",
      "duration": "30 days",
      "instructions": "Take in the morning"
    }
  ],
  "tests": [
    {
      "name": "Complete Blood Count",
      "description": "To check blood cell levels",
      "instructions": "Fasting not required"
    }
  ]
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "appointment_id": "uuid",
    "patient_id": "uuid",
    "doctor_id": "uuid",
    "diagnosis": "Hypertension",
    "notes": "Patient should monitor blood pressure regularly",
    "advice": "Reduce salt intake and exercise regularly",
    "follow_up_date": "2023-07-15",
    "medicines": [
      {
        "id": "uuid",
        "name": "Lisinopril",
        "dosage": "10mg",
        "frequency": "Once daily",
        "duration": "30 days",
        "instructions": "Take in the morning"
      }
    ],
    "tests": [
      {
        "id": "uuid",
        "name": "Complete Blood Count",
        "description": "To check blood cell levels",
        "instructions": "Fasting not required"
      }
    ],
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Prescription created successfully",
  "errors": []
}
```

#### Get Prescriptions

```
GET /prescriptions
```

**Query Parameters:**

- `from_date`: Filter from date (YYYY-MM-DD)
- `to_date`: Filter to date (YYYY-MM-DD)
- `page`: Page number for pagination
- `per_page`: Items per page

**Response:**

```json
{
  "success": true,
  "data": {
    "prescriptions": [
      {
        "id": "uuid",
        "appointment": {
          "id": "uuid",
          "date": "2023-06-15"
        },
        "doctor": {
          "id": "uuid",
          "name": "Dr. Jane Smith",
          "specialization": "Cardiology"
        },
        "diagnosis": "Hypertension",
        "created_at": "timestamp"
      }
    ],
    "pagination": {
      "total": 8,
      "per_page": 10,
      "current_page": 1,
      "last_page": 1,
      "from": 1,
      "to": 8
    }
  },
  "message": "Prescriptions retrieved successfully",
  "errors": []
}
```

#### Get Prescription Details

```
GET /prescriptions/{prescription_id}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "appointment": {
      "id": "uuid",
      "date": "2023-06-15",
      "start_time": "09:00:00",
      "type": "video"
    },
    "patient": {
      "id": "uuid",
      "name": "John Doe",
      "age": 30,
      "gender": "male"
    },
    "doctor": {
      "id": "uuid",
      "name": "Dr. Jane Smith",
      "specialization": "Cardiology",
      "registration_number": "REG67890"
    },
    "diagnosis": "Hypertension",
    "notes": "Patient should monitor blood pressure regularly",
    "advice": "Reduce salt intake and exercise regularly",
    "follow_up_date": "2023-07-15",
    "medicines": [
      {
        "id": "uuid",
        "name": "Lisinopril",
        "dosage": "10mg",
        "frequency": "Once daily",
        "duration": "30 days",
        "instructions": "Take in the morning"
      }
    ],
    "tests": [
      {
        "id": "uuid",
        "name": "Complete Blood Count",
        "description": "To check blood cell levels",
        "instructions": "Fasting not required"
      }
    ],
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Prescription details retrieved successfully",
  "errors": []
}
```

### Medical Records

#### Upload Medical Record

```
POST /medical-records
```

**Request Body:**
Form data with:
- `record_type`: Type of medical record
- `title`: Record title
- `description`: Record description
- `date`: Date of record (YYYY-MM-DD)
- `file`: File to upload

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "patient_id": "uuid",
    "record_type": "Lab Report",
    "title": "Blood Test Results",
    "description": "Annual checkup blood work",
    "date": "2023-05-10",
    "file_url": "url_to_file",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Medical record uploaded successfully",
  "errors": []
}
```

#### Get Medical Records

```
GET /medical-records
```

**Query Parameters:**

- `record_type`: Filter by record type
- `from_date`: Filter from date (YYYY-MM-DD)
- `to_date`: Filter to date (YYYY-MM-DD)
- `page`: Page number for pagination
- `per_page`: Items per page

**Response:**

```json
{
  "success": true,
  "data": {
    "records": [
      {
        "id": "uuid",
        "record_type": "Lab Report",
        "title": "Blood Test Results",
        "description": "Annual checkup blood work",
        "date": "2023-05-10",
        "file_url": "url_to_file",
        "created_at": "timestamp"
      }
    ],
    "pagination": {
      "total": 12,
      "per_page": 10,
      "current_page": 1,
      "last_page": 2,
      "from": 1,
      "to": 10
    }
  },
  "message": "Medical records retrieved successfully",
  "errors": []
}
```

#### Delete Medical Record

```
DELETE /medical-records/{record_id}
```

**Response:**

```json
{
  "success": true,
  "data": null,
  "message": "Medical record deleted successfully",
  "errors": []
}
```

### Chat

#### Get Chat Messages

```
GET /chats/{chat_id}/messages
```

**Query Parameters:**

- `before`: Get messages before this timestamp
- `limit`: Number of messages to retrieve

**Response:**

```json
{
  "success": true,
  "data": {
    "chat_id": "uuid",
    "messages": [
      {
        "id": "uuid",
        "sender": {
          "id": "uuid",
          "name": "John Doe",
          "profile_picture": "url_to_image",
          "role": "patient"
        },
        "message_type": "text",
        "content": "Hello doctor, I have a question about my medication",
        "file_url": null,
        "is_read": true,
        "read_at": "timestamp",
        "created_at": "timestamp"
      },
      {
        "id": "uuid",
        "sender": {
          "id": "uuid",
          "name": "Dr. Jane Smith",
          "profile_picture": "url_to_image",
          "role": "doctor"
        },
        "message_type": "text",
        "content": "Hello John, what would you like to know?",
        "file_url": null,
        "is_read": true,
        "read_at": "timestamp",
        "created_at": "timestamp"
      }
    ],
    "has_more": true
  },
  "message": "Chat messages retrieved successfully",
  "errors": []
}
```

#### Send Chat Message

```
POST /chats/{chat_id}/messages
```

**Request Body:**
For text message:

```json
{
  "message_type": "text",
  "content": "Thank you for the information, doctor"
}
```

For file message:
Form data with:
- `message_type`: "image" or "document"
- `file`: File to upload

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "sender": {
      "id": "uuid",
      "name": "John Doe",
      "profile_picture": "url_to_image",
      "role": "patient"
    },
    "message_type": "text",
    "content": "Thank you for the information, doctor",
    "file_url": null,
    "is_read": false,
    "created_at": "timestamp"
  },
  "message": "Message sent successfully",
  "errors": []
}
```

#### Mark Messages as Read

```
POST /chats/{chat_id}/read
```

**Request Body:**

```json
{
  "message_ids": ["uuid1", "uuid2"]
}
```

**Response:**

```json
{
  "success": true,
  "data": null,
  "message": "Messages marked as read",
  "errors": []
}
```

### Video Call

#### Generate Video Call Token

```
POST /appointments/{appointment_id}/video-call/token
```

**Response:**

```json
{
  "success": true,
  "data": {
    "token": "video_call_token",
    "room": "room_name",
    "expires_at": "timestamp"
  },
  "message": "Video call token generated successfully",
  "errors": []
}
```

### Reviews

#### Submit Review

```
POST /doctors/{doctor_id}/reviews
```

**Request Body:**

```json
{
  "appointment_id": "uuid",
  "rating": 5,
  "review": "Excellent doctor, very thorough and caring",
  "is_anonymous": false
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "appointment_id": "uuid",
    "patient_id": "uuid",
    "doctor_id": "uuid",
    "rating": 5,
    "review": "Excellent doctor, very thorough and caring",
    "is_anonymous": false,
    "is_verified": true,
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Review submitted successfully",
  "errors": []
}
```

#### Get Doctor Reviews

```
GET /doctors/{doctor_id}/reviews
```

**Query Parameters:**

- `rating`: Filter by rating (1-5)
- `page`: Page number for pagination
- `per_page`: Items per page

**Response:**

```json
{
  "success": true,
  "data": {
    "reviews": [
      {
        "id": "uuid",
        "patient": {
          "id": "uuid",
          "name": "John Doe",
          "profile_picture": "url_to_image"
        },
        "rating": 5,
        "review": "Excellent doctor, very thorough and caring",
        "is_anonymous": false,
        "created_at": "timestamp"
      }
    ],
    "pagination": {
      "total": 45,
      "per_page": 10,
      "current_page": 1,
      "last_page": 5,
      "from": 1,
      "to": 10
    },
    "summary": {
      "average_rating": 4.8,
      "total_reviews": 45,
      "rating_breakdown": {
        "5": 35,
        "4": 8,
        "3": 2,
        "2": 0,
        "1": 0
      }
    }
  },
  "message": "Reviews retrieved successfully",
  "errors": []
}
```

### Notifications

#### Get Notifications

```
GET /notifications
```

**Query Parameters:**

- `is_read`: Filter by read status (true/false)
- `page`: Page number for pagination
- `per_page`: Items per page

**Response:**

```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "type": "appointment_reminder",
        "title": "Upcoming Appointment",
        "message": "You have an appointment with Dr. Jane Smith tomorrow at 9:00 AM",
        "data": {
          "appointment_id": "uuid"
        },
        "is_read": false,
        "created_at": "timestamp"
      }
    ],
    "pagination": {
      "total": 25,
      "per_page": 10,
      "current_page": 1,
      "last_page": 3,
      "from": 1,
      "to": 10
    },
    "unread_count": 5
  },
  "message": "Notifications retrieved successfully",
  "errors": []
}
```

#### Mark Notifications as Read

```
POST /notifications/read
```

**Request Body:**

```json
{
  "notification_ids": ["uuid1", "uuid2"]
}
```

**Response:**

```json
{
  "success": true,
  "data": null,
  "message": "Notifications marked as read",
  "errors": []
}
```

### Disputes

#### Create Dispute

```
POST /disputes
```

**Request Body:**

```json
{
  "appointment_id": "uuid",
  "payment_id": "uuid",
  "reason": "service_quality",
  "description": "The doctor was 20 minutes late for the appointment"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "appointment_id": "uuid",
    "payment_id": "uuid",
    "raised_by": "uuid",
    "against": "uuid",
    "reason": "service_quality",
    "description": "The doctor was 20 minutes late for the appointment",
    "status": "pending",
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Dispute created successfully",
  "errors": []
}
```

#### Get Disputes

```
GET /disputes
```

**Query Parameters:**

- `status`: Filter by status (pending, in_progress, resolved, rejected)
- `page`: Page number for pagination
- `per_page`: Items per page

**Response:**

```json
{
  "success": true,
  "data": {
    "disputes": [
      {
        "id": "uuid",
        "appointment": {
          "id": "uuid",
          "date": "2023-06-15"
        },
        "reason": "service_quality",
        "status": "pending",
        "created_at": "timestamp"
      }
    ],
    "pagination": {
      "total": 3,
      "per_page": 10,
      "current_page": 1,
      "last_page": 1,
      "from": 1,
      "to": 3
    }
  },
  "message": "Disputes retrieved successfully",
  "errors": []
}
```

#### Get Dispute Details

```
GET /disputes/{dispute_id}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "appointment": {
      "id": "uuid",
      "date": "2023-06-15",
      "doctor": {
        "id": "uuid",
        "name": "Dr. Jane Smith"
      },
      "patient": {
        "id": "uuid",
        "name": "John Doe"
      }
    },
    "payment": {
      "id": "uuid",
      "amount": 60.00,
      "payment_status": "completed"
    },
    "raised_by": {
      "id": "uuid",
      "name": "John Doe",
      "role": "patient"
    },
    "against": {
      "id": "uuid",
      "name": "Dr. Jane Smith",
      "role": "doctor"
    },
    "reason": "service_quality",
    "description": "The doctor was 20 minutes late for the appointment",
    "status": "pending",
    "resolution": null,
    "resolved_by": null,
    "resolved_at": null,
    "messages": [
      {
        "id": "uuid",
        "sender": {
          "id": "uuid",
          "name": "John Doe",
          "role": "patient"
        },
        "message": "I would like a partial refund for the delayed appointment",
        "file_url": null,
        "created_at": "timestamp"
      }
    ],
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Dispute details retrieved successfully",
  "errors": []
}
```

#### Add Dispute Message

```
POST /disputes/{dispute_id}/messages
```

**Request Body:**
For text message:

```json
{
  "message": "I apologize for the delay, there was an emergency with another patient"
}
```

For file message:
Form data with:
- `message`: Message text
- `file`: File to upload

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "sender": {
      "id": "uuid",
      "name": "Dr. Jane Smith",
      "role": "doctor"
    },
    "message": "I apologize for the delay, there was an emergency with another patient",
    "file_url": null,
    "created_at": "timestamp"
  },
  "message": "Message added successfully",
  "errors": []
}
```

### Admin Endpoints

#### Admin Dashboard

```
GET /admin/dashboard
```

**Response:**

```json
{
  "success": true,
  "data": {
    "total_users": 1250,
    "total_doctors": 150,
    "total_patients": 1100,
    "pending_doctor_approvals": 15,
    "total_appointments": 3500,
    "appointments_today": 120,
    "total_revenue": 175000.00,
    "revenue_this_month": 25000.00,
    "pending_disputes": 8,
    "user_growth": [
      {"month": "Jan", "count": 50},
      {"month": "Feb", "count": 75},
      {"month": "Mar", "count": 100}
    ],
    "appointment_stats": [
      {"month": "Jan", "count": 300},
      {"month": "Feb", "count": 450},
      {"month": "Mar", "count": 600}
    ],
    "revenue_stats": [
      {"month": "Jan", "amount": 15000.00},
      {"month": "Feb", "amount": 22500.00},
      {"month": "Mar", "amount": 30000.00}
    ]
  },
  "message": "Dashboard data retrieved successfully",
  "errors": []
}
```

#### Manage Doctor Approvals

```
GET /admin/doctor-approvals
```

**Query Parameters:**

- `status`: Filter by status (pending, approved, rejected)
- `search`: Search by doctor name or email
- `page`: Page number for pagination
- `per_page`: Items per page

**Response:**

```json
{
  "success": true,
  "data": {
    "doctor_approvals": [
      {
        "id": "uuid",
        "user": {
          "id": "uuid",
          "name": "Dr. John Smith",
          "email": "john.smith@example.com",
          "phone": "+1234567890",
          "profile_picture": "url_to_image"
        },
        "specialization": {
          "id": "uuid",
          "name": "Cardiology"
        },
        "license_number": "MED12345",
        "registration_number": "REG67890",
        "years_of_experience": 10,
        "is_approved": false,
        "created_at": "timestamp"
      }
    ],
    "pagination": {
      "total": 15,
      "per_page": 10,
      "current_page": 1,
      "last_page": 2,
      "from": 1,
      "to": 10
    }
  },
  "message": "Doctor approvals retrieved successfully",
  "errors": []
}
```

```
GET /admin/doctor-approvals/{doctor_id}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user": {
      "id": "uuid",
      "name": "Dr. John Smith",
      "email": "john.smith@example.com",
      "phone": "+1234567890",
      "profile_picture": "url_to_image",
      "created_at": "timestamp"
    },
    "specialization": {
      "id": "uuid",
      "name": "Cardiology"
    },
    "license_number": "MED12345",
    "registration_number": "REG67890",
    "years_of_experience": 10,
    "consultation_fee": 50.00,
    "about": "Experienced cardiologist with 10 years of practice",
    "address": "456 Medical Plaza",
    "city": "Boston",
    "state": "MA",
    "country": "USA",
    "postal_code": "02108",
    "is_approved": false,
    "approval_date": null,
    "rejection_reason": null,
    "qualifications": [
      {
        "id": "uuid",
        "degree": "MD",
        "institution": "Harvard Medical School",
        "year": 2010
      }
    ],
    "services": [
      {
        "id": "uuid",
        "name": "Cardiac Consultation",
        "description": "General heart checkup"
      }
    ],
    "languages": [
      {
        "id": "uuid",
        "language": "English",
        "proficiency": "native"
      }
    ],
    "created_at": "timestamp",
    "updated_at": "timestamp"
  },
  "message": "Doctor approval details retrieved successfully",
  "errors": []
}
```

```
POST /admin/doctor-approvals/{doctor_id}/approve
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "is_approved": true,
    "approval_date": "timestamp",
    "rejection_reason": null
  },
  "message": "Doctor approved successfully",
  "errors": []
}
```

```
POST /admin/doctor-approvals/{doctor_id}/reject
```

**Request Body:**

```json
{
  "rejection_reason": "Invalid license number provided"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "is_approved": false,
    "approval_date": null,
    "rejection_reason": "Invalid license number provided"
  },
  "message": "Doctor rejected successfully",
  "errors": []
}
```

#### Manage Transactions

```
GET /admin/transactions
```

**Query Parameters:**

- `status`: Filter by status (pending, completed, failed, refunded)
- `from_date`: Filter from date (YYYY-MM-DD)
- `to_date`: Filter to date (YYYY-MM-DD)
- `search`: Search by patient or doctor name
- `page`: Page number for pagination
- `per_page`: Items per page

**Response:**

```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": "uuid",
        "appointment": {
          "id": "uuid",
          "date": "2023-06-15"
        },
        "patient": {
          "id": "uuid",
          "name": "John Doe"
        },
        "doctor": {
          "id": "uuid",
          "name": "Dr. Jane Smith"
        },
        "amount": 60.00,
        "currency": "USD",
        "payment_method": "card",
        "payment_status": "completed",
        "transaction_id": "txn_12345",
        "created_at": "timestamp"
      }
    ],
    "pagination": {
      "total": 500,
      "per_page": 10,
      "current_page": 1,
      "last_page": 50,
      "from": 1,
      "to": 10
    }
  },
  "message": "Transactions retrieved successfully",
  "errors": []
}
```

```
POST /admin/transactions/{transaction_id}/refund
```

**Request Body:**

```json
{
  "refund_amount": 60.00,
  "refund_reason": "Service not provided"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "payment_status": "refunded",
    "refund_amount": 60.00,
    "refund_reason": "Service not provided",
    "refund_date": "timestamp"
  },
  "message": "Payment refunded successfully",
  "errors": []
}
```

#### Manage Disputes

```
GET /admin/disputes
```

**Query Parameters:**

- `status`: Filter by status (pending, in_progress, resolved, rejected)
- `from_date`: Filter from date (YYYY-MM-DD)
- `to_date`: Filter to date (YYYY-MM-DD)
- `search`: Search by patient or doctor name
- `page`: Page number for pagination
- `per_page`: Items per page

**Response:**

```json
{
  "success": true,
  "data": {
    "disputes": [
      {
        "id": "uuid",
        "appointment": {
          "id": "uuid",
          "date": "2023-06-15"
        },
        "patient": {
          "id": "uuid",
          "name": "John Doe"
        },
        "doctor": {
          "id": "uuid",
          "name": "Dr. Jane Smith"
        },
        "reason": "service_quality",
        "status": "pending",
        "created_at": "timestamp"
      }
    ],
    "pagination": {
      "total": 25,
      "per_page": 10,
      "current_page": 1,
      "last_page": 3,
      "from": 1,
      "to": 10
    }
  },
  "message": "Disputes retrieved successfully",
  "errors": []
}
```

```
POST /admin/disputes/{dispute_id}/resolve
```

**Request Body:**

```json
{
  "resolution": "After reviewing the case, a partial refund is approved",
  "refund_amount": 30.00
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "resolved",
    "resolution": "After reviewing the case, a partial refund is approved",
    "resolved_by": "uuid",
    "resolved_at": "timestamp",
    "payment": {
      "id": "uuid",
      "payment_status": "refunded",
      "refund_amount": 30.00,
      "refund_reason": "Dispute resolution",
      "refund_date": "timestamp"
    }
  },
  "message": "Dispute resolved successfully",
  "errors": []
}
```

```
POST /admin/disputes/{dispute_id}/reject
```

**Request Body:**

```json
{
  "resolution": "After reviewing the case, the dispute is rejected as the service was provided as agreed"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "status": "rejected",
    "resolution": "After reviewing the case, the dispute is rejected as the service was provided as agreed",
    "resolved_by": "uuid",
    "resolved_at": "timestamp"
  },
  "message": "Dispute rejected successfully",
  "errors": []
}
```

## WebSocket API

### Connection

```
wss://api.doctorconsultation.com/ws?token={jwt_token}
```

### Events

#### Chat Messages

**New Message Event:**

```json
{
  "event": "chat.new_message",
  "data": {
    "chat_id": "uuid",
    "message": {
      "id": "uuid",
      "sender": {
        "id": "uuid",
        "name": "John Doe",
        "profile_picture": "url_to_image",
        "role": "patient"
      },
      "message_type": "text",
      "content": "Hello doctor, I have a question",
      "file_url": null,
      "is_read": false,
      "created_at": "timestamp"
    }
  }
}
```

**Message Read Event:**

```json
{
  "event": "chat.message_read",
  "data": {
    "chat_id": "uuid",
    "message_ids": ["uuid1", "uuid2"],
    "read_by": "uuid",
    "read_at": "timestamp"
  }
}
```

**Typing Indicator Event:**

```json
{
  "event": "chat.typing",
  "data": {
    "chat_id": "uuid",
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "role": "patient"
    },
    "is_typing": true
  }
}
```

#### Video Call

**Call Started Event:**

```json
{
  "event": "call.started",
  "data": {
    "appointment_id": "uuid",
    "call_id": "uuid",
    "started_by": {
      "id": "uuid",
      "name": "Dr. Jane Smith",
      "role": "doctor"
    },
    "token": "video_call_token",
    "room": "room_name",
    "started_at": "timestamp"
  }
}
```

**Call Ended Event:**

```json
{
  "event": "call.ended",
  "data": {
    "appointment_id": "uuid",
    "call_id": "uuid",
    "ended_by": {
      "id": "uuid",
      "name": "Dr. Jane Smith",
      "role": "doctor"
    },
    "duration": 1800,
    "ended_at": "timestamp"
  }
}
```

#### Notifications

**New Notification Event:**

```json
{
  "event": "notification.new",
  "data": {
    "id": "uuid",
    "type": "appointment_reminder",
    "title": "Upcoming Appointment",
    "message": "You have an appointment with Dr. Jane Smith tomorrow at 9:00 AM",
    "data": {
      "appointment_id": "uuid"
    },
    "created_at": "timestamp"
  }
}
```

## Error Handling

### Validation Errors

```json
{
  "success": false,
  "data": null,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    },
    {
      "field": "password",
      "message": "Password must be at least 8 characters"
    }
  ]
}
```

### Authentication Errors

```json
{
  "success": false,
  "data": null,
  "message": "Unauthorized",
  "errors": ["Invalid credentials"]
}
```

### Resource Not Found

```json
{
  "success": false,
  "data": null,
  "message": "Resource not found",
  "errors": ["The requested resource could not be found"]
}
```

### Server Error

```json
{
  "success": false,
  "data": null,
  "message": "Server error",
  "errors": ["An unexpected error occurred"]
}
```

## Rate Limiting

The API implements rate limiting to prevent abuse. The current limits are:

- 60 requests per minute for authenticated users
- 20 requests per minute for unauthenticated users

When the rate limit is exceeded, the API will return a 429 Too Many Requests response:

```json
{
  "success": false,
  "data": null,
  "message": "Too many requests",
  "errors": ["Rate limit exceeded. Please try again in 30 seconds"],
  "retry_after": 30
}
```

## Versioning

The API uses versioning in the URL path (e.g., `/v1/users`). When breaking changes are introduced, a new version will be released, and the previous version will be maintained for a deprecation period.

## Pagination

All list endpoints support pagination with the following query parameters:

- `page`: Page number (default: 1)
- `per_page`: Items per page (default: 10, max: 100)

The response includes pagination metadata:

```json
{
  "pagination": {
    "total": 100,
    "per_page": 10,
    "current_page": 1,
    "last_page": 10,
    "from": 1,
    "to": 10
  }
}
```

## Sorting

Many list endpoints support sorting with the following query parameters:

- `sort_by`: Field to sort by
- `sort_order`: Sort order (asc or desc, default: asc)

## Filtering

Endpoints that support filtering have specific query parameters documented in their respective sections.

## CORS

The API supports Cross-Origin Resource Sharing (CORS) for all origins.

## Security

- All API requests must use HTTPS
- Authentication is handled via JWT tokens
- Passwords are hashed using bcrypt
- API keys and sensitive data are encrypted at rest
- Regular security audits are performed

## Support

For API support, please contact:

- Email: api-support@doctorconsultation.com
- Documentation: https://docs.doctorconsultation.com