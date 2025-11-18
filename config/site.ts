/**
 * Site Configuration
 *
 * Central configuration for the StudyHub application.
 */

export const siteConfig = {
  name: 'StudyHub',
  description: 'Your AI-Powered Study & Collaboration Hub for CityU Engineering Students',
  url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  links: {
    github: 'https://github.com/yourusername/studyhub',
  },
  features: {
    canvas: {
      enabled: true,
      syncInterval: 1000 * 60 * 30, // 30 minutes
    },
    ai: {
      enabled: true,
      models: {
        summarization: 'gpt-4o-mini',
        chat: 'gpt-4o',
        quiz: 'gpt-4o',
      },
    },
    teamMatching: {
      enabled: true,
      minMatchScore: 50, // Minimum match percentage to show
    },
  },
};

export type SiteConfig = typeof siteConfig;
