/**
 * Database Seed Script
 *
 * Populates the database with sample data for development and testing
 */

import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../lib/db/encryption';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clean existing data in development
  if (process.env.NODE_ENV === 'development') {
    console.log('🧹 Cleaning existing data...');
    await prisma.chatMessage.deleteMany();
    await prisma.chatSession.deleteMany();
    await prisma.quizResult.deleteMany();
    await prisma.quizQuestion.deleteMany();
    await prisma.quiz.deleteMany();
    await prisma.teamMatch.deleteMany();
    await prisma.teamProfile.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.courseMaterial.deleteMany();
    await prisma.courseEnrollment.deleteMany();
    await prisma.course.deleteMany();
    await prisma.session.deleteMany();
    await prisma.account.deleteMany();
    await prisma.user.deleteMany();
  }

  // Create sample users
  console.log('👤 Creating users...');
  const passwordHash = await hashPassword('password123');

  const user1 = await prisma.user.create({
    data: {
      email: 'alice@cityu.edu.hk',
      name: 'Alice Chen',
      passwordHash,
      major: 'Computer Science',
      year: 3,
      bio: 'Passionate about AI and machine learning. Love building full-stack applications.',
      lookingForTeam: true,
      preferredTeamSize: 3,
      notificationSettings: {
        email: true,
        push: true,
        deadline: true,
      },
      privacySettings: {
        profileVisible: true,
        allowTeamMatch: true,
      },
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'bob@cityu.edu.hk',
      name: 'Bob Wong',
      passwordHash,
      major: 'Software Engineering',
      year: 4,
      bio: 'Senior student experienced in web development and cloud computing.',
      lookingForTeam: true,
      preferredTeamSize: 4,
    },
  });

  const user3 = await prisma.user.create({
    data: {
      email: 'carol@cityu.edu.hk',
      name: 'Carol Li',
      passwordHash,
      major: 'Data Science',
      year: 2,
      bio: 'Data enthusiast with strong Python and R skills.',
      lookingForTeam: false,
    },
  });

  // Create team profiles
  console.log('🤝 Creating team profiles...');
  await prisma.teamProfile.create({
    data: {
      userId: user1.id,
      githubUsername: 'alice-chen',
      githubAvatarUrl: 'https://github.com/alice-chen.png',
      publicRepos: 25,
      followers: 45,
      topLanguages: [
        { language: 'Python', percentage: 40 },
        { language: 'TypeScript', percentage: 30 },
        { language: 'JavaScript', percentage: 20 },
        { language: 'Java', percentage: 10 },
      ],
      techStack: ['Python', 'TypeScript', 'React', 'Node.js', 'TensorFlow', 'PyTorch'],
      activityScore: 85,
      projectCount: 18,
      lastSyncAt: new Date(),
    },
  });

  await prisma.teamProfile.create({
    data: {
      userId: user2.id,
      githubUsername: 'bob-wong',
      githubAvatarUrl: 'https://github.com/bob-wong.png',
      publicRepos: 32,
      followers: 67,
      topLanguages: [
        { language: 'JavaScript', percentage: 35 },
        { language: 'TypeScript', percentage: 35 },
        { language: 'Python', percentage: 20 },
        { language: 'Go', percentage: 10 },
      ],
      techStack: ['JavaScript', 'TypeScript', 'React', 'Next.js', 'Docker', 'AWS'],
      activityScore: 92,
      projectCount: 24,
      lastSyncAt: new Date(),
    },
  });

  // Create sample courses
  console.log('📚 Creating courses...');
  const mlCourse = await prisma.course.create({
    data: {
      canvasCourseId: 'canvas_12345',
      code: 'CS5488',
      name: 'Machine Learning',
      semester: '2024 Fall',
      instructor: 'Dr. Smith',
      description: 'Introduction to machine learning algorithms and applications.',
      syncStatus: 'SYNCED',
      lastSyncAt: new Date(),
    },
  });

  const webDevCourse = await prisma.course.create({
    data: {
      canvasCourseId: 'canvas_12346',
      code: 'CS3342',
      name: 'Web Development',
      semester: '2024 Fall',
      instructor: 'Dr. Johnson',
      description: 'Modern web development with React and Node.js.',
      syncStatus: 'SYNCED',
      lastSyncAt: new Date(),
    },
  });

  const dataStructuresCourse = await prisma.course.create({
    data: {
      canvasCourseId: 'canvas_12347',
      code: 'CS2312',
      name: 'Data Structures and Algorithms',
      semester: '2024 Fall',
      instructor: 'Dr. Lee',
      syncStatus: 'SYNCED',
      lastSyncAt: new Date(),
    },
  });

  // Enroll users in courses
  console.log('📝 Creating enrollments...');
  await prisma.courseEnrollment.createMany({
    data: [
      { userId: user1.id, courseId: mlCourse.id },
      { userId: user1.id, courseId: webDevCourse.id },
      { userId: user2.id, courseId: mlCourse.id },
      { userId: user2.id, courseId: webDevCourse.id },
      { userId: user3.id, courseId: mlCourse.id },
      { userId: user3.id, courseId: dataStructuresCourse.id },
    ],
  });

  // Create course materials
  console.log('📄 Creating course materials...');
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const nextWeek = new Date(now);
  nextWeek.setDate(nextWeek.getDate() + 7);

  await prisma.courseMaterial.createMany({
    data: [
      {
        courseId: mlCourse.id,
        canvasMaterialId: 'canvas_mat_1',
        title: 'Introduction to Machine Learning',
        type: 'LECTURE',
        description: 'Overview of ML concepts and applications',
        url: 'https://canvas.cityu.edu.hk/courses/12345/files/1',
        publishedAt: new Date('2024-09-01'),
        analyzed: true,
        aiSummary:
          'This lecture introduces fundamental machine learning concepts including supervised learning, unsupervised learning, and reinforcement learning. Key topics covered: classification, regression, clustering, and neural networks.',
      },
      {
        courseId: mlCourse.id,
        canvasMaterialId: 'canvas_mat_2',
        title: 'Assignment 1: Linear Regression',
        type: 'ASSIGNMENT',
        description: 'Implement linear regression from scratch',
        dueDate: nextWeek,
        publishedAt: new Date('2024-09-05'),
      },
      {
        courseId: mlCourse.id,
        title: 'Midterm Exam',
        type: 'EXAM',
        description: 'Covers lectures 1-6',
        dueDate: new Date('2024-10-15'),
        publishedAt: new Date('2024-09-01'),
      },
      {
        courseId: webDevCourse.id,
        title: 'React Fundamentals',
        type: 'LECTURE',
        description: 'Introduction to React components and hooks',
        url: 'https://canvas.cityu.edu.hk/courses/12346/files/1',
        publishedAt: new Date('2024-09-03'),
      },
      {
        courseId: webDevCourse.id,
        title: 'Project: Build a Todo App',
        type: 'ASSIGNMENT',
        description: 'Create a full-stack todo application',
        dueDate: tomorrow,
        publishedAt: new Date('2024-09-10'),
      },
    ],
  });

  // Create team matches
  console.log('🎯 Creating team matches...');
  await prisma.teamMatch.create({
    data: {
      courseId: mlCourse.id,
      requesterId: user1.id,
      matchedUserId: user2.id,
      matchScore: 87.5,
      matchReasons: [
        'High GitHub activity match (85% vs 92%)',
        'Shared skills: Python, TypeScript, React',
        'Similar project count (18 vs 24)',
        'Both looking for teams',
      ],
      status: 'PENDING',
    },
  });

  // Create notifications
  console.log('🔔 Creating notifications...');
  await prisma.notification.createMany({
    data: [
      {
        userId: user1.id,
        type: 'DEADLINE',
        title: 'Assignment Due Tomorrow',
        message: 'Assignment 1: Linear Regression is due tomorrow at 11:59 PM',
        link: `/courses/${mlCourse.id}/materials`,
      },
      {
        userId: user1.id,
        type: 'TEAM_MATCH',
        title: 'New Team Match',
        message: 'Bob Wong (87.5% match) is interested in teaming up for CS5488',
        link: `/team-matching/${mlCourse.id}`,
      },
      {
        userId: user2.id,
        type: 'COURSE_UPDATE',
        title: 'New Material Posted',
        message: 'React Fundamentals lecture notes are now available',
        link: `/courses/${webDevCourse.id}`,
        read: true,
      },
    ],
  });

  // Create a sample quiz
  console.log('📝 Creating sample quiz...');
  const quiz = await prisma.quiz.create({
    data: {
      courseId: mlCourse.id,
      title: 'Machine Learning Basics Quiz',
      description: 'Test your understanding of ML fundamentals',
      questions: {
        create: [
          {
            question: 'What is supervised learning?',
            options: [
              'Learning with labeled data',
              'Learning without any data',
              'Learning from unlabeled data only',
              'Learning by trial and error',
            ],
            correctAnswer: 0,
            explanation:
              'Supervised learning uses labeled training data to learn the relationship between inputs and outputs.',
            orderIndex: 0,
          },
          {
            question: 'Which algorithm is used for classification?',
            options: ['Linear Regression', 'K-Means Clustering', 'Decision Tree', 'PCA'],
            correctAnswer: 2,
            explanation:
              'Decision Trees are commonly used for classification tasks by making sequential decisions based on features.',
            orderIndex: 1,
          },
          {
            question: 'What does overfitting mean?',
            options: [
              'Model performs well on training data but poorly on new data',
              'Model performs poorly on all data',
              'Model is too simple',
              'Model takes too long to train',
            ],
            correctAnswer: 0,
            explanation:
              'Overfitting occurs when a model learns the training data too well, including noise, and fails to generalize to new data.',
            orderIndex: 2,
          },
        ],
      },
    },
  });

  // Create quiz result
  await prisma.quizResult.create({
    data: {
      quizId: quiz.id,
      userId: user1.id,
      score: 66.67,
      answers: {
        0: 0,
        1: 0,
        2: 0,
      },
      timeTaken: 120,
    },
  });

  console.log('✅ Database seed completed!');
  console.log(`
  Created:
  - 3 users
  - 2 team profiles
  - 3 courses
  - 6 enrollments
  - 5 course materials
  - 1 team match
  - 3 notifications
  - 1 quiz with 3 questions
  - 1 quiz result
  `);
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
