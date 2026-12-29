---
sample: Cedar Ridge
renamed: Birch Creek
---
<!-- layout: center -->
^ Architecture decision · Field notes
# Search must work without a signal
A local index keeps private notes searchable after a restart.

---

## A saved note disappears from search

:::flow style=pipeline
- pencil | Save | Write “${sample}” on the trail.
- globe | Disconnect | Switch to airplane mode.
- magnifying-glass | Search | The server request fails.
:::

Note: Open the note directly to confirm the device saved it. Searching for the same title then isolates the network dependency in the search path.

---

## The constraints favour an on-device index

| Requirement | Server only | On device |
| --- | --- | --- |
| Search after offline restart | Fails | Works |
| Note text stays local | No | Yes |
| Phone storage | Notes | Notes and index |

Note: The team accepts extra disk usage because field staff need the entire notebook offline. Measure that cost on the oldest supported phone.

---

## One transaction keeps results current

:::cards style=iconLeft cols=3
- pencil | Save | Write the note and index its words.
- arrows-clockwise | Edit | Replace the old terms for that note ID.
- trash | Delete | Remove both the note and its terms.
:::

> [!TIP] Roll back both writes if either one fails.

Note: Put the notes and the full-text index in the same local database. Use one transaction per change. Keep the index rebuildable from saved notes.

---

## Airplane mode exposes stale results

| Action | Search | Expected matches |
| --- | --- | --- |
| Restart offline | ${sample} | One |
| Rename the note | ${sample} | Zero |
| Search again | ${renamed} | One |
| Delete and restart | ${renamed} | Zero |

Note: Start with the original title and a blank body. Rename the note to the second title while offline. Use a fresh notebook so no other note contains either phrase.

---

## The device sets the limits

### Before release
- Load the largest supported notebook.
- Measure cold search time and index size.
- Confirm search sends no network requests.

|||

### Revisit the decision when
- Index growth exceeds the storage budget.
- Search slows on the oldest supported phone.
- Teams need to share notebooks.

Note: Agree on limits with the mobile team before testing. Record the device, notebook size and measurements so a later team can repeat the comparison.

---

<!-- layout: statement -->
^ Acceptance test
# Find the latest edit in airplane mode
