# MentorLagbe – Smart Tuition & Mentorship Platform

MentorLagbe is a smart tuition and mentorship platform that connects students
with qualified tutors. Students can browse tuition listings, apply for suitable
opportunities, and manage their learning activities. Tutors can create tuition
posts, manage applications, and connect with students.

## Key Features

- Secure user authentication with Better Auth.
- Role-based access for Students, Tutors, and Admins.
- Browse approved and active tuition listings.
- Search and filter tuitions by title, subject, class level, and learning mode.
- View detailed tuition information.
- Students can apply for suitable tuition opportunities.
- Tutors can create, update, and manage tuition listings.
- Tutors can accept or reject student applications.
- User profile management with image upload.
- Admin dashboard with platform statistics.
- Admin can manage users, tuition posts, and transactions.
- Free and Pro subscription plans.
- Stripe Checkout integration for Pro subscriptions.
- Responsive design for mobile, tablet, and desktop.
- Loading skeletons, custom 404 page, and error handling.
- Toast notifications for user feedback.

## Technologies Used

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Better Auth
- Sonner
- Lucide React
- React Icons
- Zod

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Better Auth
- JOSE

### Payment and Image Services

- Stripe
- ImgBB

## NPM Packages

### Dependencies

- `@better-auth/mongo-adapter`
- `@stripe/stripe-js`
- `better-auth`
- `lucide-react`
- `mongodb`
- `next`
- `react`
- `react-dom`
- `react-icons`
- `sonner`
- `stripe`
- `zod`

### Development Dependencies

- `@tailwindcss/turbopack`
- `@types/node`
- `@types/react`
- `@types/react-dom`
- `eslint`
- `eslint-config-next`
- `tailwindcss`
- `typescript`

## Installation and Setup

1. Clone the client repository:

   ```bash
   git clone https://github.com/shakibhasanonly/MentorLagbe.git
   ```

2. Go to the client directory:

   ```bash
   cd MentorLagbe/client
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env.local` file and configure the required environment variables.

5. Start the development server:

   ```bash
   npm run dev
   ```

6. Open `http://localhost:3000` in your browser.

## Environment Variables

Configure the required variables in the client `.env.local` file:

- `API_URL`
- `NEXT_PUBLIC_API_URL`
- `MONGODB_URI`
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `NEXT_PUBLIC_BETTER_AUTH_URL`
- `NEXT_PUBLIC_IMGBB_API_KEY`

Never commit secret keys, database credentials, or environment files to GitHub.

## Project Links

- **Client Repository:** https://github.com/shakibhasanonly/MentorLagbe
- **Server Repository:** https://github.com/shakibhasanonly/MentorLagbe-server

## Tutor Test Credentials

To be added before final submission.

## License
