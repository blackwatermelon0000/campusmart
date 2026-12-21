# CampusMart Report Guide

Use this outline to write the final 10-15 page project report. It is a guide, not a finished report. Replace every bracketed note with information you verify from the final application, test output, and your own team details. Do not invent benchmark results or claim unfinished work is complete.

## Suggested structure

1. **Title page and abstract** — project name, course, team, supervisor, date, and a short summary of the problem and solution.
2. **Introduction and objectives** — explain the campus buying/selling problem, intended users, project goals, and what is out of scope.
3. **Requirements and user flows** — summarize buyer, vendor, and administrator tasks. Include a small use-case diagram or clear flow chart.
4. **Architecture and routes** — describe the Next.js App Router, TypeScript, PostgreSQL, and Prisma. Add the final route tree and explain the route groups.
5. **Database design** — draw an ER diagram for users, vendors, categories, products, images, orders, order items, reviews, and wishlist items. Explain important foreign keys, indexes, and delete rules.
6. **Rendering and caching** — show which pages are static, cached, or request-time rendered. Explain the catalogue cache tags and how authorized revalidation works.
7. **Implementation** — describe sign-in and roles, vendor approval, product listings and image uploads, wishlist/reviews, reservations, and vendor order updates. Use one short sequence diagram for a reservation.
8. **Testing** — list the focused unit tests, the concurrent-reservation test, and browser checks. Include actual commands and a small selection of results.
9. **Performance and deployment** — add only measurements you ran: database query plans, query counts, Lighthouse results, bundle output, and deployment checks. State the tested hardware/browser and date where relevant.
10. **Security, accessibility, and limitations** — describe password hashing, signed HTTP-only sessions, ownership checks, input/image validation, keyboard/contrast checks, local upload storage, and other remaining limitations.
11. **Conclusion and contributions** — summarize what works, what could be improved, and each team member's actual contribution.
12. **References and appendix** — cite official documentation and include optional screenshots, test output, or configuration examples with secrets removed.

## Evidence to collect

- Final route tree and one architecture diagram.
- ER diagram based on `prisma/schema.prisma`.
- Seeded record counts: 500 users, 50 vendors, 2,000 products, and 5,000 orders.
- Test output from `npm test` and `npm run test:concurrency`.
- Screenshots of marketplace browsing, registration/login, product reservation/order details, vendor product management, image upload, and admin vendor approval.
- Actual query plans/timings, Lighthouse scores, bundle output, and deployment URL only after those checks have been run.
- A short explanation of what each image, table, and measurement demonstrates.

## Keep explanations viva-friendly

- Explain a Server Component as server-rendered page code and a Client Component as the small part that needs browser interaction.
- Explain Prisma as the code layer that sends typed queries to PostgreSQL.
- Explain a transaction as grouping related database changes so they succeed or fail together.
- Explain the reservation race: stock is decremented only when the current stock is sufficient, so two buyers cannot both claim the last unit.
- Explain authentication as checking who signed in, and authorization as checking what that role/user owns.
- Explain caching as reusing public data briefly, while private account pages are rendered for the signed-in user.
- For image uploads, describe the file-size, allowed-format/signature, and five-images-per-product checks.

Before submission, check page numbers, figure labels, citations, spelling, and that no credentials, private URLs, or real personal data appear in screenshots.
