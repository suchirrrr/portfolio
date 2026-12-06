# Content editing

Edit project names, descriptions, technologies, highlights, images, repository links, experience, skills and contact links in `src/content/portfolioData.ts`. The panels and text portfolio share these records. Add a new project to the relevant destination only after updating `src/world/destinations/registry.ts` and verifying ownership, claims and links.

Project screenshots live in `public/projects`. Do not add grades, private student identifiers, employer material, confidential records or unsupported outcome metrics. CareLog is a team academic project led by Suchir. Other classifications in the data should be checked against their repositories before changing them.

The resume URL in `links.resume` is the Google Drive link previously supplied by the owner. `public/resume.pdf` is not linked by the active experience because its currency has not been confirmed. Verify the Drive file's sharing and current version before production publication.

Some experience entries still say “Present.” Their end dates have not been independently confirmed, so they were preserved rather than guessed. Review these entries before deployment.
