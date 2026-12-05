# Development and review guidelines

- Keep changes focused and preserve existing work. Limit FW-WS01-T001 to the shared foundation and starter application. Defer FlexWrap-specific work, advanced CSS, animations, and 3D until their approved scope. Begin FW-WS02 only after independent acceptance of FW-WS01-T001.
- Use standalone, zoneless Angular and strict TypeScript and template checking. Keep shared APIs in `website-kit` and export them through its public API.
- Maintain static prerendering and avoid server runtime dependencies unless a task explicitly requires them.
- Keep dependencies compatible and review security implications when changing them. Give the user the exact local install command and wait for confirmation. Codex must never install dependencies automatically on the local machine. Keep global tooling and the DCP project and environment untouched.
- Add meaningful tests for behavior and run the relevant build, lint, tests, and static HTML verification after dependencies are installed.
- Keep styles simple and accessible. Avoid unrelated product-specific functionality.
- Review the entire change from the original task baseline to the current state, including intervening commits and all task changes. Regenerate the complete review artifacts after corrections and keep them in a temporary directory outside the repository.
- Require independent source review and recorded verification evidence before task acceptance.
- Never commit or push without explicit authorization.
