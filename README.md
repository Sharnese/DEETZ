# Authentication Dashboard App

A secure React web application with user authentication and personal dashboard built with Supabase.

## Features

- 🔐 Secure user authentication (sign up, sign in, sign out)
- 👤 User registration with email, first name, and last name
- 🏠 Personal dashboard with welcome message
- 🎨 Modern gradient UI design
- 🔒 Protected routes
- 📱 Responsive design

## Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Backend**: Supabase (Authentication, Database)
- **UI Components**: shadcn/ui
- **Routing**: React Router
- **State Management**: React Context

## Setup Instructions

### 1. Environment Configuration

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Get your Supabase credentials:
   - Go to [https://supabase.com](https://supabase.com)
   - Create a new project
   - Go to Settings > API in your dashboard
   - Copy your Project URL and anon/public key

3. Update `.env` with your credentials:
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

### 2. Database Setup

The required database tables and policies have been automatically created:
- `profiles` table for storing user information
- Row Level Security (RLS) policies
- Automatic profile creation trigger

### 3. Install and Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## Usage

1. **Sign Up**: Create a new account with email, first name, last name, and password
2. **Email Verification**: Check your email for confirmation link (if enabled)
3. **Sign In**: Log in with your credentials
4. **Dashboard**: Access your personal dashboard with welcome message
5. **Sign Out**: Securely log out of your account

## Project Structure

```
src/
├── components/
│   ├── auth/
│   │   ├── AuthPage.tsx      # Authentication page container
│   │   ├── SignInForm.tsx    # Sign in form
│   │   └── SignUpForm.tsx    # Sign up form
│   ├── ui/                   # shadcn/ui components
│   ├── Dashboard.tsx         # User dashboard
│   └── ProtectedRoute.tsx    # Route protection
├── contexts/
│   └── AuthContext.tsx       # Authentication context
├── lib/
│   └── supabase.ts          # Supabase client configuration
└── App.tsx                   # Main app component
```

## Features Detail

### Authentication
- Email/password registration and login
- User metadata storage (first name, last name)
- Session management
- Protected routes

### Dashboard
- Personalized welcome message with user's first name
- User profile information display
- Modern gradient design
- Responsive layout

### Security
- Row Level Security (RLS) on database
- Protected API routes
- Secure session handling
- User data isolation

## Customization

The dashboard is designed to be easily extensible. Add your custom features in the `Dashboard.tsx` component or create new components as needed.

## Support

For issues or questions, please check the Supabase documentation or create an issue in the project repository.