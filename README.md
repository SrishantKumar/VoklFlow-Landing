# VoklFlow Landing

[Visit the website](https://srishantkumar.github.io/VoklFlow-Landing/) · [Download VoklFlow](https://github.com/SrishantKumar/VoklFlow-Landing/releases/latest) · [Sochworks Studios](https://sochworks.site/)

VoklFlow turns speech into text at your cursor on Apple silicon Macs and Windows x64. Choose cloud transcription with Groq or run Whisper on your own computer.

This repository contains the responsive product website and hosts desktop downloads through GitHub Releases. The desktop application source is maintained separately.

## Website

- Compare five sample writing styles. The demo uses preset text and never accesses your microphone.
- Estimate annual time savings from words per day, typing speed, dictation speed, and workdays. The estimate excludes extra editing and processing time.
- Follow platform-specific [first-run instructions](https://srishantkumar.github.io/VoklFlow-Landing/#setup), including microphone permissions and speech engine configuration.

## Local preview

No package manager or build step is required. From this directory, run the following and open [localhost:8000](http://localhost:8000).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Publishing

GitHub Pages serves the root of the main branch. The installer links point to a specific release. When updating, attach the Mac DMG, Windows ZIP, and SHA-256 checksums to the new release, then update the version and URLs in index.html. Verify both downloads in a signed-out browser.

The Mac build is ad hoc signed without Apple notarization. The Windows build is unsigned. The ZIP passed integrity checks, but Windows runtime testing is pending.
