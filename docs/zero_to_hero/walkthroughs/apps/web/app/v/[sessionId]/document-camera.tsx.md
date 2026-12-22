---
fingerprint: bd5cbae614ac1e22
---
**The document camera** (decision D43, 9 Nov 2026, §5.6.5): on a computer, the webcam's picture with a passport-shaped guide, a photo taken when asked, and a look at it before it is used.

@@ 1
A component that runs in the browser: it uses the camera and keeps state.

@@ 3-4
The page's words, and React's state, effects and references.

@@ 6-9
The shared button styles; switching a camera off (`closeCamera`, shared with the face check); the helpers of `lib/document-camera.ts`, the Aadhaar square's `squareShare` among them; and `findSecureQr`, which looks for an Aadhaar QR code in a picture with ZXing (`lib/qr-scan.ts`, §7.16).

@@ 11-14
For Aadhaar (22 Dec, §7.16): **`SCAN_EVERY_MS`** — the camera's picture is searched for the QR code about three times a second, often enough to catch the moment the code is sharp, seldom enough to leave the browser free; **`SCAN_SLOW_MS`** — after 20 seconds without finding it, the person is told what usually works better.

@@ 16-18
What the component is given: **`onTaken`**, for the photo the person took and accepted…

@@ 19-20
…**`onChooseFile`**, for someone who would rather choose a file…

@@ 21-26
…and **`onUnavailable`**, for a camera that can't be opened. It must stay the same function from one render to the next: the effect that opens the camera depends on it, so a new function would open the camera again.

**`aadhaar`** (22 Dec, §7.16) — whether the camera is for an Aadhaar QR code: a square guide, and words to match. `?` makes it optional; it is `false` unless given.

@@ 28-31
**`Size`** — a picture's width and height, in pixels.

@@ 33-35
**`DocumentGuide`** — the frame drawn over the picture: shaped like the passport's photo page, with a dashed box where the lines with `<<<` go.

@@ 36-37
A layer over the whole picture, centring what it holds; clicks pass through it (`pointer-events-none`), and screen readers skip it (`aria-hidden`): it is a drawing.

