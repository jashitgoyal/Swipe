# Contributing to Swipe

Thank you for your interest in contributing! Here's how to get started.

## Code of Conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## How to Contribute

### Reporting Bugs

1. Check existing issues to avoid duplicates
2. Use the bug report template (`.github/ISSUE_TEMPLATE/bug_report.md`)
3. Include: steps to reproduce, expected behavior, actual behavior, environment info

### Suggesting Features

1. Use the feature request template (`.github/ISSUE_TEMPLATE/feature_request.md`)
2. Explain the problem you're solving and the proposed solution

### Pull Requests

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes
4. Push to your fork and open a PR
5. Ensure tests pass and lint is clean

## Development Setup

See the main [README.md](README.md#quick-start) for setup instructions.

### Code Style

- Backend: ESLint + Prettier (`npm run lint && npm run format:check`)
- Mobile: Follow existing React patterns (hooks, functional components)
- All new features should include tests

### Testing

```bash
cd backend
npm test
```

### Commit Messages

Use conventional commits:
- `feat:` new feature
- `fix:` bug fix
- `docs:` documentation
- `refactor:` code restructuring
- `test:` testing
- `chore:` maintenance

## Questions?

Open a discussion or issue for any questions.
