# Skill Marketplace

A responsive HTML, CSS and vanilla JavaScript demo for peer-to-peer skill sessions.

## Run

1. Extract the ZIP file.
2. Open `skill-marketplace/index.html` in a browser, or use VS Code Live Server.
3. The demo stores its state in browser `localStorage`.

## Included features

- 14 skill offers with mentor, category, level, 30/60-minute duration, 1–5 credit cost, average rating and live open-slot count.
- Search by skill title or mentor; category/level filters; credit-cost/rating sorting.
- Each offer has three dated time slots over the next seven days. A slot can be reserved by one learner only. Two sample offers start fully booked to demonstrate that state.
- New member wallet starts at 10 credits. The balance is calculated from the starting balance and ledger entries.
- Booking confirmation with unique booking ID; immediate credit deduction and ledger entry.
- Booking guards: insufficient credits, taken/past slot, three active bookings, overlapping sessions, and own-offer booking.
- My Sessions with booking ID, skill, mentor, time, credits and status.
- Cancellation only while Booked and before the session starts: full refund at least two hours before start, otherwise 50% rounded down. Cancellation frees the slot.
- Completed sessions can be rated once (1–5); the offer average updates.
- Wallet ledger displays starting balance, bookings, refunds and mentor earnings when a current member's offered session is completed.
- Mentor desk: create offers with validated title/category/level/duration/1–5 credit cost and at least one future slot within seven days.
- Mentor bookings are listed by start time; a mentor can mark their own Booked session Completed only after its start time. Cancelled sessions cannot be completed, and each completion credits the mentor once.

## Demo notes / limitations

- Use the **Demo member** selector in the header to switch between sample learners and mentors. Each member has an independent 10-credit starting wallet and ledger. Switching members is saved across refreshes.
- Use Taylor Demo (M099) as a second learner to test taken-slot behaviour; switch to the offer owner to test own-offer blocking and mentor completion/earnings.
- To reset the demo, clear the `sm_*_v2` and `sm_current_member_v3` localStorage keys in your browser.
- Session completion is an explicit mentor action in Mentor Desk; the control becomes available after the session start time.
- Because this is a front-end-only project, multi-user synchronization and real mentor-side earnings are simulated only within the current browser. A real marketplace must move member identity, slot locking, balances, ledger writes, refunds, and ratings to a trusted backend/database. Never rely on localStorage for real credits or payments.

## Evaluation checkpoint coverage

- Search by skill title or mentor combines with category and level filters; sorting is applied to the filtered results.
- Offers with no available future slot in the next 7 days are marked Fully Booked and cannot be opened for booking.
- The wallet balance is calculated from the transaction ledger (starting credits + bookings + refunds + mentor earnings).
- Booking validates the five required blocks with a clear message: own offer, insufficient credits, three active bookings, unavailable/past slot, and overlapping booking.
- Cancellation gives a full refund at least 2 hours before the session; inside 2 hours it refunds half, rounded down. The slot is released.
- Mentor earnings are created only when the mentor marks a Booked session Completed after its start time. Cancelled sessions cannot be completed.
- A completed booking can be rated once; the offer average is recalculated and saved.
- Offers, slots, bookings, ledger entries and ratings are stored in localStorage and remain after refresh.

**Demo limitation:** this is a browser-only, single-member demonstration. It persists state in the current browser, but does not provide secure multi-user accounts or cross-device synchronization. A production marketplace needs a backend database and server-side transaction/slot locking.


## Self-test walkthrough

1. Select Alex Morgan (M001), then book a 3-credit offer. The wallet should show 7 and a -3 Booking ledger entry.
2. Switch to another member with 4 credits or less to test insufficient-credit blocking for a 5-credit offer (create a test state by booking or use browser devtools to adjust that member's ledger).
3. Switch to the offer owner and confirm their own offer is disabled.
4. Book a slot as one member, then switch to another member and confirm the same slot is unavailable.
5. Make three active bookings, then try a fourth; try a second overlapping slot as well.
6. Cancel a session more than 2 hours before start for a full refund; cancel within 2 hours for half the cost rounded down. The slot becomes available again.
7. Switch to the mentor, attempt completion before the start (blocked), then after the start complete it. Only the mentor's wallet receives the earning entry.
8. Rate a completed session once; the rating control disappears after saving.
9. Refresh the page and verify member selection, balances, ledger, offers, slots, bookings and ratings remain.

The UI is responsive and includes Marketplace, My Sessions, Credit Wallet and Mentor Desk navigation. This remains a browser-only demonstration: switching members simulates accounts in one browser; production use needs authenticated accounts and server-side validation/transactions.