@@ 38-41
The frame: a white rounded border, sized by `guideShare`. Its **shadow** is the trick that dims everything around it: no blur, spread 100vmax (as wide as the screen's longer side) in every direction, half-transparent — and the picture's box cuts it off at its edges (`overflow-hidden`, below).

@@ 42
The dashed box for the machine-readable zone: the bottom 22 % of the page, 4 % in from its sides and bottom.

@@ 43-46
Ends of the frame, the layer and the component.

@@ 48-58
**`QrGuide`** (22 Dec, §7.16) — the Aadhaar guide: a dashed square, sized by `squareShare`, with the same dimming shadow round it as the passport's. Until December the Aadhaar camera showed the **passport's** guide and words — a wide frame with a box for "<<<" lines — so people held the whole card far from the camera, where the dense code was far too small to read. That is the picture that came back, again and again, as "we couldn't find an Aadhaar QR code".

@@ 60-67
**`DocumentCamera`** (decision D43) — the webcam's picture with the guide; a photo taken when asked (or, for Aadhaar, by itself when the code is read); and a look at the photo before it is used. `aadhaar = false` gives the optional setting its default.

@@ 68-69
References to the `<video>` element and to the camera's stream, which isn't drawn, so it isn't state.

@@ 70-72
**`size`** — the camera picture's size once known; **`photo`** — the photo taken, with its size and an address the page can show it from; **`taking`** — whether a photo is being taken.

@@ 73-75
For Aadhaar: **`sighted`** — the photo was taken because the code was found in it, not by the button (the words then say so); **`slow`** — the search has run past `SCAN_SLOW_MS`.

@@ 76
This component's words (`DocumentCamera` in `messages/`).

@@ 78-82
**The camera's effect.** The camera is on only while no photo waits to be looked at: with one taken, it stays off — its light goes out while the person decides.

@@ 83-84
`active` notes whether this effect is still current: the camera may answer after the person has moved on.

@@ 85-89
An answer that comes too late is switched off at once…

@@ 90-94
…otherwise it is kept, and shown in the `<video>`.

@@ 95-100
A refusal — no permission, no camera, a camera in use — is reported, unless this effect is already over.

@@ 101-107
Leaving, or taking a photo, ends the effect: the camera is switched off and its size forgotten. It runs again when the photo is dropped (*Take it again*), opening the camera anew.

@@ 109-116
A photo's **object URL** (`blob:…`, an address for data held in this page) is handed back when that photo is replaced or the component goes, so its memory is freed.

@@ 118-124
**The QR search** (22 Dec, §7.16). The comment says what it buys: the photo sent is one in which the code is known to be readable — instead of one taken at a guess, which costs a selfie and a try when the code turns out blurred. It runs only for Aadhaar, only while the camera's picture is showing (its size is known), and only while no photo waits to be looked at.

@@ 125-128
`active` turns false when the search must stop (the effect is cleaned up); `busy` keeps two searches from overlapping on a slow computer; `started` is when the search began; and one off-screen canvas is reused for every look.

@@ 129-135
Every `SCAN_EVERY_MS`: skip this turn if the search has stopped, the last look hasn't finished, or the video has no picture yet. Note whether 20 seconds have passed, and mark a look as under way.

@@ 136-147
Cut out the square the person was asked to fill — the guide's own size, from the middle of the picture — at the camera's full resolution, onto the canvas. `willReadFrequently` tells the browser its pixels will be read back often, so it keeps them where reading is fast. A browser that can't give a canvas: stop searching (the button still works).

@@ 148-152
Ask ZXing whether the square holds a Secure QR. Not found: wait for the next look. Found — or no reader in this browser — and the search is over: `clearInterval` stops the timer. The *Take the photo* button stays either way.

@@ 153-159
Found: take the **whole** picture as the photo, as the button would (the server searches all of it), and show it — with `sighted` set, so the words say the code was found. The person still looks at it and chooses to use it.

@@ 160-170
A look that failed (a picture the browser couldn't hand over just then) is simply skipped. The look is over either way (`busy = false`). Cleaning up stops the timer; the effect runs again when the camera's size, the photo or the mode changes.

@@ 172-176
**`take`** — the video on screen; nothing to do without one.

@@ 177-181
Mark the photo as being taken, take it, and keep it with an address to show it and the camera picture's size. Taken by the button, it isn't `sighted`: the words ask whether its code is sharp.

@@ 182-183
A browser that can't draw or encode it is treated like a camera that can't be used.

@@ 184-187
Either way, no longer taking.

@@ 189
The size to give the picture's box: the photo's if there is one, else the camera's.

@@ 190-195
The picture's box: rounded and dark while the camera starts, cutting off whatever spills over (the guide's shadow), with the camera picture's own proportions — or 16:9 until they are known.

@@ 196-208
Without a photo, the video: playing at once, inline on phones (`playsInline`), silent, named for screen readers, its size noted as soon as the browser knows it (`onLoadedMetadata`), shown whole (`object-contain`).

@@ 209-214
Once the size is known, the guide over it: the Aadhaar square, or the passport's frame.

@@ 215-219
With a photo, the photo. A plain `<img>`: Next.js's `<Image>` sends pictures through its image service, which can't fetch a `blob:` address that exists only in this page — so Biome's rule against plain images is set aside here, with the reason given.

@@ 220
End of the picture's box.

@@ 221-230
What to do, announced to screen readers as it changes (`aria-live`): starting; then where to hold the document — or, for Aadhaar, the QR code; and with a photo, whether its lines (or its code) can be read — or, when the search took it, that the code was found.

@@ 231-238
Without a photo: for Aadhaar, how the search is going — looking, or, after 20 seconds, the advice that a screenshot of the e-Aadhaar or a phone's photo works better (a laptop's camera often can't focus as close as a dense code needs). `role="status"` lets screen readers announce it. Then a note that the picture isn't mirrored — people expect a mirror from a webcam, and could otherwise turn the page the wrong way…

@@ 239-246
…the button to take the photo, until the camera shows a picture or while one is being taken…

@@ 247-250
…and the way back to the file chooser.

@@ 251-255
With a photo: use it — the photo goes to the verify flow, as a chosen file would…

@@ 256-267
…or take it again, which drops the photo (and the found mark) and so turns the camera — and the search — back on.

@@ 268-270
Ends of the view and of the component.
