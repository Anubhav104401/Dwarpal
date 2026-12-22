---
fingerprint: e5c54e645ac5f543
---
**The verify flow** — every screen a person sees during an age check, and the logic that moves between them. It is a **state machine** like the API's session (§5.1.2), but for the screen: at any moment the page is in exactly one **stage**, and each stage draws one screen.

```
loading ──► intro ──► camera ──► checking ──► finished (pass · fail · step up · reject)
   │                    ▲            │
   │                    └── retry ───┘
   └──────────► problem   (from anywhere: bad link, expired, camera refused, offline)
```

The whole page is one **client component**: it runs in the browser, because the camera, the secret in the link, and the flow token all live there (§4.17).

@@ 1
`"use client"` — this file runs in the browser.

@@ 3
From the browser SDK (decision D16): the name every message carries, and the messages' type — the very ones the SDK reads on the website's side, so the two can't drift apart.

@@ 4
`useTranslations` — next-intl's way for a component to get its words, in the page's language (§5.5.11); and since Phase 9 `useFormatter`, for writing a date the way the page's language does.

@@ 5
From React: the `ReactNode` type and four hooks (§4.16).

@@ 7-25
The shared styles (since Phase 6 with the quiet button) and page frame, the choice of tip and problem (`advice.ts`), the Age Pass's functions and types (Phase 9), the `Challenge` type, the document photo's preparation (§5.6.3), the flow client and its types — including `CapturedAttempt`, what one attempt produced — and the camera screen — and since 9 Nov `canFilmDocument` (`document-camera.ts`): whether this computer can film the document — with, since 22 Dec, `canFilm`: whether this browser can film at all — and `findSecureQr` (`qr-scan.ts`, §7.16), which looks for an Aadhaar QR code in a picture before it is sent.

@@ 26
The document camera (decision D43), in its own file.

@@ 28
`Ending` — the four ways a check can end.

@@ 30-45
**`Stage`** — every possible stage, as a **discriminated union** (§4.15): a list of object shapes that each carry a `kind`. Checking `stage.kind` tells TypeScript exactly which other fields exist. After `if (stage.kind === "camera")`, the code may use `stage.tip`; in any other stage, TypeScript refuses it. Impossible combinations — a "checking" screen without a session, say — can't even be written.

- `loading` — waiting for the API;
- `intro` — the explanation and the "Start the camera" button; since Phase 9, `passRefused` when an Age Pass was just refused;
- `camera` — the camera screen, with a tip after a retry;
- `checking` — photos uploaded, waiting for the decision;
- `document` (§5.6.3) — the document check's explanation and its photo button, with a tip after a retry; since 22 Dec, `unread` — a picture the page found no Aadhaar QR code in, kept so it can still be sent if it is a passport (§7.16);
- `documentCamera` (§5.6.5, since 9 Nov) — a computer's webcam photographing the document (D43);
- `selfie` — the document's photo chosen and prepared (`document`), and the camera for the selfie;
- `finished` — an ending; since Phase 9, `earned` when a face or document check passed just now, the only time passes may be saved;
- `problem` — something stopped the check, with the request ID if the API gave one.

As the comment says, a tip or a problem is kept as the **key** of its words (§5.5.11), and put into the page's language only when shown.

@@ 47-50
**`secretKey`** (22 Dec, §7.16) — the name under which this tab keeps a session's secret: one name per session, so two checks in one tab never mix.

@@ 52-58
**`takeSecretFromLink`** — read the one-time secret from the link, then wipe it from the address bar. Since 22 Dec it also keeps the secret in **session storage**: a small store the browser keeps for this one tab and this one site, emptied when the tab is closed. The comment tells the bug it ends. A phone short of memory may reload a page while its camera app is open; the reloaded page found no secret in its address and said "This link doesn't work"; the person went back to the website, started again, reached the same Aadhaar step, opened the same camera — and the phone reloaded the page again. A loop with no way out.

