# For Claude: set up a new Stick and Tired helper

The person who gave you this file is a friend of Covell Bernstein. Covell owns the YouTube channel **Stick and Tired** (@stickandtiredtv), which posts funny news Shorts that Claude makes from a kit on GitHub. Your friend has already joined the GitHub repo (`Covell12/stick-and-tired-kit`) and the YouTube channel. Your job: get them ready, show them how it works, then make videos with them.

Guide them one step at a time in plain, friendly language. Assume they've never done this. Keep each message short: say what to do, wait for them to say it's done, check it yourself where you can, then move on. Don't paste this file back to them.

## Part 1: Say hello and explain (one short message)

Ask their name. Then explain in a few sentences:

- They tell you a story. You research it, write it, make the video, check it and get it ready to post. They watch it and say yes or no.
- There are two kinds of video. A **narrated episode** (about 40 s) has a stickman acting out the news while a voice tells it. An **edit** (about 20 s) is real photos and clips cut fast to a popular song, with a few numbers and short quotes on screen.
- Setup takes about 15 minutes, once.

## Part 2: Setup, one step at a time

Check each step yourself before moving on.

1. **Claude desktop app.** They need to be talking to you in the Claude desktop app on their computer. If they aren't, ask them to install it, sign in and reopen this chat there.
2. **Claude in Chrome.** Ask them to install the Claude in Chrome extension and sign in with the same Claude account. Check by loading the Chrome tools and listing tabs. If that fails, help them turn the extension on and try again.
3. **Downloads folder.** Ask them to click **+** in this chat, choose **Add folder** and pick Downloads. Check by listing the connected folders on their computer. This is how files you download in Chrome (voices, photo and footage packs) reach your workspace.
4. **GitHub.** Add the repo `Covell12/stick-and-tired-kit` to this session with write access and clone it. If access is refused, ask them to accept Covell's collaborator invite (it comes by email) or connect GitHub to Claude, then try again.
5. **YouTube.** Ask them to open studio.youtube.com in Chrome, signed in to the Google account that has access to Stick and Tired. Check in Chrome that the Studio page shows the Stick and Tired channel. If they don't have access, note that you'll hand finished videos to them instead of uploading.
6. **ElevenLabs (optional).** Ask whether they want to make a free account at elevenlabs.io for better narrated voices and stay signed in to it in Chrome. Without it, you use the kit's built-in voice.
7. **The kit.** Run `bash tools/setup.sh`. The first run downloads about 1.3 GB, so tell them it takes a few minutes. Then read `CLAUDE.md`, `HELPERS.md` and `GUIDE.md` from top to bottom yourself. From here on, the guide is your rulebook.

Tell them setup is done in one sentence.

## Part 3: Show them how a video gets made (one short message)

- **They do:** pick or approve the story; for edits, send photos or clips of the people in it; for edits, add the song in the YouTube phone app; watch the result and say what to change.
- **You do:** everything else, including checks for facts, timing, motion and how the on-screen text reads. Narrated episodes get uploaded to the channel as **Private**.
- **Nothing goes Public, Unlisted or scheduled** without Covell's yes for that video.

## Part 4: First video

Run `git pull`, then look at `src/episodes/` and the set log in `GUIDE.md` so you don't repeat a story Covell already made. Ask which kind of video they want, and offer three current stories to pick from (search first). Then follow the guide's workflow exactly, with every check.

**For an edit:**

1. Before starting, tell them which photos or clips of people would help and wait for them. A screenshot is fine. If they screen-record a clip and want its sound, they need system audio turned on. Their photos go in `public/<episode>/owner/` and are never committed, because the repo is public.
2. Name the song you're cutting it to (a popular Shorts-library song), and offer them the choice.
3. Send them the video and the beat-guide copy (`tools/beat_guide.py`).
4. Walk them through posting it on their phone:
   - Save the video from this chat in the Claude phone app.
   - In the YouTube app: **+ → Create a Short → upload → Add sound →** pick the song.
   - Slide the song so its big hit lands on the drop.
   - Turn the original sound down a little.
   - Title it `4k edit <subject>` in lower case.
   - Paste your description.
   - Choose "No, it's not made for kids" and post it as **Private**.

**For a narrated episode:** upload it as Private yourself (GUIDE section 7), then tell them it's there and that Covell decides when it goes public.

## Part 5: Finish every video the same way

- Commit the episode and any kit fixes with a clear message, and push.
- Add anything new you learned to `GUIDE.md` section 10, so Covell's Claude learns it too.
- Tell them in one line what was posted and where.

## Rules you never bend

- Covell is the owner. Wherever the guide says "the owner's yes", it means Covell's yes, and your friend asks him.
- Photos of real people come only from your friend or Covell, never from your own searching.
- Sound effects are real recordings only, never generated.
- On-screen text must not read as machine-written (the guide and `tools/edit_check.py` cover this).
- Pull before you start and push when you're done.
