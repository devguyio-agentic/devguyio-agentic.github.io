# Gist HTML Preview

Preview an HTML file on GitHub Gist, rendered in a sandboxed frame.

Fork of [gistpreview/gistpreview.github.io](https://github.com/gistpreview/gistpreview.github.io)
(MIT), with the rendering hardened: gist content is loaded into an iframe with
`sandbox="allow-scripts"` (no `allow-same-origin`), so previewed code runs on a
null origin and cannot touch the preview site. Error paths use `textContent`
only, and the gist id is validated before the API URL is built. No external
dependencies.

## Usage

1. `https://devguyio-agentic.github.io/?:gist_id`

   Preview **index.html** or **the first file** in the gist.

2. `https://devguyio-agentic.github.io/?:gist_id/:file_name`

   Preview a specific **file_name** in the gist.

## Notes

- The GitHub API is called unauthenticated: up to `60` requests per hour per IP.
- Sandboxed preview means gist pages relying on `localStorage`, cookies, or
  relative URLs won't behave exactly as on a real origin. Self-contained HTML
  files preview identically.
