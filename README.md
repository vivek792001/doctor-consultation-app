# Doctor Consultation App

A comprehensive mobile application for doctor consultations, appointment booking, and telemedicine services built with React Native and Expo.

## Features

### For Patients

- **Doctor Discovery**: Browse and search for doctors by specialization, rating, availability, and more
- **Appointment Booking**: Schedule appointments with preferred doctors
- **Video/Chat Consultations**: Attend virtual consultations
- **Prescription Management**: View and download prescriptions
- **Medical Records**: Upload and manage medical records
- **Payment Processing**: Secure payment for consultations
- **Reviews & Ratings**: Rate and review doctors after consultations

### For Doctors

- **Profile Management**: Manage professional information, qualifications, and availability
- **Appointment Management**: View and manage upcoming appointments
- **Patient Consultations**: Conduct video/chat consultations
- **Prescription Creation**: Create and send digital prescriptions
- **Dashboard**: Track consultations, earnings, and patient statistics

### For Administrators

- **Doctor Approvals**: Review and approve doctor registrations
- **Transaction Management**: Monitor and manage payment transactions
- **Dispute Resolution**: Handle disputes between patients and doctors
- **Analytics Dashboard**: View platform statistics and metrics

## Tech Stack

### Frontend

- **React Native**: Cross-platform mobile framework
- **Expo**: Development platform for React Native
- **React Navigation**: Navigation library
- **React Native Paper**: Material Design components
- **React Native Calendars**: Calendar components
- **Expo Notifications**: Push notification handling
- **Expo Image Picker**: Media selection
- **Expo Secure Store**: Secure storage

### Backend

- **Supabase/Firebase**: Backend as a Service (BaaS)
- **Authentication**: JWT-based authentication
- **Database**: PostgreSQL (Supabase) or Firestore (Firebase)
- **Storage**: File storage for medical records, images, etc.
- **Functions**: Serverless functions for business logic
- **Real-time**: WebSocket for chat and notifications

### Communication

- **WebRTC**: Real-time video/audio communication
- **WebSockets**: Real-time messaging and notifications
- **Push Notifications**: Appointment reminders and updates

## Project Structure

```
├── assets/                  # Static assets (images, fonts)
├── src/
│   ├── contexts/           # React contexts (Auth, Theme, etc.)
│   ├── navigation/         # Navigation configuration
│   ├── screens/
│   │   ├── admin/          # Admin screens
│   │   ├── auth/           # Authentication screens
│   │   ├── common/         # Shared screens
│   │   ├── doctor/         # Doctor-specific screens
│   │   └── patient/        # Patient-specific screens
│   ├── components/         # Reusable components
│   ├── utils/              # Utility functions and services
│   │   ├── ApiService.js   # API communication service
│   │   └── NotificationService.js # Notification handling
│   ├── hooks/              # Custom React hooks
│   ├── constants/          # App constants
│   └── theme/              # App theming
├── App.js                  # App entry point
└── app.json                # Expo configuration
```

## Setup Instructions

### Prerequisites

- Node.js (v14 or later)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation

1. Clone the repository

```bash
git clone https://github.com/yourusername/doctor-consultation-app.git
cd doctor-consultation-app
```

2. Install dependencies

```bash
npm install
# or
yarn install
```

3. Create a `.env` file in the root directory with the following variables:

```
API_URL=your_api_url
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_key
# or for Firebase
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
FIREBASE_APP_ID=your_firebase_app_id
```

4. Start the development server

```bash
npm start
# or
yarn start
```

5. Run on a device or emulator

```bash
# For Android
npm run android
# or
yarn android

# For iOS (macOS only)
npm run ios
# or
yarn ios
```

## Database Schema

The database schema is documented in [database-schema.md](./database-schema.md).

## API Documentation

The API endpoints are documented in [api-documentation.md](./api-documentation.md).

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgements

- [React Native](https://reactnative.dev/)
- [Expo](https://expo.dev/)
- [React Native Paper](https://callstack.github.io/react-native-paper/)
- [React Navigation](https://reactnavigation.org/)
- [Supabase](https://supabase.io/) / [Firebase](https://firebase.google.com/)