# Changes Log

## Original Feature Summary
The application originally included a "Motivation Mode" inside the sidebar (`MotivationWidget.jsx`), which regularly fetched and displayed motivational quotes to users every 5 seconds.

## Why it was ineffective
While well-intentioned, this feature did not meaningfully improve user productivity. Passive motivational quotes did not influence users' speed, efficiency, or motivation related directly to their work, and could even become a distraction or annoyance due to the constant 5-second interval refreshes. Therefore, it acted merely as a decorative element and did not align with FocusForge's core product goal of actively helping users complete tasks quicker and stay organized.

## Implemented Solution
I replaced the Motivation Mode widget with a **Progress Tracker** (`ProgressTracker.jsx`). Instead of quotes, it directly hooks into the existing task list state to calculate and display the ratio of completed tasks versus total tasks, showing a visual progress bar.

## Value Added
* **Active Feedback:** Users now see exactly how many tasks they've completed out of their total tasks.
* **Higher Motivation:** Seeing a progress bar fill up provides a psychological incentive to check off remaining tasks.
* **Code Cleanup:** Unnecessary API calls (polling every 5 seconds for quotes) and legacy Motivation routes tracking were completely eliminated, reducing overhead and removing technical debt.
