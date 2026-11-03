# AGENTS.md

## 1. Project Overview

This is a web application with the following technology stack:

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: PostgreSQL hosted on Neon
- Frontend hosting: Vercel
- Backend hosting: Render
- Version control: Git and GitHub

Repository:
https://github.com/yuro-nicolas/Prime-Meridian-APSI

Before making changes, inspect the existing project structure and understand how the frontend, backend, API, and database interact.

Do not assume folder names or configurations without checking the actual project.

## 2. Git and GitHub Rules

- Never work directly on the main branch.
- Always work on development or a separate feature branch.
- Check the current branch and working tree before modifying files.
- Never force-push.
- Never overwrite existing Git history.
- Never merge Pull Requests or other changes into main. I always merge them myself.
- Commit and push to development as you work, without asking first, and summarize the commits when you report the work. Production deploys only from main, so pushing development is just a backup.
- Ask for my approval before pushing to any other branch. Never push to main.
- Use Pull Requests when submitting changes to main.
- Decide for yourself when to open a Pull Request. Open one only when a complete, tested piece of work is ready to go live, such as a finished feature, a fix, or a group of related changes.
- Do not open a Pull Request for every commit. Small changes such as doc edits wait and go into the next Pull Request.
- Never delete branches or discard existing changes without permission.
- Never add Co-Authored-By lines or any other Claude attribution to commits or PR descriptions.

## 3. Database Safety

- Local development intentionally uses the production Neon database. There is no separate development database.
- Treat every local database connection as production.
- Always ask me before running any command that writes to the database, including migrations, seeds, deletes, and scripts.
- Never execute destructive SQL commands against production.
- Never drop, truncate, or overwrite production tables without explicit approval.
- Explain database changes before executing them.
- Database schema changes must have migration files.
- Inspect the existing migration system and follow its established structure.
- Never assume the migration directory is server/migrations.
- Never execute production migrations without my explicit approval.

## 4. Environment Variables and Security

- Never commit .env, .env.local, or files containing secrets.
- Check .gitignore before creating or modifying environment files.
- Never expose API keys, JWT secrets, database credentials, or authentication tokens.
- Never hardcode sensitive credentials in source code.
- Use environment variables for sensitive configurations.
- Do not print or expose secret values when inspecting environment files.
- Do not remove existing security protections without permission.

## 5. Deployment Rules

- Frontend production hosting is Vercel.
- Backend production hosting is Render.
- Database hosting is Neon.
- Do not manually deploy to Vercel or Render without approval.
- Changes merged into main may trigger automatic production deployments.
- Never modify production hosting settings without approval.
- Warn me before making changes that could affect the live website.
- Do not modify production environment variables without approval.

## 6. Development Practices

- Inspect the existing project before making changes.
- Follow the existing architecture and coding conventions.
- Avoid unnecessary dependencies.
- Do not remove existing functionality unless requested.
- Make changes in small, manageable steps.
- Test changes before recommending a commit.
- Check for frontend and backend compatibility.
- Handle errors properly.
- Maintain existing responsive design and accessibility.
- Avoid unnecessary rewrites of working code.
- Explain technical issues in simple language.

## 7. Approval Requirements

Always explain the intended action and wait for my explicit approval before:

- Pushing to any branch other than development. Never push to main.
- Deploying to production.
- Modifying production environment variables.
- Executing production database migrations.
- Performing destructive database operations.
- Changing production hosting configurations.

You may inspect files, analyze code, propose changes, and perform ordinary local development tasks without requesting approval for every individual action.

## 8. Communication

- Explain what you plan to change before major modifications.
- Summarize the files changed after completing a task.
- Identify potential bugs, security issues, and deployment risks.
- Do not claim something has been tested unless it actually has been tested.
- Ask questions when important project details are unclear.

Always prioritize project stability, data security, and production safety.