# MentorLagbe – Smart Tuition & Mentorship Platform

MentorLagbe is a smart tuition and mentorship platform that connects students
with qualified tutors. Students can browse tuition listings and apply for
suitable opportunities, while tutors can create tuition posts and manage
applications.

## Features

- User authentication with Better Auth.
- Role-based access for Students, Tutors, and Admins.
- Browse approved and active tuition listings.
- Search and filter tuitions by title, subject, class level, and mode.
- View detailed tuition information.
- Students can apply for tuition opportunities.
- Tutors can post, update, and manage tuition listings.
- Tutors can accept or reject student applications.
- User profile management with image upload.
- Admin dashboard with platform statistics.
- Admin can manage users, tuition posts, and transactions.
- Free and Pro subscription plans.
- Responsive design for mobile, tablet, and desktop.
- Loading skeleton, custom 404 page, and error page.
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

### Backend

- Node.js
- Express.js
- TypeScript
- MongoDB
- Better Auth JWT
- JOSE

### Other Services

- ImgBB for image hosting
- Stripe for payment processing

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

6. Open http://localhost:3000 in your browser.

## Environment Variables

Configure the required environment variables in `.env.local`:

- `API_URL`
- `NEXT_PUBLIC_API_URL`
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `NEXT_PUBLIC_BETTER_AUTH_URL`
- `MONGODB_URI`
- `NEXT_PUBLIC_IMGBB_API_KEY`

Never commit secret keys or credentials to GitHub.

## Project Links

- **Live Site:** To be added after deployment.
- **Client Repository:** https://github.com/shakibhasanonly/MentorLagbe
- **Server Repository:** https://github.com/shakibhasanonly/MentorLagbe-server

## Admin Credentials

To be added before final submission.

## License

This project was developed for Programming Hero Assignment 9.
