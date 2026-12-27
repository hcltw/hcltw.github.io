# Hsu-Chao Lai

Academic website built with [Fieldnotes](https://github.com/maxfettinger/fieldnotes) (Minimal preset, Pencil scheme). Use Hugo Extended 0.160.0 and Go 1.24. No Node build is needed.

Run `hugo server` for development or `hugo --minify` for a production build. The pinned Fieldnotes module is bundled in _vendor for offline builds. When updating it, run `hugo mod vendor` and retain its MIT license. GitHub Pages deployment is defined in .github/workflows/deploy.yml.

- Profile, interests and work history live in content/authors/admin. Talks and recruitment copy live in content/_index.md.
- The old Research index points to the homepage interests. The old topic URLs and /lab/ redirect to the lab site.
- Keep individual papers and optional cite.bib files in content/publication. Courses use content/course with data/course_feedback.
- Coffee and Postcards use the reserved layout until their content is ready.
- Custom styles live in assets/css. The locally hosted fonts include their OFL licenses in static/fonts.
- Retained code from the Hugo Blox starter is covered by LICENSE.md.
