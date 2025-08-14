# Doctor Consultation App - Database Schema

This document outlines the database schema for the Doctor Consultation App using Supabase/Firebase.

## Authentication

We'll use Supabase/Firebase Authentication for user management with the following providers:
- Email/Password
- Phone Number
- Google
- Facebook
- Apple

## Database Tables

### users
Stores basic user information for both patients and doctors.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| email | string | User's email address |
| phone | string | User's phone number |
| name | string | User's full name |
| role | string | 'patient', 'doctor', or 'admin' |
| profile_picture | string | URL to profile picture |
| created_at | timestamp | Account creation timestamp |
| updated_at | timestamp | Last update timestamp |
| last_login | timestamp | Last login timestamp |
| is_verified | boolean | Email verification status |
| is_active | boolean | Account active status |
| fcm_token | string | Firebase Cloud Messaging token for notifications |

### patient_profiles
Extended information for patients.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, references users.id |
| age | integer | Patient's age |
| gender | string | Patient's gender |
| blood_group | string | Patient's blood group |
| height | float | Height in cm |
| weight | float | Weight in kg |
| allergies | text[] | List of allergies |
| chronic_diseases | text[] | List of chronic diseases |
| emergency_contact_name | string | Emergency contact name |
| emergency_contact_phone | string | Emergency contact phone |
| address | text | Patient's address |
| city | string | Patient's city |
| state | string | Patient's state/province |
| country | string | Patient's country |
| postal_code | string | Patient's postal/zip code |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### doctor_profiles
Extended information for doctors.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, references users.id |
| specialization_id | uuid | References specializations.id |
| license_number | string | Medical license number |
| registration_number | string | Medical registration number |
| years_of_experience | integer | Years of professional experience |
| consultation_fee | decimal | Fee per consultation |
| about | text | Doctor's bio/description |
| address | text | Clinic/office address |
| city | string | City of practice |
| state | string | State/province of practice |
| country | string | Country of practice |
| postal_code | string | Postal/zip code |
| is_approved | boolean | Approval status by admin |
| approval_date | timestamp | Date of approval |
| rejection_reason | text | Reason if rejected |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### specializations
Medical specializations for doctors.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| name | string | Specialization name |
| description | text | Description of specialization |
| icon | string | Icon URL for the specialization |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### doctor_qualifications
Educational qualifications of doctors.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| doctor_id | uuid | References doctor_profiles.id |
| degree | string | Degree name |
| institution | string | Institution name |
| year | integer | Year of completion |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### doctor_services
Services offered by doctors.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| doctor_id | uuid | References doctor_profiles.id |
| name | string | Service name |
| description | text | Service description |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### doctor_languages
Languages spoken by doctors.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| doctor_id | uuid | References doctor_profiles.id |
| language | string | Language name |
| proficiency | string | 'basic', 'intermediate', 'fluent', or 'native' |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### doctor_availability
Regular weekly availability of doctors.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| doctor_id | uuid | References doctor_profiles.id |
| day_of_week | integer | 0-6 (Sunday-Saturday) |
| start_time | time | Start time |
| end_time | time | End time |
| is_available | boolean | Availability status |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### doctor_special_dates
Special dates (holidays, extra availability) for doctors.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| doctor_id | uuid | References doctor_profiles.id |
| date | date | The special date |
| is_available | boolean | Availability status |
| reason | text | Reason for special date |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### time_slots
Time slots for appointments.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| doctor_id | uuid | References doctor_profiles.id |
| date | date | Date of the slot |
| start_time | time | Start time |
| end_time | time | End time |
| is_booked | boolean | Booking status |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### appointments
Appointments between patients and doctors.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| patient_id | uuid | References users.id (patient) |
| doctor_id | uuid | References users.id (doctor) |
| time_slot_id | uuid | References time_slots.id |
| date | date | Appointment date |
| start_time | time | Start time |
| end_time | time | End time |
| type | string | 'video', 'chat', or 'in-person' |
| status | string | 'scheduled', 'confirmed', 'completed', 'cancelled', 'no-show' |
| cancellation_reason | text | Reason if cancelled |
| cancelled_by | uuid | References users.id of canceller |
| symptoms | text | Patient's symptoms |
| notes | text | Additional notes |
| fee | decimal | Consultation fee |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### medical_records
Patient medical records.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| patient_id | uuid | References users.id (patient) |
| record_type | string | Type of medical record |
| title | string | Record title |
| description | text | Record description |
| date | date | Date of record |
| file_url | string | URL to uploaded file |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### prescriptions
Prescriptions issued by doctors.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| appointment_id | uuid | References appointments.id |
| patient_id | uuid | References users.id (patient) |
| doctor_id | uuid | References users.id (doctor) |
| diagnosis | text | Doctor's diagnosis |
| notes | text | Additional notes |
| advice | text | Doctor's advice |
| follow_up_date | date | Recommended follow-up date |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### prescription_medicines
Medicines in prescriptions.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| prescription_id | uuid | References prescriptions.id |
| name | string | Medicine name |
| dosage | string | Dosage information |
| frequency | string | Frequency of intake |
| duration | string | Duration of medication |
| instructions | text | Special instructions |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### prescription_tests
Medical tests in prescriptions.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| prescription_id | uuid | References prescriptions.id |
| name | string | Test name |
| description | text | Test description |
| instructions | text | Special instructions |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### payments
Payment transactions.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| appointment_id | uuid | References appointments.id |
| patient_id | uuid | References users.id (patient) |
| doctor_id | uuid | References users.id (doctor) |
| amount | decimal | Payment amount |
| currency | string | Currency code |
| payment_method | string | 'card', 'upi', 'net_banking', 'wallet' |
| payment_status | string | 'pending', 'completed', 'failed', 'refunded' |
| transaction_id | string | Payment gateway transaction ID |
| refund_amount | decimal | Refunded amount (if applicable) |
| refund_reason | text | Reason for refund |
| refund_date | timestamp | Date of refund |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### reviews
Doctor reviews by patients.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| appointment_id | uuid | References appointments.id |
| patient_id | uuid | References users.id (patient) |
| doctor_id | uuid | References users.id (doctor) |
| rating | integer | Rating (1-5) |
| review | text | Review text |
| is_anonymous | boolean | Anonymous review flag |
| is_verified | boolean | Verified appointment flag |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### chats
Chat sessions between patients and doctors.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| appointment_id | uuid | References appointments.id |
| patient_id | uuid | References users.id (patient) |
| doctor_id | uuid | References users.id (doctor) |
| status | string | 'active', 'closed' |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### chat_messages
Messages in chat sessions.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| chat_id | uuid | References chats.id |
| sender_id | uuid | References users.id |
| message_type | string | 'text', 'image', 'document' |
| content | text | Message content |
| file_url | string | URL to attached file |
| is_read | boolean | Read status |
| read_at | timestamp | Time when message was read |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### disputes
Disputes raised by patients or doctors.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| appointment_id | uuid | References appointments.id |
| payment_id | uuid | References payments.id |
| raised_by | uuid | References users.id |
| against | uuid | References users.id |
| reason | string | Dispute reason |
| description | text | Detailed description |
| status | string | 'pending', 'in_progress', 'resolved', 'rejected' |
| resolution | text | Resolution details |
| resolved_by | uuid | References users.id (admin) |
| resolved_at | timestamp | Resolution timestamp |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### dispute_messages
Messages in dispute threads.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| dispute_id | uuid | References disputes.id |
| sender_id | uuid | References users.id |
| message | text | Message content |
| file_url | string | URL to attached file |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

