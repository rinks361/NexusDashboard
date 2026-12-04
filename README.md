# NEXUS // OS — Interactive iPad Pro & Desktop Cyber-Telemetry Simulator

A zero-dependency, offline-ready Progressive Web App (PWA) served locally from your Windows PC to run fullscreen on your **iPad Pro** (or any browser). It creates a living, interactive high-tech cyber-ops workspace with a 3D wireframe globe, dramatic target-lock zooms, floating telemetry windows, fake hacker typing, and 4 switchable themes.

## Quick Start (Windows PC -> iPad Pro)

1. Double-click **`START-SERVER.bat`** in this folder.
2. If Windows Defender Firewall prompts for Node.js access, click **Allow** on Private/Domain networks.
3. Look at the terminal banner for the **iPad Pro (LAN)** URL (for example `http://192.168.1.42:8787`).
4. On your **iPad Pro**, open **Safari** and enter that URL.
5. For borderless fullscreen app mode on iPadOS:
   - Tap Safari's **Share** button.
   - Choose **Add to Home Screen**.
   - Launch **NEXUS OS** from your Home Screen.

> Both your Windows laptop and iPad Pro must be on the same Wi-Fi network (and client isolation must be disabled on the router).

## Hosting on GitHub Pages (Recommended for iPad Pro)

If your work/guest Wi-Fi blocks local device-to-device connections, you can host `public/` on **GitHub Pages** for free over HTTPS (and run completely offline from your iPad Home Screen):

1. Create a new empty repository on GitHub (e.g., `nexus-ops` — Public for free GitHub accounts).
2. In this folder, commit and push to `main`:
   ```powershell
   git add .
   git commit -m "Initial NEXUS OS"
   git remote add origin https://github.com/<your-username>/nexus-ops.git
   git push -u origin main
   ```
3. In your GitHub repo, go to **Settings -> Pages -> Build and deployment -> Source** and select **GitHub Actions**.
4. Once the deploy workflow finishes (~30s), open `https://<your-username>.github.io/nexus-ops/` in **Safari** on your iPad Pro, tap **Share -> Add to Home Screen**, and launch fullscreen anytime without needing your laptop server!

## Interactive Controls

- **3D Wireframe Globe**: Drag with 1 finger to spin; pinch with 2 fingers to zoom (or use mouse wheel); tap any glowing city beacon for a dramatic target-lock zoom; double-tap empty space to reset to orbital overview.
- **Floating Windows**: Drag titlebars to move, drag bottom-right corner to resize, tap `PIN` to prevent autonomous closing, `MAX` to expand, or `X` to close.
- **Fake Hacker Typing**: Mash any keys on an iPad keyboard (or tap the **TYPE** dock button / tap inside the code window) to stream infinite procedurally generated systems code. Press **Enter** (or tap **EXEC**) to run synthesized commands.
- **Bottom Macro Dock**:
  - **TRACE**: Fires a multi-hop geodesic trace across global hubs and zooms in on the destination.
  - **SAT LOCK**: Performs a dramatic zoom-in with rotating rangefinder reticles.
  - **DECRYPT**: Launches an interactive live cipher decryption overlay.
  - **SURGE**: Boosts telemetry bandwidth, waves, and orbital velocity.
  - **BREACH**: Triggers a tactical red-alert perimeter pulse and firewall containment sequence.
  - **PROMPT (`Alt+P`)**: Summons an interactive technobabble operator request popup whose action buttons launch matching full-screen background spectacles (`MATRIX`, `NEURAL`, `TUNNEL`, `LIDAR`, `SHIELD`), stream execution logs, and smoothly return to the 3D Globe when complete.
  - **+ WINDOW**: Spawn any of the 13 interactive modules (`Code Stream`, `Schematic Architecture`, `Analytics Data Lab`, `Orbital Telemetry`, `RF Waterfall`, `Biometric Iris Scan`, `Deep Packet Inspector`, `Telemetry Graphs`, `Network Topology`, `3D Vector Scan`, `Hex Memory`, `Free-Vector Polar Radar`, `System Logs`) or click **RANDOMIZE WORKSPACE**. Covered unpinned windows automatically swoop closed to prevent messy overlap.
  - **LAYOUT**: Smoothly swoop and glide open windows between Perimeter and Cascade formations.
  - **SHUFFLE (`Alt+R`)**: One-tap workspace shuffle that swoops in a brand-new set of randomized screens.
- **Top HUD**: Switch **Director Mode** (`AUTO`, `HYPER`, `MAN`), **Themes** (`OPS`, `MTX`, `AERO`, `ALRT`), **Background Scene (`BG`, `Alt+G`)** across 6 interactive full-viewport backgrounds, **AI Expression Waveform**, **SFX** (synthesized Web Audio effects, muted by default), **IPAD**, and **ZEN**.
