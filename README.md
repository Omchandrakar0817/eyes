# A letter in every language

Plain HTML, CSS and JavaScript. No build step.

## Run
`python -m http.server`, then open http://localhost:8000. (Opening index.html directly also works, without the music-reactive glow.)

## Deploy
Upload every file, including `.github`, to the `main` branch, then Settings → Pages → Source: GitHub Actions.
The photo and song are public to anyone with the link.

## Change
- Name, message and notes: `config.js`.
- Song: replace `song.mp3`.
- Photo: `photo.js` holds three prepared frames (open, half, closed eyes), so a new photo needs new frames and new `EYES` positions in `app.js`.

## Controls
Move the cursor (or drag a finger) over the face to stir the letters; click or tap for a ripple.
Scroll or pinch to zoom, drag to move, double-click to reset, tap for a note.

## Check
- [ ] Portrait forms, eyes blink about every 4 seconds
- [ ] Zoom and drag work on laptop and phone
- [ ] Song plays, pauses and mutes
