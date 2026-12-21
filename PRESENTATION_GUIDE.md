# CampusMart Presentation Guide

Use this outline to prepare a 5-8 minute presentation. It provides talking points and a demo order, not a finished script. Use your own words and only show features that work in the final build.

## Suggested 7-slide flow

1. **Title and team** — project, course, names, and a one-sentence summary (about 20 seconds).
2. **Problem and goal** — what campus buyers and sellers need, and the project's scope (about 40 seconds).
3. **Users and main features** — buyer, vendor, and administrator; show the main user flows (about 50 seconds).
4. **How it is built** — Next.js App Router, TypeScript, PostgreSQL, Prisma, route groups, and the simple brown/mustard/green theme (about 60 seconds).
5. **Data and important logic** — show a small ER diagram and explain image validation and why reservation stock is changed transactionally (about 60 seconds).
6. **Working demo and tests** — browse products, reserve one, show the buyer's order, show vendor listing/image management, then mention the automated concurrency result (about 2-3 minutes).
7. **Results and next steps** — summarize what is complete, name honest limitations (local image storage, process-local rate limiting, deployment status), and close (about 40 seconds).

## Demo checklist

- Start with a clean browser window and confirm the local app and database are running.
- Use a seeded or test account; never show passwords, `.env` files, session cookies, or private credentials.
- Keep a second browser/account ready if you need to show that one buyer cannot open another buyer's order.
- Demonstrate a normal successful flow first; avoid editing database records during the live presentation.
- Keep screenshots of the same completed screens as a fallback in case the local database or network is unavailable.
- Show the concurrency test output only after `npm run test:concurrency` passes on the machine used for the demo.

## Simple viva questions to practise

- Why are there different buyer, vendor, and admin roles?
- What is the difference between signing in and checking ownership?
- Why is stock decremented inside a transaction?
- What does Prisma do, and where is the data stored?
- Which parts need a Client Component, and why?
- How are uploaded images checked and served?
- What is cached, and how are product changes reflected?
- What are the current limitations, and what would you improve next?

Keep answers short: state the purpose, point to the relevant screen or file, and describe the main steps without claiming implementation details you cannot explain.