### notifications
User notifications.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key, auto-generated |
| user_id | uuid | References users.id |
| type | string | Notification type |
| title | string | Notification title |
| message | text | Notification message |
| data | jsonb | Additional data |
| is_read | boolean | Read status |
| read_at | timestamp | Time when notification was read |
| created_at | timestamp | Record creation timestamp |
| updated_at | timestamp | Last update timestamp |

## Indexes

- users: email, phone, role
- doctor_profiles: specialization_id, is_approved
- appointments: patient_id, doctor_id, date, status
- time_slots: doctor_id, date, is_booked
- payments: appointment_id, patient_id, doctor_id, payment_status
- reviews: doctor_id, patient_id
- chats: appointment_id, patient_id, doctor_id
- disputes: appointment_id, payment_id, status

## Relationships

- users (1) → patient_profiles (1)
- users (1) → doctor_profiles (1)
- specializations (1) → doctor_profiles (n)
- doctor_profiles (1) → doctor_qualifications (n)
- doctor_profiles (1) → doctor_services (n)
- doctor_profiles (1) → doctor_languages (n)
- doctor_profiles (1) → doctor_availability (n)
- doctor_profiles (1) → doctor_special_dates (n)
- doctor_profiles (1) → time_slots (n)
- users (1) → appointments (n) (as patient)
- users (1) → appointments (n) (as doctor)
- time_slots (1) → appointments (1)
- users (1) → medical_records (n)
- appointments (1) → prescriptions (1)
- prescriptions (1) → prescription_medicines (n)
- prescriptions (1) → prescription_tests (n)
- appointments (1) → payments (1)
- appointments (1) → reviews (1)
- appointments (1) → chats (1)
- chats (1) → chat_messages (n)
- appointments (1) → disputes (n)
- payments (1) → disputes (n)
- disputes (1) → dispute_messages (n)
- users (1) → notifications (n)

