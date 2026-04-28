# FridgePolice Changes & Implementation Details

## Overview
FridgePolice is a robust, simple prototype for managing roommate food items using local React state. The application features a dynamic UI allowing one of multiple mock users ("Alice", "Bob", "Charlie") to act as the current user. Items can be added to the fridge and tracked dynamically via portion percentages or generic units.

The app is built keeping the four main disaster scenarios in focus:
1. Double allocation of final portions.
2. Handling expired or unclaimed approved portions.
3. Managing identical food items accurately.
4. Keeping inventory in sync with the physical fridge.

## Handled Scenarios

### Scenario 1: Double Allocation of Portions
**Problem:** Roommate B and C try to claim the last 25% portion on the same item, which could cause negative inventory or overbookings.
**Handling:** 
When an item is viewed, the app calculates its "Available" capacity on the fly. 
`Available Portions = Portions Remaining - (Pending Portions + Approved Portions)`
When a user submits a request, it performs a hard check: `if (amount > available) return;`. It explicitly prevents adding the new request and returns an error toast. Furthermore, the HTML form has `max={available}` input constraint preventing erroneous user input before clicking Request.

### Scenario 2: Unclaimed Approved Food Spoils
**Problem:** A portion is approved but not consumed, locking up the portion and making it unusable or eventually spoiling.
**Handling:** 
The owner keeps full ownership of the item's state. When an item has an `approved` portion, the owner has a dedicated **Expire** button. Clicking this sets the approval status to `expired`, which immediately frees those reserved portions back into the "available pool". If the food has literally spoiled, the owner can subsequently use the "Correct Inv" action or "Throw Away" the item entirely.

### Scenario 3: Identical Food Items 
**Problem:** Two users buy "Ketchup" causing indistinguishable duplicates if identified by name.
**Handling:**
State objects track food inherently using a unique identifier (`crypto.randomUUID()` or timestamp) instead of names. When rendering the list and applying all state mutations (Request, Approve, Consume, Expire), the app explicitly searches and matches by `.id`. 
Even if Alice and Bob enter "Ketchup Bottle" on the exact same day, they remain securely isolated objects in the `items` array.

### Scenario 4: Out-Of-Sync Real World Inventory
**Problem:** A roommate devours the food without asking or clicking anything on the app, leaving the app out of sync with reality.
**Handling:**
There is a **Correct Inv** input on the Owner's action bar. It accepts manual override. Submitting a correct inventory forces the item's `portionsRemaining` absolute value. 
**Additional Logic built inside:** In the extremes where the new override equals `0` portions left, it loops through and aggressively expires any lingering `pending` or `approved` requests automatically, ensuring no roommate has an approval on a ghost item.

## Engineering Decisions & Assumptions
- **React Only**: Built purely with React state hook `useState` simulating a backend-database design. The state tree structures approvals in an embedded array alongside food items.
- **Client Side Validation**: Validations on portions strictly keep values valid (no negative requests, limits requests to max dynamically available limit of the item).
- **Glassmorphism UI**: Uses basic HTML/CSS combined with vanilla aesthetics, giving it a modern standard feel despite being a fast mock application. 
- **Simultaneous Users Simulation**: Added a simple user toggle dropdown in the Titlebar to mimic various distinct user sessions seamlessly.
