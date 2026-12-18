# Changelog

<!-- semifold:release version=0.3.1 -->
## v0.3.1

### Bug Fixes

- [`e014af1`](https://github.com/noctisynth/dsh-codex-provider/commit/e014af170d2a43e45b3ac8a520a6a3a8f76a6bea): Broaden DSH compatibility from the exact 0.3.0-rc.2 pin to the 0.3.x range `>=0.3.0-rc.2 <0.4.0-0`, including subsequent prereleases and patches while excluding 0.4 prereleases. Upgrade the development SDK to DSH 0.3.0-rc.4 and align Cordis, its plugin loader, and Schemastery with that host; admission tests now cover rc.2 through 0.3.x.
<!-- semifold:release:end -->

<!-- semifold:release version=0.3.0 -->
## v0.3.0

### Bug Fixes

- [`b72f793`](https://github.com/noctisynth/dsh-codex-provider/commit/b72f79338ae2216a8842a936dd133f3a14079df6): Pin the Codex legacy model catalog client_version to the current stable release, 0.177.4, without changing SIWC requests or introducing runtime version discovery.
- [`a823931`](https://github.com/noctisynth/dsh-codex-provider/commit/a823931d7bbe455b07f2ab0735d2637390b2485f): Adapt the plugin to DSH 0.3.0-rc.2, using per-Agent tool availability, host tool definitions for review context, and the current Cordis root context. DSH 0.3.0-rc.2 is the only supported host release; DSH 0.2.2 through 0.2.3-alpha.2 are no longer supported. Node.js ^24.22.3 || >=26.13.1 is now required, together with Cordis 4.2 and React 19.
<!-- semifold:release:end -->

<!-- semifold:release version=0.2.1 -->
## v0.2.1

### Chores

- [`ffdd164`](https://github.com/noctisynth/dsh-codex-provider/commit/ffdd164a597147674fc35fd5417f910d41854f67): Publish the root package and all four native platform packages through GitHub Actions OIDC trusted publishing instead of a long-lived npm token, retaining provenance and the existing Semifold and napi-rs release flow.
<!-- semifold:release:end -->

<!-- semifold:release version=0.2.0 -->
## v0.2.0

### Bug Fixes

- [`e9109e1`](https://github.com/noctisynth/dsh-codex-provider/commit/e9109e1aa44ca7ccbdf656800c3ae9513bc24919): Declare compatibility with DSH 0.2.3-alpha.2 while preserving the existing 0.2.2 support range. Keep host peer requirements aligned without changing the development SDK or runtime behavior.

### New Features

- [`03f8f02`](https://github.com/noctisynth/dsh-codex-provider/commit/03f8f025010652f97e71c4f61904e22370b83192): Add an optional HTTP or HTTPS model request proxy in ChatGPT settings. SIWC and Codex model requests use the configured proxy without falling back to a direct connection. Clearing it restores the default network settings; sign-in and other non-model requests are unchanged.
<!-- semifold:release:end -->

<!-- semifold:release version=0.1.2 -->
## v0.1.2

### Bug Fixes

- [`4e41e90`](https://github.com/noctisynth/dsh-codex-provider/commit/4e41e90b1e1159a689e62969e4d7e3684f784748): Update the DSH SDK to 0.2.2-rc.5 and declare support for the 0.2.2 family from rc.2 through the final release instead of enumerating individual RCs. DSH rc.1 is no longer supported, and Node.js 24.9 or newer is required. Preserve provider error codes and diagnostics using the official LlmError.fromFailure API.

    Pin the Codex legacy model catalog client_version to the current stable release, 0.170.0, without changing SIWC requests or introducing runtime version discovery.
<!-- semifold:release:end -->

<!-- semifold:release version=0.1.1 -->
## v0.1.1

### Bug Fixes

- [`57018ef`](https://github.com/noctisynth/dsh-codex-provider/commit/57018ef8fe5745acf677e350725bf3fbeb9d0f1a): Declare support for DSH 0.2.2-rc.2 and 0.2.2-rc.3 through engines.dsh while retaining support for 0.2.2-rc.1. Keep the existing SDK dependencies and runtime behavior unchanged.

### Chores

- [`d399c06`](https://github.com/noctisynth/dsh-codex-provider/commit/d399c0630678c52701affdf4395d1c64f23b03cb): Explain how to retry installation using the official npm registry when an out-of-date mirror reports that the package declares no bundle.
<!-- semifold:release:end -->

<!-- semifold:release version=0.1.0 -->
## v0.1.0

### Bug Fixes

- [`06f9c84`](https://github.com/noctisynth/dsh-codex-provider/commit/06f9c84607044e989ff3cbcaf8568388f0148b24): Send an explicit null payload for parameterless account RPC calls so DSH's required envelope field survives JSON serialization. Fix login HTTP 400 and verify the shipped React component's login and cancellation requests against the official host schema.
- [`4789d5a`](https://github.com/noctisynth/dsh-codex-provider/commit/4789d5a2829cf1ed57a65d37a90378d37002e351): Refresh account status explicitly after operations and when returning to the window. Stop replaying stale success notices and marking signed-out accounts as active. Replace account cards with compact rows, hide registration identifiers, use smaller add-account buttons, and require modal confirmation before logout.
- [`d08ab08`](https://github.com/noctisynth/dsh-codex-provider/commit/d08ab089b0fb1fc652b2fa8aae12b9348084a3b3): Reuse the active account's model catalog and concurrent catalog request until credentials change. Preserve streamed output items when the completion event has an empty output array, and retain visible content from previously saved empty replay snapshots. Fix missing tool-call context in later requests; validate native tool-result continuation and subsequent conversation against the public endpoint.
- [`64e0d0e`](https://github.com/noctisynth/dsh-codex-provider/commit/64e0d0ea350651c4de61d3fc0e6a7b24a2b62682): Send a stable request-scoped session-id header for Codex browser and device sign-in so ChatGPT Responses can use session cache affinity. Preserve the existing prompt_cache_key and leave SIWC and requests without a session ID unchanged.
- [`b72f793`](https://github.com/noctisynth/dsh-codex-provider/commit/b72f79338ae2216a8842a936dd133f3a14079df6): Use Codex 0.167.0 for the direct-login model catalog's client_version instead of the internal crate version. Restore GPT-6.1 Sol and GPT-6.1 Terra discovery while keeping the existing dynamic catalog and SIWC route.
- [`93017e8`](https://github.com/noctisynth/dsh-codex-provider/commit/93017e822d954b28b38639e7da8373358d919bfc): Fix compaction requests by omitting parameters unsupported by Sign in with ChatGPT. Preserve public provider error details and map failures to DSH classifications so context overflow can trigger host recovery. Persist cleared tokens after terminal refresh failures before prompting for sign-in, while retaining the account registration and credentials on temporary failures.
- [`0ba9124`](https://github.com/noctisynth/dsh-codex-provider/commit/0ba91242f1a73e69d9d94364aea59fc4ab6a4992): Align host peer dependencies with the installed DSH 0.2.2-rc.1 runtime and Cordis 4.1. Validate registration with those official packages and install the local Windows build through the desktop CLI without a compatibility exemption.
- [`b0c0827`](https://github.com/noctisynth/dsh-codex-provider/commit/b0c0827ea6bdad29271a458c6a0035e152265455): Exclude Codex Ultra from the provider's reasoning capabilities because it requires multi-agent orchestration and is not a valid Responses effort. Keep the model's other supported efforts, including Max, without silently changing saved selections.
- [`ce04c37`](https://github.com/noctisynth/dsh-codex-provider/commit/ce04c3769a6d1de80b096407b10c02716693bfd0): Preserve conversation prefixes when application instructions and tools change. Use advertised Codex incremental-model metadata rather than a model-name whitelist, expose system and native tool updates separately, append scoped developer instructions and additional_tools in history, and retain valid reasoning-effort checkpoints. Keep SIWC, auxiliary calls, and models without advertised support on the existing projection.
- [`ee3738a`](https://github.com/noctisynth/dsh-codex-provider/commit/ee3738a54041d7376fc298303c70c16922c80519): Make login cancellation easier to find with a small outlined button in a separate footer below account choices and browser authorization status.
- [`e27098b`](https://github.com/noctisynth/dsh-codex-provider/commit/e27098bc55b2e588d531865a3248cea4c0d92a93): Simplify the login chooser into lightweight rows, label existing accounts as reauthorization and new accounts explicitly, and show a spinner only while waiting for authorization. Animate option arrows on hover and keyboard focus while respecting reduced-motion preferences.
- [`aee3d46`](https://github.com/noctisynth/dsh-codex-provider/commit/aee3d4657b47ad9ffa531ddcd35c050fcf18628d): Restore a subtle bordered container around login choices and authorization status so account actions remain distinct from the surrounding account list and model guidance. Preserve compact rows and arrow hover animations.
- [`960e072`](https://github.com/noctisynth/dsh-codex-provider/commit/960e07269694f3b88f59b81740956553e477596e): Add clear space around the settings logo and unify account, login-method and device-code panels with compact rows and a consistent action footer. Show saved-account avatars and distinguish adding an account from cancelling login.

    Use user-facing ChatGPT sign-in and plan wording instead of registration terminology or the SIWC acronym, while retaining existing authentication routes and credentials.

- [`5bd5af2`](https://github.com/noctisynth/dsh-codex-provider/commit/5bd5af27a30c458ff4f193102721c4abbfb707eb): Trim excess whitespace in the OpenAI logo viewport so its visible size matches neighboring DSH icons while preserving the official artwork geometry and proportions.
- [`cc4bd75`](https://github.com/noctisynth/dsh-codex-provider/commit/cc4bd75e038752b331223e01ea74f580c96c8de6): Preserve completed native response items and encrypted reasoning when terminal stream notifications are sparse. Replay native items in protocol order independently of display block order, invalidate stale replay after visible content changes, keep compatible saved histories readable, and explicitly request encrypted reasoning alongside search sources.
- [`3571d50`](https://github.com/noctisynth/dsh-codex-provider/commit/3571d50361f93354116aac5bc46d906a825eac65): Pass the current model context window to DSH for model switching and compaction. Include the standard OpenAI error message when a request fails, while retaining status-only errors for nonstandard responses.
- [`a948e64`](https://github.com/noctisynth/dsh-codex-provider/commit/a948e64859ca5392f5347f0a4380d3bebf4a851a): Show readable reasoning effort names matching Codex's Simplified Chinese interface while preserving model capabilities, default efforts, and request identifiers.
- [`eb0845d`](https://github.com/noctisynth/dsh-codex-provider/commit/eb0845d99710947ea7340440101ce84ae885d622): Expose server-advertised reasoning efforts and defaults through native model metadata and DSH exact-model resolution. Enable the normal model selector to offer valid efforts without hardcoded model tables or extra catalog requests. Preserve per-lookup cancellation while sharing catalog loads.
- [`b546bb5`](https://github.com/noctisynth/dsh-codex-provider/commit/b546bb5726e776ac55a586cca12725ddba137796): Display account and web search option labels in closed Select controls instead of internal configuration values, including before the popup first opens.
- [`38bb868`](https://github.com/noctisynth/dsh-codex-provider/commit/38bb8684729a66b97d15453331e5d03a986b62f7): Unify account display, approval and search preferences with DSH-style settings rows, compact selection menus and a switch. Forward button refs for correct React 18 menu positioning and focus.

    Explain configuration-file replacement failures caused by editor locks or write permissions instead of showing a generic save error. Preserve atomic host writes and keep private filesystem details out of the UI.

- [`b17ecab`](https://github.com/noctisynth/dsh-codex-provider/commit/b17ecabfc4ebf2a300a81e4bbfef64808d542a01): Use Select controls for account display and search scope. Mount options within their owning settings dialog so they remain visible and interactive above the host overlay and inside native modal dialogs. Preserve keyboard selection and return focus without closing the outer dialog on Escape.
- [`ba007b4`](https://github.com/noctisynth/dsh-codex-provider/commit/ba007b4e386fdbfb88d8e0a9af6655a66d4a5192): Explain account display, approval and web search settings in user-facing language. Clarify that official Auto reviews with the conversation model without an additional ChatGPT reviewer call.
- [`f95bc2f`](https://github.com/noctisynth/dsh-codex-provider/commit/f95bc2f33e7f6c55f80d2cca5e4aaba924df4469): Preserve transport errors while reading Responses event streams so network interruptions use DSH TRANSPORT and read timeouts use TIMEOUT instead of PROVIDER_ERROR. Keep actual parsing failures classified as protocol errors.
- [`6d15a2d`](https://github.com/noctisynth/dsh-codex-provider/commit/6d15a2d7d148792a0c0ce209fc46af9bb34b802c): Fix continuation after image-reading tools by preserving text and images in the same Responses function result. Retain call IDs, content order, image detail, attachment offloading and existing text-only tool output formatting.

### Chores

- [`593f75f`](https://github.com/noctisynth/dsh-codex-provider/commit/593f75fa162b1cdcec17115c0d3dc82aaecef33a): Add a concise Chinese README with Desktop and Web profile installation, sign-in and model-selection entry points, and essential account-usage notes. Include a rendered settings overview with sample data and ship its image asset with the package. Explain OpenAI's SIWC integration guidance, legacy sign-in policy risks and the current capability differences.

### New Features

- [`d099a66`](https://github.com/noctisynth/dsh-codex-provider/commit/d099a6698d6c196517af77ec8d028fbecdd8ddc2): Redesign ChatGPT settings with React, shadcn/ui and prefixed Tailwind utilities that follow DSH theme tokens. Add compact account cards, browser authorization feedback and accessible status messages. Keep account actions in a separate hook, share the host React runtime, bundle UI dependencies, and remove plugin styles on disposal.
- [`3db3584`](https://github.com/noctisynth/dsh-codex-provider/commit/3db3584b4d267aac262befe93ae9a85436e7b27e): Report Responses cache writes as a separate DSH usage bucket and subtract both cache reads and writes from ordinary input, preserving total and reasoning token accounting.

    Expose the configuration_update capability for legacy browser and device-code sign-in. On explicitly supported models, preserve the request-level reasoning baseline and replay effort updates at their original positions. Reset the baseline when account, model, instructions, tools or history changes; exclude SIWC and auxiliary requests.

- [`7f433ad`](https://github.com/noctisynth/dsh-codex-provider/commit/7f433ada7193e1edceee67d656d3ac0d7f17615e): Integrate ChatGPT login and account management into DSH settings and the plugin configuration panel, using host credential events to refresh the normal model selector. Add a browser companion and authenticated host RPC without exposing credentials or authorization URLs. Migrate handwritten code to TypeScript with tsdown/Rolldown builds and Oxc tsrs checking; retain official napi-rs native bindings.
- [`d0946cd`](https://github.com/noctisynth/dsh-codex-provider/commit/d0946cd8e398a783b97c6c519bb4102b4b876246): Declare native build targets for Windows x64 MSVC, macOS arm64 and x64, and Linux x64 GNU/glibc. Add matching native CI builds, packed-addon loading tests, and complete artifact collection through the existing napi-rs tooling. Keep Semifold release ownership and do not publish from the build workflow.
- [`18bc0b0`](https://github.com/noctisynth/dsh-codex-provider/commit/18bc0b0002b263470d6fb0a43ee1b6c8d7ec8fe6): Distribute the plugin as the unscoped dsh-chatgpt-rs package while preserving native binary and internal account identities. Add full quality and four-target package checks, followed by Semifold-managed release PRs and npm/GitHub publishing with provenance from the public source repository. Keep registry publication credentials separate from validation jobs.
- [`9cf8a6d`](https://github.com/noctisynth/dsh-codex-provider/commit/9cf8a6dac48f0eb13ac9dc1672c81928b5b4996b): Add the Cordis plugin bundle, DSH authorization flow and credential transactions, and native message, tool, stream and encrypted replay translation. Include host attribution and lifecycle cancellation. Build a Windows x64 package for local desktop validation; real-account acceptance remains pending.
- [`5c8a1f8`](https://github.com/noctisynth/dsh-codex-provider/commit/5c8a1f8868014e8d5f168ec86697cbd3487a9a63): Fall back from the official account avatar to Gravatar, then to a name or email initial when no image is available. Keep more space beside login option arrows after their hover animation.
- [`878e110`](https://github.com/noctisynth/dsh-codex-provider/commit/878e110f288575c3b935177ca36f9e0ca97091a7): Add an image detail selector with Automatic, Low, High and Original options. Save the preference through DSH settings and apply it to retained image inputs in native Responses requests. Include Chinese and English labels while preserving automatic behavior by default.
- [`05f8d77`](https://github.com/noctisynth/dsh-codex-provider/commit/05f8d77321163786240a6c4d7a5692d351a50f46): Enable built-in web search for legacy Codex browser and device-code accounts after live verification. Reuse the existing Responses requests, citations, conversation replay, search settings and shared DSH search provider.
- [`d1fdc6c`](https://github.com/noctisynth/dsh-codex-provider/commit/d1fdc6c29fdff7dc3be0a72703feb5fb426aefb7): Add native Codex legacy browser OAuth and device-code login alongside SIWC, using shared account and authorization UI with login-method labels and device-code progress. Browser and device logins update the same legacy account while retaining SIWC credentials separately.

    Route model discovery and Responses through the selected account's authentication backend. Keep legacy token exchange, verified identity, refresh rotation and local logout separate from SIWC registration and revocation. Complete real-user authorization and legacy inference acceptance before production delivery.

- [`bf8a34e`](https://github.com/noctisynth/dsh-codex-provider/commit/bf8a34ebb1baf1ff123faf7747235fea9f198fde): Enable subscription quota and image generation for legacy browser and device-code accounts while keeping both capabilities disabled for SIWC. Show server-reported usage windows, reset times, plan and credits under the corresponding account, with manual refresh and localized failure feedback.

    Register a capability-aware ChatGPT image generation tool using the existing credential renewal and cancellation lifecycle. Store generated images through DSH attachments and display replayable image results without adding Base64 or image payloads to model history.

- [`bbe217c`](https://github.com/noctisynth/dsh-codex-provider/commit/bbe217cf4020d4d2fb6efeb3800cc1ddb6d54cc6): Localize account settings, sign-in panels, sidebar menus and confirmation dialogs with the official DSH locale library. Support Chinese and English, follow live host language changes, and fall back to English for other languages.

    Add back navigation when choosing a login method without starting authorization or changing credentials. Restore SIWC account badges and label legacy methods as 过时 in Chinese. Simplify React conditional rendering and reuse cn for conditional classes.

- [`6bac96f`](https://github.com/noctisynth/dsh-codex-provider/commit/6bac96f1fb89795220ca03d04d79fb124f30b3a8): Establish the napi-rs native core and official ChatGPT subscription model catalog support, with typed bindings and Semifold release configuration. Authentication and DSH integration remain under development.
- [`f62ff77`](https://github.com/noctisynth/dsh-codex-provider/commit/f62ff773ad6361087f8028fbb6c72026698c2fc0): Support native image input for models advertising vision capability. Read verified images through DSH's attachment service and send them as Responses input_image data URLs, preserving image order and conversation history. Keep host text-only projection and offloaded-image placeholders.
- [`c8fcbe9`](https://github.com/noctisynth/dsh-codex-provider/commit/c8fcbe912d0020be1612e4b0a382ffc5193578f6): Add native ChatGPT authorization attempts with loopback callbacks, dynamic client registration, PKCE, OIDC identity validation and explicit cancellation. Keep credential records backend-only and expose account summaries separately. Session renewal and DSH integration remain under development.
- [`4871f31`](https://github.com/noctisynth/dsh-codex-provider/commit/4871f319371eb2f8f83d819392bdf388a9545c0e): Add localized ChatGPT Rust display names and descriptions, an original chat-and-code icon, and exported display resources for DSH plugin lists and details.
- [`ad07e60`](https://github.com/noctisynth/dsh-codex-provider/commit/ad07e603a87377a400e52b63808c0906805f971f): Restore the settings header icon and use the official OpenAI Blossom in the header and settings navigation. Preserve verified optional OIDC name and picture claims and show account avatars, names and email addresses. Keep older sessions readable and use initials when an avatar is unavailable.
- [`34f91d0`](https://github.com/noctisynth/dsh-codex-provider/commit/34f91d0c29ce34599f45f2c0e8ccf52bafc8c638): Expose simple native boolean capabilities in account summaries and share the same legacy definition between browser and device-code sign-in. Use capabilities for built-in web search and remote revocation decisions; keep quota, image generation and connectors disabled until available in the plugin.

    Keep legacy conversations working with saved search preferences, report dedicated search as unavailable, and allow turning search off from settings. Show Chinese and English availability text while preserving existing account, model and user preference checks.

- [`ec06d81`](https://github.com/noctisynth/dsh-codex-provider/commit/ec06d81f401016a032cbd71b8db448769552c628): Improve quota bars and reset countdowns, show Pro tier names consistently, and display legacy account quota in the ChatGPT sidebar. Add configurable shared automatic refresh and manual refresh from the account menu.
- [`78c9e7d`](https://github.com/noctisynth/dsh-codex-provider/commit/78c9e7d494439a9c324b539f54443cdeb65f3923): Add the native public Responses transport and napi-rs object stream. Enforce store=false and stream=true, preserve terminal failure distinctions, require ChatGPT plan permission and support explicit cancellation. DSH message and tool translation remain under development.
- [`3e81d65`](https://github.com/noctisynth/dsh-codex-provider/commit/3e81d65ec05cb2073c71c5cdecfcc0fa37c07c49): Add opt-in ChatGPT review for host-required approvals while preserving the session sandbox and human approval when disabled. Keep the dedicated reviewer out of normal model lists and reject unavailable or invalid decisions.

    Add official web search with off, ChatGPT-only and all-model modes, including cited sources and reversible selection of the shared DSH search provider. Preserve search output in conversation replay.

    Fix switching the sidebar account back to DeepSeek by submitting preferences through the host settings service and releasing the replacement slot before reentrant updates.

- [`4ea8277`](https://github.com/noctisynth/dsh-codex-provider/commit/4ea8277ec5f11436a52ec7aa08a3704c412e9469): Add native session renewal, refresh-token rotation, logout revocation and local credential clearing. Preserve verified profile fields and issued registrations. Support fresh authorization retries after invalid_grant without registering a different client. DSH persistence and real-account validation remain under development.
- [`a2f708d`](https://github.com/noctisynth/dsh-codex-provider/commit/a2f708d3b498fa143020dac3cfcd866edabcc062): Derive a stable, bounded Responses prompt_cache_key from the DSH session ID for SIWC and legacy sign-in. Preserve the key across turns and restored sessions, and omit it for requests without a session ID. Keep the existing SSE transport.
- [`a948e64`](https://github.com/noctisynth/dsh-codex-provider/commit/a948e64859ca5392f5347f0a4380d3bebf4a851a): Allow choosing DeepSeek or ChatGPT for the sidebar account entry through persisted DSH settings. Show the active ChatGPT account and keep it synchronized with account actions; restore the original DeepSeek component when switched back or unloaded.
- [`a2f1c3f`](https://github.com/noctisynth/dsh-codex-provider/commit/a2f1c3fef542dfad256513d358681f8354abc2c1): Open a compact account menu from the ChatGPT sidebar entry with settings, restoring the DeepSeek entry, and confirmed logout. Reuse the host React DOM runtime and the existing account actions.

### Refactors

- [`227aa56`](https://github.com/noctisynth/dsh-codex-provider/commit/227aa562d39a16653e1bbc3cadddb1e23284d732): Separate native binding data types, model catalog mapping and preference validation by responsibility. Standardize TypeScript and configuration with Biome using single quotes, two-space indentation and Tailwind support, and provide one check entry for Rust, tsrs and Biome.

    Replace Radix primitives with Base UI while retaining host React sharing, modal portal ownership, keyboard interaction and focus restoration. Co-locate shadcn and Base UI licenses with UI components and include both in distributed packages.
<!-- semifold:release:end -->
