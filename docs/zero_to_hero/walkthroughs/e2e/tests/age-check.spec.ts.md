---
fingerprint: f91dc943bf8ec613
---
**The end-to-end tests**: short stories, acted out by **Playwright** in a real Chromium browser (§4.20). The first one is the whole slice working together — the shop, the SDKs, the verify page in its modal, the camera, the API, the inference service, the decision engine, the signed token and the shop's pass:

```
shop: "Verify my age"  →  modal over the shop: intro  →  camera (fake)  →  "You're all set"  →  shop: the cellar
```

Playwright finds things on the page the way a person would — by their **role** and **name**: "the button called *Start*", "the heading *You're all set*". Tests written that way keep working when the page's design changes, and they quietly check accessibility too: an element a screen reader couldn't name, the test couldn't find either.

@@ 1
Reading a file whole, for the probe below (the specimen passport's bytes).

@@ 2-6
Node's `fileURLToPath` (to find the specimen passport's file); from Playwright, `test` (one story), `expect` (a check that *waits* for the page: `toBeVisible()` keeps looking for up to 5 seconds before failing) and the type of its HTTP client; and the axe check (`axe.ts`).

@@ 8-9
The two websites' addresses.

@@ 10-13
The API's address, for the document test, which creates its own session; the inference service's, for the probe; and the specimen passport the configuration drew. Since 22 Dec, `AADHAAR_SPECIMEN`: the made-up Aadhaar QR code's picture that `playwright.config.ts` draws (§7.16).

@@ 15-17
**`probeDocumentCheck`**: when the document test fails with *the checker is busy*, ask the inference service directly what it makes of the specimen passport — with the passport's own face as the selfie. That message can mean the service is busy, slow, or that the OCR couldn't run; the probe's answer says which, in the failure's message, which CI shows to anyone (its log needs a sign-in). Added 3 Nov, after the test failed so twice.

@@ 18-19
The passport's bytes, and a stopwatch.

@@ 20-28
The same request the API sends: the description of one frame, the frame, and the document, as a multipart form, allowed a minute.

@@ 29-32
How long it took; an answer other than 200 is reported with its first 200 characters.

