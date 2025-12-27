# **App Name**: AccountaTrack

## Core Features:

- Secure User Authentication: Email/password authentication using Firebase Authentication with role-based access control.
- Issue Submission: Allows users to submit new issues with required fields and validations.
- Real-time Issue Tracking: Provides real-time updates on issue status, ensuring users are always informed of the latest progress.
- Role-Based Access Control: Enforces strict permissions based on user roles (reporter/admin), ensuring data security and appropriate access levels via Firestore security rules.
- Admin Dashboard: Provides admins with an overview of key metrics and tools to manage issues effectively.
- Issue Prioritization Tool: The LLM assesses the content and textual context in each issue description, then acts as a tool by suggesting updates to the issue's priority depending on how closely correlated that content is to resolution time data mined from previous issues. This data is stored in Firestore and used for prompt enrichment.
- Search and Filter: Allows users to efficiently find issues via advanced search and filtering options.

## Style Guidelines:

- Primary color: Deep sky blue (#4169E1) to convey trust and clarity, aligning with the app's purpose of accountability. 
- Background color: Very light blue (#E6EAFB), for a clean and modern look that promotes readability.
- Accent color: Violet (#8F00FF), used to highlight key interactive elements.
- Body and headline font: 'Inter', a sans-serif font with a modern and neutral appearance for excellent readability.
- Crisp, minimal icons indicating issue status and category. Status based color indicators, such as red/yellow/green, matching status labels, for immediate visual assessment.
- Clean, intuitive desktop-first design that adapts to mobile and tablet screens. Use of clear visual hierarchies to ensure ease of use.
- Subtle transitions and loading animations to provide a smooth user experience.