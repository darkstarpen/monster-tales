# Monster Tales — The Last Audience

A static Chinese illustrated story with thirteen chapters, six monster dossiers, six character side stories, and browser-local reading notes.

## Publish with GitHub Pages

1. Create a public repository named `monster-tales`.
2. Commit the contents of this directory to the `main` branch, keeping `index.html` at the repository root and all images in `assets/`.
3. In **Settings → Pages**, choose **Deploy from a branch**, **main**, and **/(root)**, then save.
4. Wait for the Pages deployment to finish. Use the website URL reported by GitHub Pages to share the story.

No build command, package installation, API key, database, or server is required. `.nojekyll` ensures these files are served unchanged. All asset URLs are relative so the site works under a repository subpath.

## Update

Copy the current website files from `../monster-story-web/dist/` into this directory while preserving `README.md` and `.nojekyll`, then commit and push to `main`.

## Reading data

Reading progress and personal notes remain in each visitor's own browser. Moving to a new website origin does not transfer previous browser notes automatically. Readers can export their old notes before moving.

## Credits

The monster illustrations and original monster rules belong to the creator. Characters, places, incidents, and thirteen-chapter narrative are adaptations created for this project. All rights reserved; public hosting does not grant permission to reuse the artwork or story.