@@ 33-37
Otherwise, what it found: the time it took (and its own measure of it), how many zone lines the OCR read, any problem (`ocr_unavailable` means Tesseract couldn't run or took too long), and the faces on the document.

@@ 38-41
No answer at all — refused, or over a minute — is reported too, with how long it waited.

@@ 43-45
**Test 1: an adult passes the check in a modal over the shop, and is let into the cellar** (since decision D16 the check opens in a frame on the shop's page). Playwright passes each test a fresh browser `page`, and `info` — information about the running test, used here to choose where screenshots go.

@@ 46-47
Open the shop, and press "Verify my age to enter".

@@ 49-51
As the comment says, the check opens over the shop. `modal` is the dialog the SDK adds; `check` is the page inside its frame — a **frame locator** lets the test look inside a frame as if it were a page of its own.

@@ 52-53
The verify page's intro appears inside the frame, naming the age — and the shop's own address hasn't changed.

@@ 54-57
The frame shows a verify page, `/v/` and a session's ID, opened with its secret (`#cs=`) — the link the shop's server got from Dwarpal.

@@ 58-60
**The secret is gone from the address.** Among the page's frames (`page.frames()`), the verify page's own address must be exactly `/v/` and the session's ID, nothing after it: the page wiped the secret as soon as it read it. The `$` at the end of the pattern means "and then the address ends", so a leftover `#cs=…` would fail the test.

@@ 61
A screenshot of the intro over the shop, for people to look at. `animations: "disabled"` finishes any animation first, so the picture is never caught halfway through a fade.

@@ 63-66
Start the camera, wait until the **Start** button is enabled, and take a screenshot of the camera screen — all inside the frame, which proves a page in a frame can use the camera when the website allows it (`allow="camera"`). `exact: true` matters: without it, "Start" would also match "Start the camera".

As the comment says, the button is enabled once the live guidance sees a well-placed face — or after a grace period, because the guidance only *advises*: it must never lock out someone whose face it can't read. 15 seconds allows for MediaPipe loading.

@@ 67-68
Press Start. The comment explains the long waits that follow: the fake camera plays a still portrait that never turns, so the page waits the full 5 seconds at each pose before moving on.

@@ 69-76
Follow the check as it happens, with a screenshot at each stage:

- the colour phase, recognised by its instruction "Keep looking at the screen." (`.first()`: the text may appear in more than one place);
- a pose prompt, up to 10 seconds later. `/^(Turn your head|Lift your chin)/` is a **regular expression**: text that *starts with* (`^`) either phrase (`|` means "or") — the poses are random, so the test can't know which comes first;
- the result, "You're all set", within 45 seconds. Meanwhile the photos travel to the API, then to the inference service: the real face detector finds the face, liveness (in the labels test mode) accepts the poses, the stand-in model reports 30, and the decision engine says pass.

@@ 78-80
Press "Continue to …" (the `/^Continue to /` pattern matches any website's name). As the comment says, the verify page tells the shop's page, which closes the modal and goes to the shop's return address.

@@ 81
The shop's return route has done all its checks — the browser binding, the API's result, the token's signature — and the browser is now in the cellar.

@@ 82
The cellar shows its "Age verified" badge.

@@ 83
A full-page screenshot of the cellar.

@@ 85
The comment says what the last part checks: leaving forgets the pass.

@@ 86-87
Press **Leave the cellar**, and the front page appears again, offering a new age check.

@@ 88-89
Try the cellar's address directly: the shop sends the browser back to the front page, because the pass is gone. The end of the story.

@@ 90
The end of test 1.

@@ 92-96
**Test 2: the cellar stays closed without a pass.** Going straight to `/cellar` must land back at the entrance, with the "Verify my age" button.

@@ 98-109
**Test 3: a verify link without its secret explains what to do, in the person's language.** A link with a valid-looking session ID but no `#cs=` part must say "This link doesn't work" — and, in a browser set to Hindi, "यह लिंक काम नहीं करता" (§5.5.11).

@@ 111-117
**Test 4: a return link only works in the browser that started the check.** Opening the shop's return address directly — as someone would with a link sent by a friend — must lead to the "Please finish the check where you started it" page, because this browser never started that check.

@@ 119-123
**Test 5: the modal closes, and the shop is as it was.** Open the check, and wait for it inside the frame.

@@ 124-125
Press the modal's **Close**: the dialog is gone.

@@ 126
And the keyboard focus is back on the button that opened it, so someone using a keyboard carries on where they were. (This caught a real bug: the React button was *disabled* while busy, which threw the focus away.)

@@ 127
End of test 5.

@@ 129-132
**Test 6: no other website may frame a verify page.** Ask the verify page's web server directly for a page whose session doesn't exist: its policy must say `frame-ancestors 'none'` — no website at all may show it in a frame.

@@ 134-135
**`steppedUp`** (§5.6.3) — a session the face check couldn't decide. The fake camera's portrait passes every face check, so this one is made through the API instead.

@@ 136-140
Create a session with the demo project's test key (handed over by the configuration), and keep its ID and client secret.

@@ 141-144
Start its flow with the secret, as the verify page would, and keep the flow token.

@@ 145-149
Three face attempts, each with a fresh challenge…

@@ 150-161
…whose three frames, labelled as frontal, are not pictures at all (the bytes `not a picture`): the inference service can't decode them, so each attempt is retried — and the third steps up.

@@ 162-170
Post each attempt; after the third, the outcome must be `step_up`. Return the session's ID and secret.

@@ 172-179
**Test — a person the face check can't decide is offered Aadhaar first in a test check, and a passport too** (since 14 Nov; before, it was asked for a passport). It gets three minutes rather than the usual ninety seconds: on CI's machines, with no graphics card, reading the document and matching two faces is slow, and it once ran out of time there. Then open the verify page with the stepped-up session's link: the secret travels in the `#` fragment, as a real link carries it.

@@ 180-181
The step-up ending, and its button — in a test check, *Use my Aadhaar*.

@@ 183-196
The document stage says what will happen before anything is chosen — Aadhaar's title, that the Aadhaar number, name and address are never read out or kept, and that a passport works just as well — and breaks no accessibility rule. For Aadhaar the file chooser comes first, with *Hold the QR code up to the camera* below it; the specimen **passport** is chosen through that same chooser (`setInputFiles` fills the hidden file input) — which also proves the promise on the page: the document check reads a passport even when an Aadhaar code was asked for.

@@ 197-200
Since 22 Dec (§7.16) the page first looks for an Aadhaar QR code itself. A passport has none, so the page says so — without sending the picture or using a try — and offers to send it anyway; pressed, it goes on.

@@ 202-207
The selfie stage: the same camera screen as a face check, playing the fake camera's portrait — the same face as on the specimen. Its result, within two minutes: "You're all set".

@@ 208-220
If that heading never comes, the test fails with a message saying **what the page showed instead** and **what the API recorded** for the session (its status and outcome). The test once failed on GitHub, where only signed-in people can read the full log; a failing test's message, though, anyone can read.

@@ 221-228
And what the inference service says about the passport right now (the probe above), all in the one message; the original error stays attached as its cause.

@@ 229
A screenshot of the result.

@@ 231-235
The website's view, with the same test key: the session…

@@ 236-239
…is completed with a pass, and its token's claims (the middle part of the JWT, decoded) say how: a face estimate, the document's MRZ and a face match.

@@ 241-248
**Test — the document camera** (decision D43): a session sent to the stronger check, opened, *Use my Aadhaar* pressed, and the camera chosen — *Hold the QR code up to the camera*, below the file chooser for Aadhaar.

@@ 250-255
The *Take the photo* button works once the fake camera's picture shows (`take` names it once, for reuse); what to do is said — since 22 Dec, the Aadhaar words, to hold the code so it *fills the dashed square*; no accessibility rule is broken, and a screenshot is kept.

@@ 257-260
Taking the photo by the button shows it, with the Aadhaar question to ask of it — is the QR code sharp?…

@@ 261-264
…taking it again turns the camera back on; then a photo is taken and used.

@@ 266-271
The photo goes the way a chosen file does — through the page's own search for the QR code (§7.16). The fake camera shows a portrait, not a code (so the live search never takes a photo by itself here), and the page says it found no code; told it is a passport, it goes on to the selfie. The check itself isn't tried: the passport test above does that with a file.

@@ 273-277
**Test — leaving the document camera** (D43): from the camera…

@@ 278-281
…*Choose a file instead* goes back to the document stage, with its file chooser — for Aadhaar, *Take or choose a picture of the QR code* — and the camera's button.

@@ 283-294
**Test — the page finds an Aadhaar QR code itself** (22 Dec, §7.16): the made-up code's picture, chosen on the Aadhaar step, is read by ZXing in the browser, so the page goes straight on to the selfie, with no warning. (The code is signed by nobody, so the check itself would refuse it: this test is only about finding it.)

@@ 296-305
**Test — a reload doesn't end the check** (22 Dec, §7.16). On the Aadhaar step, the file input carries no `capture`, so a phone offers its gallery and files as well as its camera.

@@ 306-312
Then what a phone does when it reloads the page to free memory while its camera app is open: the secret has already left the address bar, the page reloads — and the same check comes back, at *We need a stronger check*, not *This link doesn't work*. The secret came from this tab's session storage.

@@ 314-318
**Test — an Age Pass saved after one check answers the next, with no camera** (Phase 9, §5.9.3). Three minutes: it runs two checks.

@@ 319-325
A policy of the website's own that accepts passes — no preset does.

@@ 326-333
**`session`** — a new session under that policy, and its verify link.

@@ 335-339
The first check: no pass is offered yet.

@@ 340-343
The camera, as in the first test.

@@ 344-346
After the pass, **Save an Age Pass**: twenty uses, until a date.

@@ 348-353
The next check, in the same browser: the pass is offered, and the page is still accessible (axe).

@@ 354-357
**Use my Age Pass**: passed, with no camera — and no offer to save passes, since a pass can't renew itself.

@@ 359-366
The website's view: completed, passed, and the token's `methods` say `age_pass`.
