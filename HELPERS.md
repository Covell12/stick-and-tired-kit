# Helping with Stick and Tired

Welcome. This page walks you through how the channel's videos get made and how to set up your own Claude to make them. It assumes you've already joined the GitHub repo and the YouTube channel. Setup takes about 15 minutes, and after that you mostly just answer Claude's questions.

## How it works

**The channel.** Stick and Tired (@stickandtiredtv) posts funny YouTube Shorts about the news. Covell owns it.

**Claude does the work.** You tell Claude what story you want. Claude researches it, writes it, makes the video, checks it and gets it ready to post. You check it and say yes or no.

**This repo is the kit.** It holds everything Claude needs: the code that draws the videos, the stickman, the sets, the sounds, and the rulebook (`GUIDE.md`). Covell's Claude and your Claude use the same kit. When one of them learns something, it writes it into the guide and pushes it, so the other one knows it next time.

**There are two kinds of video.**

1. **Narrated episode** (about 40 seconds). A stickman acts out a news story while a voice tells it. The voice comes from ElevenLabs, a voice website Claude runs in your Chrome. If you don't have an account, Claude uses a built-in voice instead.
2. **Edit** (about 20 seconds). Real photos and clips cut fast to a popular song, with a few short words on screen: numbers and short quotes. You add the song yourself in the YouTube phone app, because YouTube only allows its library songs to be added there. Claude cuts the video to the song's beat and gives you a copy with ticks on the beat so you can line it up.

**What Claude does on its own:** research with sources, writing, animation, sound effects, its checks (facts, timing, how much moves on screen, text rules), rendering, and uploading as Private if you have channel access.

**What only you can do:**
- pick or approve the story
- send photos or clips of people for edits (Claude won't download photos of real people on its own)
- add the song in the YouTube app for edits
- say yes before anything goes beyond Private

## Set up (once)

1. **Get the Claude desktop app** and sign in.
2. **Install Claude in Chrome**, Claude's Chrome extension, and sign in with the same Claude account. Claude uses your Chrome to look things up, download photos and footage, make voices on ElevenLabs and upload to YouTube.
3. **Connect your Downloads folder.** In the desktop app, open a chat, click **+**, choose **Add folder**, and pick Downloads. When Claude downloads something in Chrome, this is how it reaches the video files.
4. **Stay signed in in Chrome** to the Google account that has access to the channel.
5. **ElevenLabs (optional):** make a free account at elevenlabs.io and stay signed in in Chrome.
6. **GitHub:** if Claude asks to connect GitHub, say yes, using the account that joined the repo.

## Your first video

Start a new chat in the desktop app and paste this. Fill in the two parts in brackets.

```
I'm helping make Shorts for the YouTube channel Stick and Tired (@stickandtiredtv). The owner is Covell Bernstein. The video kit is the GitHub repo Covell12/stick-and-tired-kit.

1. Add that repo to this session and clone it. Read CLAUDE.md, HELPERS.md and GUIDE.md from top to bottom, then run `bash tools/setup.sh`. Follow the guide's workflow and every check exactly. The guide is the rulebook; don't change the house style.
2. Before you pick a story, run `git pull` and look at src/episodes/ and the set log in GUIDE.md so you don't repeat one Covell already made.
3. Make: [a narrated episode / a 20-second edit] about [the story, or "suggest three current stories and let me pick"].
4. For an edit: before you start, tell me which photos or clips of people would help and wait for me to send them. They go in public/<episode>/owner/ and are never committed. I'll add the song in the YouTube app, so tell me which song you cut it to, and send me the video plus the beat-guide copy.
5. Covell is the owner. Wherever the guide says "the owner's yes", that is Covell's yes, and I'll ask him. Never make a video Public or Unlisted, and never schedule one.
6. Uploading: I have access to the channel, so upload finished, checked narrated episodes as Private. Edits with an app song go through my phone, so send those to me.
7. When a video is done, commit the episode and any kit fixes with a clear message and push. Add anything you learned to GUIDE.md section 10, so Covell's Claude learns it too.
```

**What happens next:**

1. Claude spends a few minutes setting up. The first time, it downloads about 1.3 GB of voice and speech-check models.
2. If you asked for story ideas, it suggests three. Pick one.
3. For an edit, it tells you which photos or clips of people would help. Find them and drop them into the chat. A screenshot is fine. If you screen-record a clip and want the sound in the video, turn on system audio when you record.
4. It works through the steps and shows you a finished video. Watch it and tell it what to change.

**Posting a narrated episode:** Claude uploads it as Private, with the title and description. You or Covell decide when it goes public.

**Posting an edit:**

1. Save the video to your phone. Open this chat in the Claude phone app, tap the video, then Save.
2. In the YouTube app: **+ → Create a Short → upload the video → Add sound →** pick the song Claude named.
3. Slide the song so its big hit lands on Claude's drop, about 5 to 8 seconds in. The beat-guide copy ticks on every beat, loudest on the drop.
4. Turn the original sound down a little and the song up.
5. Title it `4k edit <subject>`, all lower case, for example `4k edit sam altman`. Edits titled this way have done much better on this channel. Paste Claude's description.
6. Choose "No, it's not made for kids" and post it as Private.

## Rules that matter

- **Nothing goes Public, Unlisted or scheduled** without Covell's yes for that video.
- **Photos of real people come from you or Covell,** never from Claude's own searching. They stay out of the repo, because the repo is public.
- **Sound effects are real recordings only.** Nothing is AI-generated.
- **On-screen text should sound like a person typed it.** The kit's checks catch the usual AI tells.
- **Always pull before you start and push when you're done,** so you and Covell don't make the same story or overwrite each other's work.

## If something goes wrong

- **Claude can't see your computer or Downloads:** open the chat in the desktop app and add the Downloads folder again (**+ → Add folder**).
- **The Chrome steps fail:** check that Chrome is open, the Claude extension is on, and you're signed in to the site.
- **ElevenLabs runs out of free credits:** tell Claude to use the built-in voice.
- **Something else:** tell Claude what you saw. Once it's fixed, have Claude write the fix into GUIDE.md section 10 so it doesn't happen again.
