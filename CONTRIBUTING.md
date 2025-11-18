# Contributing to StudyHub

Thank you for your interest in contributing to StudyHub! This document provides guidelines and instructions for contributing to the project.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for all contributors.

## How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:

- Clear, descriptive title
- Steps to reproduce the issue
- Expected vs actual behavior
- Screenshots if applicable
- Your environment (OS, browser, Node version)

### Suggesting Features

We welcome feature suggestions! Please:

- Check if the feature has already been requested
- Clearly describe the feature and its benefits
- Explain how it aligns with StudyHub's goals
- Provide examples or mockups if possible

### Development Process

1. **Fork the Repository**

   ```bash
   git clone https://github.com/yourusername/studyhub.git
   cd studyhub
   ```

2. **Create a Branch**

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Set Up Development Environment**

   ```bash
   npm install
   cp .env.example .env.local
   # Fill in your environment variables
   ```

4. **Make Your Changes**
   - Follow the existing code style
   - Write clear, concise commit messages
   - Add comments for complex logic
   - Update documentation as needed

5. **Test Your Changes**

   ```bash
   npm run lint
   npm run format
   npm run build
   ```

6. **Commit Your Changes**

   ```bash
   git add .
   git commit -m "feat: add amazing feature"
   ```

   Commit message format:
   - `feat:` New feature
   - `fix:` Bug fix
   - `docs:` Documentation changes
   - `style:` Code style changes (formatting, etc.)
   - `refactor:` Code refactoring
   - `test:` Adding tests
   - `chore:` Maintenance tasks

7. **Push and Create Pull Request**
   ```bash
   git push origin feature/your-feature-name
   ```
   Then create a PR on GitHub with a clear description of your changes.

## Code Style Guidelines

### TypeScript

- Use TypeScript for all new files
- Define proper types and interfaces
- Avoid `any` type when possible
- Use meaningful variable and function names

### React Components

- Use functional components with hooks
- Keep components focused and reusable
- Use proper prop typing
- Extract complex logic into custom hooks

### File Organization

- Place components in appropriate directories
- Keep files under 300 lines when possible
- Use index files for cleaner imports
- Colocate related files

### Naming Conventions

- Components: PascalCase (e.g., `UserProfile.tsx`)
- Hooks: camelCase with `use` prefix (e.g., `useAuth.ts`)
- Utilities: camelCase (e.g., `formatDate.ts`)
- Constants: UPPER_SNAKE_CASE (e.g., `API_BASE_URL`)

## Testing

- Write tests for new features
- Ensure existing tests pass
- Aim for meaningful test coverage
- Test edge cases and error handling

## Documentation

- Update README.md for user-facing changes
- Add JSDoc comments for complex functions
- Update type definitions
- Include examples in documentation

## Pull Request Guidelines

### Before Submitting

- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings or errors
- [ ] Tests added/updated and passing
- [ ] Build succeeds locally

### PR Description Should Include

- Clear description of changes
- Related issue numbers
- Screenshots/videos for UI changes
- Breaking changes (if any)
- Migration notes (if needed)

## Review Process

1. Automated checks must pass
2. At least one maintainer review required
3. Address review feedback
4. Maintainer will merge when ready

## Questions?

Feel free to:

- Open a discussion on GitHub
- Reach out in issues
- Contact the maintainers

Thank you for contributing to StudyHub!
