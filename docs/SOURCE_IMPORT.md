# Source import plan

The repository currently contains an initial README and project-design documentation. **The live website code has not been imported.** Do not treat scraped page text or a screen recording as the editable project.

## Obtain the source
From the existing Astra / ChatGPT Site project, supply an export of the original editable implementation, if the builder offers one. Ideally include:

- HTML/React/TypeScript/JavaScript source, as applicable
- package manifest and lockfile
- bundler/framework configuration
- 3D models, fonts (only assets with redistribution rights), textures, images, and other locally required assets
- CSS and animation/scroll controller code
- README/build instructions
- any deployment configuration that is safe to share

If direct export is unavailable, use the original project editor's available source/export controls or obtain the underlying project files from the environment where it was built. Avoid using a rendered webpage as an assumed exact replacement.

## Before public push
1. Review files for API keys, tokens, passwords, private endpoints, employer/client identifiers or confidential materials.
2. Add a suitable .gitignore for build outputs, caches, dependencies, environment files, and local credentials.
3. Preserve package lockfile for reproducible builds.
4. Check asset licenses; do not commit third-party fonts unless licensed for redistribution.
5. Confirm the project builds, runs and matches the current deployed version.
6. Document any differences or inaccessible components.

## Version-control approach
- `main`: stable verified source and documentation.
- Feature branches and pull requests for later design iterations.
- Include commit messages explaining meaningful changes, especially camera, animation, scroll and scene architecture.

## Next milestones
- Import original source without recreating/replacing it.
- Run dependency and security review.
- Confirm basic build/test and preview.
- Compare against the live published prototype.
- Then begin the planned Systems Lab content curation.

Do **not** describe this repository as a deployable copy of the live site until the import and verification are complete.
