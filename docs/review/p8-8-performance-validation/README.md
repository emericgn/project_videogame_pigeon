# P8.8 Performance Validation

Captured on 2026-06-23 from local Vite preview at `http://127.0.0.1:44219/?e2e=1`.

Screenshots:

- `desktop-dense-city.png`: place_republique_strike, 960x540
- `mobile-dense-city.png`: place_republique_strike, 375x667
- `desktop-metro.png`: stalingrad_ticket_court, 960x540
- `mobile-metro.png`: stalingrad_ticket_court, 375x667
- `desktop-nature.png`: bois_vincennes_night_clearing, 960x540
- `mobile-nature.png`: bois_vincennes_night_clearing, 375x667

FPS samples are in `fps-samples.json`. All captures used `window.__PARIS_PIGEON_DEBUG__.performance.frameRate` after at least 120 sampled frames.

Result: every capture reported `averageFps: 120`, minimum rolling FPS from
118.5 to 119.8, and an empty browser error list.
