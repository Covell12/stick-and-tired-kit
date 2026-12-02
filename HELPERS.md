# Helping make Stick and Tired videos

This kit makes the Shorts for **Stick and Tired** (@stickandtiredtv), owned by Covell Bernstein. A helper runs their own Claude with this kit, and that Claude makes the videos. Everything it needs to know is in `CLAUDE.md` and `GUIDE.md`.

## What the owner does once

1. **GitHub:** add the helper as a collaborator (repo Settings → Collaborators → Add people), so their Claude can push episodes and kit fixes. Without that, they can fork the repo and send pull requests.
2. **YouTube, pick one:**
   - give the helper access to the channel in YouTube Studio (Settings → Permissions → Invite, role Editor), so their Claude can upload videos as Private, or
   - don't give access: the helper sends the finished files and the owner uploads them.

## What the helper does once

1. **Claude:** use the Claude desktop app with **Claude in Chrome** (the browser extension) installed and signed in. The kit uses Chrome to research, download photos and footage, make voices on ElevenLabs and upload to YouTube.
2. **Downloads folder:** in the Claude desktop app, choose "Add folder" from the + menu and connect your Downloads folder. That is how voice files and media packs get from Chrome into Claude's workspace.
3. **GitHub:** accept the collaborator invite, and connect GitHub to Claude if it asks.
4. **ElevenLabs** (narrated episodes only): make a free account at elevenlabs.io and stay signed in in Chrome. Without it, the kit uses its built-in voice.
5. **YouTube** (only if the owner gave you access): stay signed in to that Google account in Chrome.

Then start a new chat and paste the prompt below. Fill in the two lines in brackets.

## The prompt

```
I'm helping make Shorts for the YouTube channel Stick and Tired (@stickandtiredtv). The owner is Covell Bernstein. The video kit is the GitHub repo Covell12/stick-and-tired-kit.

1. Add that repo to this session and clone it. Read CLAUDE.md, HELPERS.md and GUIDE.md from top to bottom, then run `bash tools/setup.sh`. Follow the guide's workflow and every check exactly. The guide is the rulebook; don't change the house style.
2. Before you pick a story, run `git pull` and look at src/episodes/ and the set log in GUIDE.md so you don't repeat one Covell already made.
3. Make: [a narrated episode / a 20-second edit] about [the story, or "suggest three current stories and let me pick"].
4. For an edit: before you start, tell me which photos or clips of people would help and wait for me to send them. They go in public/<episode>/owner/ and are never committed. I'll add the song in the YouTube app, so tell me which song you cut it to, and send me the video plus the beat-guide copy.
5. Covell is the owner. Wherever the guide says "the owner's yes", that is Covell's yes, and I'll ask him. Never make a video Public or Unlisted, and never schedule one.
6. Uploading: [I have Editor access to the channel, so upload finished, checked videos as Private / I don't have channel access, so send me the finished files and I'll pass them to Covell]. Narrated episodes can be uploaded; edits with an app song go through the phone, so send me those.
7. When a video is done, commit the episode and any kit fixes with a clear message and push (or open a pull request if you can't push). Add anything you learned to GUIDE.md section 10, so Covell's Claude learns it too.
```

## Things to know

- **Two kinds of Short:** the narrated stickman episode (GUIDE sections 1 to 2b) and the 20-second edit (section 2c). Both have checks that must pass before rendering.
- **Photos of people never go in the repo.** The repo is public. Owner-sent photos live in `public/<episode>/owner/`, which git ignores.
- **Sound effects are real recordings only,** from the kit or a CC0 library. Nothing is generated.
- **Lessons go back into the kit.** If you find something that works or breaks, write it in GUIDE.md section 10 and push it, so both Claudes stay in step.
- **Two Claudes working at once:** pull before starting and push when done. If both of you edit GUIDE.md, git may ask you to merge; Claude can do that.
