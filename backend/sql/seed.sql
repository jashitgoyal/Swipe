INSERT INTO jobs (title, company_name, location, description, min_experience, max_experience, job_type, source, external_url)
VALUES
  (
    'Frontend Developer',
    'ABC Tech',
    'Mumbai',
    'React, TypeScript, Node integration and modern frontend architecture.',
    1,
    3,
    'full-time',
    'internal',
    'https://example.com/jobs/frontend-developer'
  ),
  (
    'Backend Developer',
    'Scale Labs',
    'Bengaluru',
    'Node.js, PostgreSQL, Redis, API design and system performance.',
    2,
    5,
    'full-time',
    'internal',
    'https://example.com/jobs/backend-developer'
  ),
  (
    'Full Stack Engineer',
    'Swipe Careers',
    'Mumbai',
    'Build React + Node products with PostgreSQL and Docker.',
    1,
    4,
    'hybrid',
    'internal',
    'https://example.com/jobs/fullstack-engineer'
  )
ON CONFLICT DO NOTHING;