## Security Rules

### Row-Level Security (RLS) Policies

1. **users**
   - Users can read/update their own data
   - Admins can read/update all user data

2. **patient_profiles**
   - Patients can read/update their own profile
   - Doctors can read profiles of patients with appointments
   - Admins can read all profiles

3. **doctor_profiles**
   - Doctors can read/update their own profile
   - Patients can read approved doctor profiles
   - Admins can read/update all profiles

4. **appointments**
   - Patients can read/create/update their own appointments
   - Doctors can read/update appointments where they are the doctor
   - Admins can read/update all appointments

5. **prescriptions**
   - Patients can read their own prescriptions
   - Doctors can read/create/update prescriptions they created
   - Admins can read all prescriptions

6. **payments**
   - Patients can read their own payments
   - Doctors can read payments related to their appointments
   - Admins can read/update all payments

7. **chats**
   - Only participants (patient and doctor) can read/write to their chat
   - Admins can read all chats for moderation

8. **disputes**
   - Patients and doctors can read/create disputes related to their appointments
   - Only admins can update dispute status and resolution

## Functions and Triggers

1. **appointment_creation_trigger**
   - Updates time_slot to is_booked=true
   - Creates a chat session
   - Sends notifications to doctor and patient

2. **appointment_cancellation_trigger**
   - Updates time_slot to is_booked=false
   - Updates payment status if refund is needed
   - Sends notifications to affected parties

3. **payment_completion_trigger**
   - Updates appointment status to confirmed
   - Sends notifications to doctor and patient

4. **prescription_creation_trigger**
   - Sends notification to patient

5. **chat_message_trigger**
   - Sends push notification to recipient
   - Updates chat last_updated timestamp

6. **review_creation_trigger**
   - Updates doctor's average rating

7. **doctor_approval_trigger**
   - Sends notification to doctor
   - Makes doctor searchable in the app

## API Endpoints

The database will be accessed through secure API endpoints with proper authentication and authorization. The API will follow RESTful principles and include endpoints for all major entities and operations.

## Data Migration and Backup

- Regular database backups (daily)
- Point-in-time recovery capability
- Data migration scripts for version upgrades

## Notes

- All timestamps are in UTC
- All IDs are UUIDs for security and scalability
- Soft delete pattern used where appropriate (is_active flag)
- JSONB fields used for flexible data storage where needed