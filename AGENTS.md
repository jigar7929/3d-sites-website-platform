# Development and review guidelines

- Keep changes focused and preserve existing work. FW-WS01 through FW-WS06 are implemented, and the FlexWrap inquiry implementation is accepted for development continuation.
- FW-WS07-T002 covers FlexWrap SEO and uses `https://www.flexwrapsolution.com` as the production origin. Product photographs (T001) and domain and hosting configuration (T003) are separate pending tasks. Keep indexing disabled until release approval and protect all preview deployments from indexing.
- The FlexWrap production release still requires Turnstile and Resend configuration, rate limiting for `/api/inquiries`, deployment, and live email verification.
- Keep independent client applications in one Angular workspace. Keep client configuration and content independent of its presentation so the corporate layout can be replaced without rewriting business data. Shared UI is optional.
- Use standalone, zoneless Angular and strict TypeScript and template checking. Keep shared APIs in `website-kit` and export them through its public API.
- Maintain static prerendering and avoid server runtime dependencies unless a task explicitly requires them.
- Keep dependencies compatible and review security implications when changing them. Give the user the exact local install command and wait for confirmation. Codex must never install dependencies automatically on the local machine. Keep global tooling and the DCP project and environment untouched.
- Add meaningful tests for behavior and run the relevant build, lint, tests, and static HTML verification after dependencies are installed.
- Keep styles simple and accessible. Avoid unrelated product-specific functionality.
- Review the entire change from the original task baseline to the current state, including intervening commits and all task changes. Regenerate the complete review artifacts after corrections and keep them in a temporary directory outside the repository.
- Require independent source review and recorded verification evidence before task acceptance.
- Never commit or push without explicit authorization.
