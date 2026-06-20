# Etihad Airways Case Study - Strict Production Lock Instructions

The Etihad Airways project/page is in **FINAL APPROVED PRODUCTION DESIGN** state. Any developer, AI agent, or modifier MUST adhere strictly to the following constraints to prevent layout reflow, resource swapping, or unsolicited modifications.

## Critical Rules

1. **DO NOT REDESIGN ANYTHING** on `/src/components/EtihadCaseStudy.tsx` or associated files unless explicitly requested by the user.
2. **DO NOT REGENERATE OR MODIFY ANY SECTION** of the page template.
3. **DO NOT REPLACE IMAGES OR DEMO VIDEOS** in the layout automatically. Keep current image state and default arrangements completely intact.
4. **DO NOT ALTER TYPOGRAPHY, SPACING, COLORS, BACKGROUNDS, OR MARGINS**. Keep the pristine slate/charcoal look, negative space, Space Grotesk font pairings, and borders exactly as they are.
5. **DO NOT CHANGE THE PHONE MOCKUP** or other mobile container styling.
6. **DO NOT CHANGE REFRESH BEHAVIOR** or randomize layout content/assets after page loads and refreshes.
7. **DO NOT SYNC OR BLEND STATES** between this project and any other context (such as the Bike Cinema or separate pages). The Etihad page must be kept isolated and fully independent.

## Final Approval Status
* **Layout**: Locked and finalized
* **Typography**: Locked ("Inter" + "Space Grotesk" / "JetBrains Mono" visual structure)
* **Structure**: Locked
* **Assets**: Locked:
  - 37 Visually-consistent premium frame blocks.
  - Video Slot 36 (uploaded as index 35) prefixed by human-labeled header `"// Home Screen Interaction Flow"`.
  - Video Slot 37 (uploaded as index 36) prefixed by human-labeled header `"// End to End Booking Flow"`.

## Allowed Operations Only
* Manual image uploaded when explicitly requested by user.
* Manual text editing when explicitly requested by user.
* Manual section additions only if requested by the user.
