# Sergey Adamyan’s portfolio

Static site with agentic AI case studies, professional experience, education, and a searchable archive of public GitHub repositories.

## Local preview

Run `python3 -m http.server 8770 --bind 127.0.0.1 --directory public` from the repository root and open <http://127.0.0.1:8770/>.

Edit the case studies and experience in `public/index.html`. The standalone archive in `public/projects.html` records the public repository inventory at the review date shown on that page. `public/resume.html` contains the printable résumé. GitHub Actions deploys the `public/` directory on pushes to `main`.