First, the link's secret: `window.location.hash` is the address's fragment, such as `#cs=vs_…_secret_…`. `.slice(1)` drops the `#`, and `URLSearchParams` reads it as `name=value` pairs; `.get("cs")` gives the secret, or `null` if there is none.

@@ 59-65
With no secret in the link, this is a reload: the kept one, if any. With a secret, keep it. Session storage can be missing or refused (a private window; a frame whose browser blocks storage for other sites): then the link's secret alone, as before — `catch` swallows the refusal.

@@ 66-72
Either way (`finally`), if there was a secret in the link, rewrite the address **without its fragment**, using `history.replaceState`. It *replaces* the current entry in the browser's history rather than adding one, so the secret is gone from the address bar, from the back button's history, and from any screenshot the person might take. Then return the secret.

@@ 74-81
**`forgetSecret`** (22 Dec) — remove the kept secret when the person leaves the finished check, so nothing of it outlives its use; a store that can't be reached had nothing kept.

@@ 83-87
**`framingWebsite`** (decision D16) — the website whose frame this page is in, if any. `window.parent` is the page around a frame; for a page on its own, it is the page itself. Inside a frame, the answer is the session's return origin — the one website this page will talk to. The browser has already made sure no other website could frame it (`proxy.ts`).

@@ 89
**`problemStage`** — turn any error into a `problem` stage.

@@ 90-92
An error from the API: the message for its code, and its request ID.

@@ 93-98
Errors from the camera are **`DOMException`s**, the browser's own error type, named by kind: `NotAllowedError` when permission was refused, `NotFoundError` when there's no camera. Each gets its own message.

