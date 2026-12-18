dsh-codex-provider: patch:fix
---

Broaden DSH compatibility from the exact 0.3.0-rc.2 pin to the 0.3.x range `>=0.3.0-rc.2 <0.4.0-0`, including subsequent prereleases and patches while excluding 0.4 prereleases. Upgrade the development SDK to DSH 0.3.0-rc.4 and align Cordis, its plugin loader, and Schemastery with that host; admission tests now cover rc.2 through 0.3.x.
