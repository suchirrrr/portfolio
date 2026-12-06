# Deployment notes

No deployment configuration, production branch or live website was changed in this effort. The project builds with `npm run build`, producing `dist`. Deploy only after owner visual review and the manual acceptance checklist pass. Confirm the hosting project's build command is `npm run build`, output directory is `dist`, and the intended branch is selected in the hosting dashboard.

Before production publication, verify the authoritative resume, current experience dates, all repository links, mobile controls, WebGL fallback, audio behaviour and performance on actual devices. Replace the relative SVG Open Graph image with an absolute, platform-compatible preview image if social sharing tests require it. Do not invent a canonical domain until one is configured.