@@ 99-100
Anything else: the general message (`unknown` isn't in the list of codes).

@@ 102-107
**`endingOf`** — the ending of a session that was already finished when the page opened (for example, after a reload): awaiting a stronger check means "step up"; a stored "pass" or "fail" is used as it is; anything else is treated as "reject" — the safe choice, which never lets anyone through.

@@ 109
**`Icon`** — the round-cornered square with a symbol at the top of each result screen. `tone` gives its colours; `children` is the symbol's drawing.

@@ 110-124
A 48-pixel tile, holding a 24 × 24 SVG drawn with lines (`stroke`) in the tile's text colour (`currentColor`), with no fill. It is decoration, so it is hidden from screen readers.

@@ 126-132
**`ENDINGS`** — how each of the four result screens looks: its icon's colours and shape — green with a tick for a pass, rose with a cross for a fail or an incomplete check, amber with an exclamation mark for a step-up. Their words are in `Verify.ending` in the message files (§5.5.11).

@@ 134
**`PROMISES`** — the keys of the three numbered promises on the intro screen: what will happen, what the AI does and doesn't do, and what happens to the photos.

@@ 136-137
**`DOCUMENT_STEPS`** (§5.6.3) — the keys of the document check's three steps, said *before* anything is chosen, as the design asks of consent: the photo, the selfie and why, and exactly what is read, what is never kept, and that both photos are deleted straight after.

@@ 139-140
**`AADHAAR_STEPS`** — the same three steps for a test session, which asks for an Aadhaar Secure QR first (since 14 Nov, §7.14): a sharp picture of the QR code, the selfie, and what is checked, read and never kept.

@@ 142-143
**`DOCUMENT_TRIES`** — how many tries the document check allows, the API's own number, shown before the first answer gives the real count.

@@ 145-146
How many Age Passes are saved at once (Phase 9): twenty, as the API gives.

@@ 148-153
**`Saving`** — the state of saving passes after a passed check: not started, under way, saved (how many, until when), or failed.

@@ 155-157
The refusals that say nothing against a pass itself — an expired nonce, a website that doesn't take passes. On any other `age_pass_` refusal, the pass is removed: it would never be accepted.

@@ 159-162
**`VerifyFlow`** — the whole page. Its state: the stage, whether it is leaving, the website framing it (if any).

@@ 163
`documentTries` — the document check's tries left, updated from each answer.

@@ 164-167
**`computer`** — whether the document can be photographed with this computer's webcam (D43). It starts `false`, as the server renders the page, and is set once the page runs in the browser, the only place that can tell. Since 22 Dec, **`camera`** beside it: whether this browser can film at all, a phone included (`canFilm`) — for an Aadhaar QR code, the page's own camera is offered on phones too (§7.16).

@@ 168-169
Since Phase 9: the kept pass that can answer this check, if any, and the state of saving passes.

@@ 170-173
The page's words, in three groups (`messages/`, §5.5.11): its own (`Verify`), the tips and the problems; and the formatter for dates.

@@ 174-175
Two **refs** (§4.17): the secret and the flow client, kept between draws without causing one.

@@ 177
**Start the flow, once, when the page appears.**

@@ 178
The `active` flag, as in `camera-view.tsx`.

@@ 179
`??=` assigns only if the current value is `null` or `undefined`: read the secret from the link — or, after a reload, from this tab's session storage — *only the first time*.

!!! why "Why store the secret in a ref?"
    In development, React's **Strict Mode** deliberately runs every effect twice — set up, clean up, set up again — to expose code that breaks when that happens. The first run removes the secret from the address; a second run that read the address again would find nothing, and show "This link doesn't work". Keeping the secret in a ref, which survives between the two runs, makes the effect safe to repeat.

@@ 180-183
No secret in the link at all: show "This link doesn't work" and stop.

@@ 184-185
Make a flow client, and start the flow with the secret.

@@ 186-190
When the session arrives — and the page is still active — keep the client for the later steps.

@@ 191
Note whether the page is in the session's website's frame.

@@ 192-201
**An Age Pass** (Phase 9): if the session is still open, its website takes passes, and this page isn't inside another website's frame, look for a kept pass. Inside a frame, browsers give each website a separate storage area for the framed page, so a pass saved there would be found only under that website again — and offering passes in one place but not another would only confuse. If the browser has no storage at all (a private window, say), the camera works as always.

@@ 202-207
Then choose the stage: a session in progress shows the intro; a finished one (after a reload) goes straight to its ending.

@@ 208-212
If starting failed, show the problem.

@@ 213-217
The cleanup, and the dependency list: the effect depends on the API's address and the session's ID, which never change while the page is open.

@@ 219
**`onCameraError`** — the camera screen's error callback. `useCallback(…, [])` makes React keep the *same* function across every redraw. That matters: the camera screen opens the camera in an effect that depends on this function, and a new function on each redraw would close and re-open the camera every time.

@@ 221-224
**`getChallenge`** (Phase 3) — fetch a fresh challenge for the camera screen. If the check hasn't started yet there is no client, and it returns a **rejected** promise (a promise that holds an error) rather than crashing. `useCallback` with an empty list keeps the same function between renders, because it reads the client through the `flow` ref.

@@ 226
**`onCaptured`** — called with the captured attempt. It receives the session too, so it can carry the session into the next stage.

@@ 227-230
Use the flow client; without one (which shouldn't happen) do nothing.

@@ 231
Show the "checking" screen.

@@ 232-233
Upload the attempt, and wait for the decision.

@@ 234
A copy of the session with the updated number of attempts left.

@@ 235-239
**A retry** goes back to the camera, now with a tip for the main problem. **Anything else** is an ending — and TypeScript knows that, apart from "retry", every outcome *is* an `Ending`. A pass is marked `earned`.

@@ 240-243
If the upload failed, show the problem. The end of the callback.

@@ 245-251
**`answerWithPass`** (Phase 9) — answer the check with a kept pass. The checking screen shows while it works.

@@ 252-258
Ask for a nonce; make the presentation for the pass's line; send it. Passed: the pass is forgotten — each pass works once — and the check is finished, not `earned`: a pass doesn't give out new passes.

@@ 259-267
A refusal about the pass: no pass is offered any more, the pass is removed unless the refusal said nothing against it, and the introduction returns with a notice — the camera is the way on.

@@ 268-270
Anything else (the network, say) is a problem, as for the camera. The end of the callback.

@@ 272-275
Once in the browser, find out both: `canFilmDocument` (a mouse or trackpad, and a camera API) and `canFilm` (a camera API).

@@ 277-296
**`onDocumentChosen`** — the person chose a photo, or (since 9 Nov) took one with the document camera: either way a `Blob`, which a chosen file is too. None at all means the picker was cancelled, and nothing happens. The photo is prepared for sending — scaled, re-encoded, under the size limit (`document-photo.ts`) — and the selfie stage begins with it. A file the browser can't read as a picture brings the document stage back with the `document_unusable` tip.

Since 22 Dec (§7.16), in a test check, which asks for an Aadhaar QR code, the prepared picture is first searched for the code in the browser (`findSecureQr`). If none is found, it isn't sent: the document stage comes back with the `aadhaar_qr_not_seen` tip, and the picture kept as `unread`. Sending it would only have cost a selfie and one of the three tries to learn the same thing. Only a definite *missing* stops it: if ZXing couldn't load, the picture goes on as before.

@@ 298-305
**`onDocumentCameraUnavailable`** (D43) — the webcam couldn't be opened: back to the document stage, with a tip to choose a file instead. It reads the current stage (`setStage` given a function) instead of being given the session, so it can stay the same function forever (`useCallback` with no dependencies): the camera component opens the camera again whenever it gets a new one.

@@ 307-312
**`onSelfieCaptured`** — the selfie was taken. As for a face attempt, nothing happens without a client.

@@ 313-316
Show "checking", upload the document and the selfie together, and remember the tries left.

@@ 317-326
A retry goes back to the document stage, with the reason turned into a tip. Anything else is an ending; the API never answers a document check with another step-up, but if it did, it would count as a fail, never a pass. A pass is marked `earned`.

@@ 327-332
Any error — the network, the API — becomes a problem screen, as everywhere on this page.

@@ 334-341
**`savePasses`** (Phase 9) — save a batch of passes. The saving state shows while it works.

@@ 342-347
Make twenty key pairs; send their public halves; read back the passes and their expiry.

@@ 348-361
Pair each pass with its key's private half, the lines, the expiry and the mode, and keep them all in IndexedDB.

@@ 362-366
Saved: show how many, and until when. Anything that went wrong: say saving failed — the check itself has passed either way.

@@ 368-373
**`tellWebsite`** — send a message to the framing website with `postMessage`, naming its origin as the only one that may receive it. If the page around has moved to another website meanwhile, the browser drops the message. On its own, the page tells no one.

@@ 375
**`leave`** — what the "Continue" button does.

@@ 376-380
Use the flow client, and show "Returning…" on the button.

@@ 381-383
Ask the API where to go. The check is over, so this tab's kept secret is forgotten (`forgetSecret`, §7.16).

@@ 384-388
In a frame, the page can't (and mustn't) move the website's tab itself: it tells the website the check is *finished*, with the return address, and the website's page goes there (the SDK checks the address is the website's own). The button stays at "Returning…" meanwhile.

@@ 389-392
On its own, go there: `window.location.assign` navigates the whole tab to the website's return address.

@@ 393-395
If finishing failed, show the problem.

@@ 396-397
If there was nowhere to go, or it failed, re-enable the button.

@@ 399-407
**Loading**: a card with a short message. `aria-busy="true"` tells screen readers that this part of the page is still loading.

@@ 409-437
**A problem**: a neutral grey warning icon (a triangle with an exclamation mark), the title, the explanation; in a website's frame, a button that asks the website to **open the check in a full page** — for when a browser won't let a frame use the camera, say (the check then carries on there, with the same link); and — if the API gave one — the request ID as a **reference** in small monospace letters (`font-mono`). If the person contacts the website for help, that reference leads straight to the right line in the logs (§4.13).

@@ 439-441
From here on, every stage has a session: take it out, and make the label for the top-right corner, such as "Amber Cellars (demo) · 18+", from its words; and `tries`, the attempts left in words ("2 tries left", "Last try" — next-intl picks the plural form each language needs).

@@ 442-443
**`aadhaar`** — whether this check asks for Aadhaar first: in a **test** session only, because the API takes an Aadhaar code nowhere else (§7.7). Every Aadhaar-or-passport choice below reads it.

@@ 445-456
**The intro**: the heading names the age; the paragraph names the website. A document-only check (D24) has its own lead sentence, saying the website checks age with an ID document; `steps` is the list shown below it.

@@ 457-466
The three promises as a **numbered list** (`<ol>`). `PROMISES.map(…)` turns each text into a list item; React needs a stable **`key`** for every item of a list, to tell them apart between redraws — the text itself serves. Each number sits in a small saffron circle, in the darker `brand-700` so it is readable (§5.5.5). In a document-only check the list is the document check's three steps instead (`steps`).

@@ 467-474
After a refused pass, a notice saying so, in a region screen readers announce.

@@ 475-489
**The Age Pass's offer**, when a kept pass can answer this check: a panel with a title, what the pass will show — this website, this line, only that, no camera — and the loud button, **Use my Age Pass**.

@@ 490-502
"Start the camera" moves to the camera stage, with no tip yet. The camera is only switched on *after* the person has read what will happen, and clicked. When an Age Pass is offered, this button becomes the quiet one: one loud button per screen. In a document-only check (D24) the same button says "Use a passport or ID card" and opens the document check instead of the camera.

@@ 503-506
The closing tags.

@@ 508-517
**The camera stage**: the camera screen, given the tip, the way to fetch a challenge, a callback that adds the session to the captured attempt, and the error callback.

@@ 518-524
Below it, the attempts left — "Last try" when one remains.

@@ 526-545
**The document stage** (§5.6.3). `cameraFirst` decides the order of the buttons below: the webcam leads only on a computer, and only for a passport. Then the heading — *Confirm your age with Aadhaar* in a test session, *…with an ID document* in a live one — and the tip after a retry, in amber and marked `role="alert"` so screen readers announce it as soon as it appears. When nothing readable was found in a test session's picture, the API says `mrz_not_found` (it looked for a passport's lines last); the page shows `aadhaar_or_mrz_not_found` instead, which names both, since the person was asked for a QR code first.

Since 22 Dec, `cameraBelow` decides whether the camera is offered under the file chooser: for Aadhaar, wherever the browser can film — phones too, so the page never has to leave for the phone's camera app, which may reload it (§7.16); for a passport, on a computer when the webcam isn't already first.

@@ 546-554
After the tip that no QR code was found (§7.16): a quiet button that sends the kept picture anyway, for someone who chose a passport or ID card — Aadhaar is asked for first but never demanded (§7.10). `stage.unread &&` re-checks it inside the click, for TypeScript.

@@ 555-564
The three steps, as numbered circles, styled like the intro's promises: Aadhaar's in a test session, the passport's in a live one.

@@ 565-571
In a **test** session (`aadhaar`), one more paragraph under the steps: using Aadhaar is the person's choice, and a passport or ID card works just as well — with how to photograph one. Aadhaar is *offered first*, never *demanded*: the law expects a person to be told that other documents are taken too (§7.10), so the passport stays, one line down. A live session shows the passport's steps alone, because the API refuses an Aadhaar code there (`aadhaar_test_only`).

@@ 572-582
On a computer, for a passport (`cameraFirst`, D43), a button for its webcam comes first, in the accent style; it opens the `documentCamera` stage. For Aadhaar it moves below the file chooser (lines 543–551): a webcam rarely shows the dense QR code sharply enough to read (§7.3), while a phone's photo or a saved e-Aadhaar does.

@@ 583-599
The photo button. On a phone, a file input with `capture="environment"` opens the **rear camera**; on a computer, it opens a file picker. Since 22 Dec, as the second comment explains, only for a passport: for Aadhaar the phone offers its whole choice — a screenshot of the e-Aadhaar, the best picture there is (§7.11), was impossible to choose on Android while `capture` was set, and opening the camera app risks the reload `takeSecretFromLink` now survives. The input itself is hidden visually (`sr-only`, still there for screen readers and the keyboard), and its `<label>` wears the button's look — clicking a label clicks its input. `has-focus-visible:` gives the label the focus ring whenever the hidden input has keyboard focus, as the comment says. Only JPEG, PNG and WebP pictures are offered. Its words and style follow the order: second and quiet (*Choose a photo file instead*) when the webcam leads; otherwise first and loud — *Take or choose a picture of the QR code* for Aadhaar, *…a photo of your document* for a passport. Whatever is chosen, the API looks for an Aadhaar code and a passport's lines alike.

@@ 600-608
The camera, quietly, under the file chooser: for Aadhaar on any device that can film (*Hold the QR code up to the camera*), for someone whose Aadhaar is at hand but not a picture of it; for a passport on a computer whose webcam isn't already first.

@@ 609
The tries left, or "Last try".

@@ 610-613
The end of the document stage's card and page.

@@ 615-621
**The document camera's stage** (D43): the same title as the document stage — Aadhaar's or the passport's — in the same card…

@@ 622-629
…and the camera (`document-camera.tsx`). A photo taken and accepted goes the way a chosen file does (`onDocumentChosen`); *Choose a file instead* goes back to the document stage; a camera that can't be opened goes back too, with a tip. `aadhaar` tells it which guide and words to show, and whether to search the picture for the code.

@@ 630
The tries left.

@@ 631-634
The end of the document camera's card and page.

@@ 636-653
**The selfie stage**: a line saying the picture is ready and why a selfie follows (naming Aadhaar in a test session), then the very same camera screen as a face check — its challenge, poses and colours — whose capture goes to `onSelfieCaptured` with the document.

@@ 655-669
**Checking**: a spinning ring (`animate-spin` on a circle whose top border alone is saffron; it holds still for reduced-motion visitors) and two lines of text. `role="status"` makes screen readers announce "Checking your photos…".

@@ 671
**An ending** — the only stage left. Look its screen up in `ENDINGS`.

@@ 672-677
The icon, in the ending's colours, drawing the ending's symbol with rounded line ends.

@@ 678-689
The title and body text in the page's language (§5.5.11), with the website's name and the age filled in. A step-up in a test session has its own body, `bodyAadhaar`: confirm your age with your Aadhaar instead.

@@ 690-703
At the end: after a step-up, two choices — the loud one starts the document stage, and says **"Use my Aadhaar"** in a test session or **"Use a passport or ID card"** in a live one; and **"Not now — return to …"**, the quiet one, for someone who would rather not. "Returning…" while it works.

@@ 704-706
**Saving passes** (Phase 9) is offered only after a pass earned just now, where the website takes passes, and on this page's own tab: a panel.

@@ 707-713
Saved: how many uses, and until when, as a date written the page's way ("January 31, 2027"; in Hindi, the Hindi way), in a region screen readers announce.

@@ 714-733
Not yet saved: the title, what an Age Pass is and isn't — no photo, name or date of birth; twenty uses in ninety days; nothing websites can recognise someone by — a failure message if saving failed, and the quiet **Save an Age Pass** button, which says "Saving…" while it works.

@@ 734-741
Every ending but the step-up then has its one loud button, "Continue to …", and "Returning…" while it works.

@@ 742-745
The closing tags.
