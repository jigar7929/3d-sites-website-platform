# Development and review guidelines

- Keep changes focused, preserve existing work, and review the full diff before delivery.
- Use standalone, zoneless Angular and strict TypeScript and template checking. Keep shared APIs in `website-kit` and export them through its public API.
- Maintain static prerendering and avoid server runtime dependencies unless a task explicitly requires them.
- Keep dependencies compatible and review security implications when changing them. Do not change global tooling.
- Add meaningful tests for behavior and run the relevant build, lint, tests, and static HTML verification after dependencies are installed.
- Keep styles simple and accessible. Avoid unrelated product-specific functionality.
- Never commit or push without explicit authorization.
