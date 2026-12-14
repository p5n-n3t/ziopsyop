# Production rendering audit, 14 December 2026

Before changes, Chrome visited all 15 sitemap routes at 1440×900 and 375×812 with WebGL disabled. All 30 requests returned HTTP 200. All 30 rendered the global “Connection interrupted” screen in place of the investigation. Reloading in a fresh context reproduced it. The media-war console reported “Paper Shaders: WebGL is not supported in this browser”. The general error screen also attributed the failure to a new deployment without evidence of a deployment.

Baseline viewport screenshots and per-route observations are stored in the accompanying local audit directory. The no-WebGL run measures fallback behavior. Normal-motion exhibits and menus require a separate rendering pass.
