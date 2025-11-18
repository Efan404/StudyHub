# Services Directory

This directory contains service layer implementations for external API integrations.

## Structure

- `canvas/` - Canvas LMS API integration
  - Course data synchronization
  - Material fetching
  - Assignment management

- `github/` - GitHub API integration
  - User profile analysis
  - Repository data fetching
  - Activity tracking

- `openai/` - OpenAI API integration
  - Content summarization
  - AI chat functionality
  - Quiz generation

## Usage

Each service should:

1. Handle API authentication
2. Implement rate limiting
3. Include error handling and retries
4. Cache responses when appropriate
5. Export typed functions for use in API routes
