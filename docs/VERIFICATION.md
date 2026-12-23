# TaskFlow verification

## 23 December 2026

Flyway upgraded the local database to version 2 and the backend test passed. The signed-in board showed a pending card with medium priority. The edit dialog displayed its title, priority and deadline fields. Drag-and-drop and browser persistence still need a manual check.

## Repeatable check

Add a high-priority task with yesterday’s date. Check the overdue count, move the card to Completed and confirm that the count drops. Edit its title, sign out and sign back in to verify persistence. Use a second test account to check that the first account’s cards stay private.
