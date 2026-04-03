# School Management System

A comprehensive school management system built with a modern tech stack, featuring student attendance tracking, marks management, and automated SMS notifications to parents.

## Architecture

This is a monorepo containing three main applications:

- **API** (`app/api/`): Node.js/Express REST API server
- **Web** (`app/web/`): React frontend built with Vite
- **PocketBase** (`pocketbase/`): Backend-as-a-Service with custom hooks

## Tech Stack

### Backend

- **PocketBase**: Primary database and backend service
- **Node.js/Express**: REST API server
- **Twilio**: SMS service integration

### Frontend

- **React**: UI framework
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Styling
- **Radix UI**: Component library
- **React Hook Form**: Form handling

### Development

- **ESLint**: Code linting
- **Concurrently**: Running multiple services

## Features

- Student attendance tracking
- Marks calculation and management
- Automated SMS notifications for absences and low marks
- Parent communication system
- School administration dashboard
- Real-time notifications

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- PocketBase (download from https://pocketbase.io/docs/)

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd hostinger
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Download and setup PocketBase:

   ```bash
   # Download PocketBase for your platform from https://pocketbase.io/docs/
   # Place the pocketbase binary in the pocketbase/ directory
   # Or install globally and ensure it's in your PATH
   ```

   or download and load by running the command in terminal:

   cd pocketbase && curl -L -o pocketbase.zip "https://github.com/pocketbase/pocketbase/releases/download/v0.36.8/pocketbase_0.36.8_darwin_amd64.zip" && unzip pocketbase.zip && chmod +x pocketbase

4. Set up environment variables:
   - Copy `.env.example` to `.env` in `app/api/` (if exists)
   - Configure Twilio credentials, PocketBase URL, and other settings

5. Initialize PocketBase:
   ```bash
   cd pocketbase
   ./pocketbase serve
   ```
   Or if installed globally:
   ```bash
   pocketbase serve
   ```

### Running the Application

Start all services in development mode:

```bash
npm run dev
```

This will start:

- Web app on http://localhost:3000
- API server on http://localhost:3001 (or configured port)
- PocketBase admin on http://localhost:8090

### Building for Production

```bash
npm run build
```

Start production services:

```bash
npm start
```

## Project Structure

```
├── app/
│   ├── api/                 # Express API server
│   │   ├── src/
│   │   │   ├── main.js      # Server entry point
│   │   │   ├── routes/      # API routes
│   │   │   ├── middleware/  # Express middleware
│   │   │   ├── utils/       # Utilities (SMS, PocketBase client)
│   │   │   └── constants/   # Application constants
│   │   └── package.json
│   └── web/                 # React frontend
│       ├── src/
│       │   ├── components/  # Reusable UI components
│       │   ├── contexts/    # React contexts
│       │   └── App.jsx      # Main app component
│       ├── index.html
│       └── package.json
├── pocketbase/              # PocketBase backend
│   └── pb_hooks/            # Custom PocketBase hooks
├── package.json             # Monorepo root
└── README.md
```

## API Endpoints

### Health Check

- `GET /health` - Server health status

### Notifications

- `POST /notifications/send-sms` - Send SMS to parent

### Templates

- Template management endpoints

## PocketBase Hooks

- `calculate-total-marks.pb.js` - Auto-calculate student totals
- `check-low-attendence.pb.js` - Monitor attendance
- `check-marks-alert.pb.js` - Alert on low marks
- `prevent-finalized-marks-edit.pb.js` - Prevent editing finalized marks
- `send-absence-sms.pb.js` - Auto-send absence notifications
- `twilio-env-config.pb.js` - Twilio configuration

## Development

### Code Quality

```bash
npm run lint
```

### Adding New Features

1. API changes: Modify routes in `app/api/src/routes/`
2. Frontend changes: Update components in `app/web/src/`
3. Database changes: Use PocketBase admin or modify hooks

## Contributing

1. Follow the existing code style
2. Add tests for new features
3. Update documentation as needed
4. Create pull requests with clear descriptions

## License

[Add license information here]
