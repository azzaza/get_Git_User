# GitHub user lookup

A small browser application for looking up GitHub users by username and keeping a local list of profiles. It uses HTML, CSS, JavaScript and the public GitHub REST API.

![A GitHub profile displayed in the application](docs/user-search.jpg)

## Run and use

Open `index.html` in a browser, enter a GitHub username such as `octocat`, and click **search**. An internet connection is required. No package installation or build step is needed.

A successful lookup adds a profile card with the avatar, name, username, numeric ID, location and GitHub administrator flag. Click the profile name to open it on GitHub. To remove an entry, hover over its card and click **X**. The list is stored in the browser's local storage and appears again after a reload; storage is specific to the browser and the address used to open the app.

You can alternatively serve the folder locally using `python -m http.server` and open the address shown in the terminal.

## Error handling and security

- GitHub API requests are unauthenticated and subject to rate limits.
- A missing username, API rate limit, GitHub service error and network failure show different messages.
- Profile data is added as text, not interpreted as HTML. Profile links and avatar URLs are accepted only from GitHub's HTTPS hosts.
- The saved user list is local to this browser and is not synchronized to GitHub.

## Verification

Checked in Chromium with mocked GitHub responses: profile rendering with HTML-like text, rejection of untrusted image/link URLs, distinct 404/rate-limit/server/network messages, duplicate detection, removal from the saved list, and suppression of repeated Enter submissions while a request is pending. No automated test suite is included.

## Files

- `index.html`: interface and most styles.
- `script.js`: API requests, profile rendering and local storage.
- `style.css` and image files: project assets; the page currently defines its styles in `index.html`.
