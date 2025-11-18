# 🎓 StudyHub

**Your AI-Powered Study & Collaboration Hub for CityU Engineering Students**

StudyHub is an all-in-one academic companion platform designed to enhance learning efficiency and facilitate team formation for group projects at City University of Hong Kong.

---

## 🌟 Features

### 📚 Learning Tools

- **Canvas Integration**: Aggregate all course materials in one centralized dashboard
- **AI-Powered Summarization**: Get concise summaries of lectures, PDFs, and course content
- **Intelligent Quiz Generation**: Auto-generate practice quizzes for exam preparation
- **Smart Deadline Tracking**: Never miss an assignment or exam with intelligent reminders
- **AI Tutor Chat**: Ask questions about your course materials and get instant answers

### 👥 Team Matching

- **GitHub-Based Profiling**: Showcase your technical skills through your GitHub activity
- **Smart Teammate Recommendations**: Find compatible teammates based on technical stack and experience
- **Privacy-First Design**: Explicit authorization required for profile visibility and contact sharing
- **Course-Specific Matching**: Find teammates for specific courses and projects

---

## 🚀 Tech Stack

### Frontend

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

### Backend

- **API Routes**: Next.js API Routes (Full-stack)
- **Database**: [Neon Postgres](https://neon.tech/) + [Prisma ORM](https://www.prisma.io/)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/)

### Third-Party Integrations

- **Canvas API**: Course data and materials
- **GitHub API**: User profile and repository analysis
- **OpenAI API**: AI-powered features (user-provided keys)

### Development Tools

- **Linting**: ESLint + Prettier
- **Git Hooks**: Husky + lint-staged
- **Deployment**: [Vercel](https://vercel.com/)

---

## 📋 Prerequisites

- **Node.js**: v18.17 or higher
- **npm**: v9 or higher
- **Git**: Latest version
- **CityU Email**: Required for registration

### API Keys (User-Provided)

- **Canvas API Token**: Get from Canvas Account Settings
- **OpenAI API Key** (Optional): For AI features
- **GitHub Account**: For team matching features

---

## 🛠️ Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/studyhub.git
cd studyhub
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Copy the example environment file and fill in your values:

```bash
cp .env.example .env.local
```

Required variables for local development:

```env
# Database
DATABASE_URL=your-postgres-connection-string

# NextAuth.js
NEXTAUTH_SECRET=your-nextauth-secret  # Generate: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000

# Encryption for API keys
ENCRYPTION_KEY=your-encryption-key    # Generate: openssl rand -base64 32

# GitHub OAuth
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Optional: Upstash Redis (for rate limiting)
UPSTASH_REDIS_REST_URL=your-redis-url
UPSTASH_REDIS_REST_TOKEN=your-redis-token

# Optional: Email service (for verification emails)
RESEND_API_KEY=your-resend-api-key
FROM_EMAIL=noreply@studyhub.app
```

### 4. Set Up the Database

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# (Optional) Seed the database
npx prisma db seed
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
studyhub/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── auth/              # Authentication pages
│   ├── dashboard/         # Main dashboard
│   ├── courses/           # Course-related pages
│   └── team-matching/     # Team matching features
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   ├── course/           # Course-specific components
│   ├── team/             # Team matching components
│   ├── shared/           # Shared components
│   └── layout/           # Layout components
├── lib/                   # Utility libraries
│   ├── api/              # API client utilities
│   ├── db/               # Database utilities
│   └── utils/            # Helper functions
├── types/                 # TypeScript type definitions
├── services/              # External API integrations
│   ├── canvas/           # Canvas LMS service
│   ├── github/           # GitHub API service
│   └── openai/           # OpenAI API service
├── hooks/                 # Custom React hooks
├── config/                # Configuration files
├── public/                # Static assets
└── prisma/                # Database schema and migrations
```

---

## 🧪 Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm run start           # Start production server

# Code Quality
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint errors
npm run format          # Format code with Prettier
npm run format:check    # Check code formatting

# Database
npx prisma studio       # Open Prisma Studio (database GUI)
npx prisma migrate dev  # Create and apply migrations
npx prisma generate     # Generate Prisma client
```

---

## 🔐 Security & Privacy

### Data Handling

- **API Keys**: All user API keys are encrypted at rest using AES-256
- **Authentication**: Secure session management with NextAuth.js
- **Data Ownership**: Users maintain full control over their data
- **Privacy-First**: Explicit opt-in required for team matching features

### Best Practices

- Never commit `.env.local` or any files containing secrets
- Use environment variables for all sensitive configuration
- Follow the principle of least privilege for API access
- Regularly update dependencies to patch security vulnerabilities

---

## 🤝 Contributing

We welcome contributions from the CityU community! Here's how you can help:

### Development Workflow

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Run tests and linting**
   ```bash
   npm run lint
   npm run format
   ```
5. **Commit your changes**
   ```bash
   git commit -m "Add amazing feature"
   ```
6. **Push to your branch**
   ```bash
   git push origin feature/amazing-feature
   ```
7. **Open a Pull Request**

### Code Style

- Follow the existing code style (enforced by ESLint and Prettier)
- Write meaningful commit messages
- Add comments for complex logic
- Update documentation as needed

---

## 📚 Documentation

- [Product Requirements Document](./docs/PRD.md)
- [API Documentation](./docs/API.md)
- [Database Schema](./docs/DATABASE.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

---

## 🗺️ Roadmap

### Phase 1: MVP (Current)

- ✅ Project setup and infrastructure
- ✅ Authentication system (NextAuth.js with email/password and GitHub OAuth)
- ✅ CityU email verification flow
- ✅ Canvas API integration and course sync
- ✅ Rate limiting and security features
- ✅ User onboarding and settings
- ⏳ Basic AI features (summarization, Q&A)
- ⏳ Simple team browsing
- ⏳ Chrome extension

### Phase 2: Enhanced Features

- ⏳ AI quiz generation
- ⏳ Smart deadline calendar
- ⏳ GitHub-based team matching algorithm
- ⏳ Progressive Web App (PWA)
- ⏳ Push notifications

### Phase 3: Scale & Mobile

- ⏳ Native mobile apps (iOS/Android)
- ⏳ In-app messaging
- ⏳ Study group formation
- ⏳ Analytics dashboard

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Built for the CityU Engineering community
- Powered by Next.js, Vercel, and modern web technologies
- UI components from shadcn/ui
- Icons from Lucide

---

## 📧 Contact & Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/studyhub/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/studyhub/discussions)
- **Email**: support@studyhub.app

---

**Made with ❤️ for CityU Students**
