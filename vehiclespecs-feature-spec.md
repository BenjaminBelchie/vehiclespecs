# VehicleSpecs — Feature Specification (v1)

## Overview

VehicleSpecs is a UK car information lookup platform. Users enter a vehicle registration plate to retrieve DVLA data, select their trim/spec level from a curated database, and view a rich vehicle profile. Key differentiators include MOT history, tax status, saved cars, vehicle comparison, and shareable pages.

---

## Feature Areas

### 1. Registration Lookup

**Description:** The core entry point of the application. Users enter a UK vehicle registration plate and the system queries the DVLA Vehicle Enquiry API to return vehicle data.

**Acceptance Criteria:**
- User can enter a UK registration plate in a search input (formatted or unformatted, e.g. `AB12 CDE` or `AB12CDE`)
- Input is normalised (whitespace removed, uppercased) before the API call
- System calls the DVLA Vehicle Enquiry API and retrieves the vehicle record
- On success, the user is taken to the spec selection step
- On failure (vehicle not found, API error), a clear error message is shown
- Loading state is shown while the API request is in flight

**Data returned from DVLA API (use all available fields):**
- `registrationNumber`
- `make`
- `colour`
- `fuelType`
- `engineCapacity`
- `yearOfManufacture`
- `monthOfFirstRegistration`
- `taxStatus` (e.g. `Taxed`, `SORN`, `Untaxed`)
- `taxDueDate`
- `motStatus` (e.g. `Valid`, `Not valid`)
- `motExpiryDate`
- `co2Emissions`
- `markedForExport`
- `typeApproval`
- `wheelplan`
- `revenueWeight`
- `euroStatus`

---

### 2. Spec / Trim Selection

**Description:** After a successful DVLA lookup, the user is prompted to select their specific trim level or specification from a list derived from the app's own database, matched to the vehicle's make, model, and year.

**Acceptance Criteria:**
- System uses DVLA make + year to query the internal spec database
- User is presented with a list of matching trim levels / specs for their vehicle
- Each spec option displays enough detail to help the user identify theirs (e.g. trim name, engine variant, body style)
- User selects one spec and proceeds to the vehicle profile page
- If no matching specs exist in the database, user can proceed without selecting a spec (graceful fallback — DVLA data only is shown)
- Selected spec is stored alongside the vehicle record (for saved cars)

**Internal Spec Database fields (to be populated):**
- `make`
- `model`
- `trim_name` (e.g. `SE`, `SR`, `GTI`, `Sport`)
- `year_from` / `year_to`
- `body_style` (e.g. Hatchback, Saloon, SUV)
- `engine_description` (e.g. `1.5 TSI 150ps`)
- `transmission` (e.g. Manual, Automatic)
- `power_bhp`
- `torque_nm`
- `zero_to_sixty` (seconds)
- `top_speed_mph`
- `combined_mpg`
- `standard_equipment` (array of features)
- `optional_equipment` (array)

---

### 3. Vehicle Profile Page

**Description:** The primary results page showing a full breakdown of the vehicle, combining DVLA data with spec/trim data from the internal database.

**Acceptance Criteria:**
- Page displays all available DVLA fields (see Feature 1 data list)
- Page displays all available spec fields if a trim was selected (see Feature 2 data list)
- Tax status is displayed with a clear visual indicator:
  - Green badge: `Taxed`
  - Red badge: `Untaxed`
  - Amber badge: `SORN`
  - Include tax due date if available
- MOT status is displayed with a clear visual indicator:
  - Green badge: `Valid` (with expiry date)
  - Red badge: `Not valid`
  - Amber badge: expiring within 30 days
- Page has a unique, shareable URL (see Feature 6 — Shareable Pages)
- User can save the vehicle from this page (see Feature 5 — Saved Cars)
- User can initiate a comparison from this page (see Feature 7 — Comparison)
- Page is fully responsive (mobile and desktop)

---

### 4. MOT History

**Description:** Full MOT test history for the vehicle, retrieved from the DVSA MOT History API.

**Acceptance Criteria:**
- MOT history is displayed on the vehicle profile page (collapsible section or tab)
- Each MOT entry shows:
  - Test date
  - Test result (Pass / Fail)
  - Expiry date (if pass)
  - Mileage at test
  - Advisory notices (list)
  - Failure reasons (list, if failed)
- Entries are sorted newest first
- If no MOT history is available (e.g. new vehicle), a suitable message is shown
- API errors are handled gracefully — MOT section shows an error state without breaking the rest of the profile

**API:** DVSA MOT History API (`https://beta.check-mot.service.gov.uk/trade/vehicles/mot-tests`)

---

### 5. Saved Cars

**Description:** Authenticated users can save vehicles to their account for quick access later.

**Acceptance Criteria:**
- Users must be signed in to save a car
- Unauthenticated users who click Save are prompted to sign in / register
- A saved car stores: registration number, DVLA snapshot data, selected spec (if chosen), and saved timestamp
- Users can view all saved cars in a dedicated "My Cars" / garage page
- Each saved car in the list links back to its vehicle profile page
- Users can remove a saved car
- Saved car count is visible in the navigation (e.g. badge on garage icon)
- Saving the same registration twice is handled gracefully (toggle behaviour — save/unsave)

**Auth provider:** TBD (e.g. Clerk)

---

### 6. Shareable Vehicle Pages

**Description:** Every vehicle profile page has a unique, persistent, shareable URL that anyone can open without an account.

**Acceptance Criteria:**
- Vehicle profile URL is structured as `/vehicle/[registration]` (e.g. `/vehicle/AB12CDE`)
- Visiting a shared URL triggers the DVLA lookup automatically and renders the profile
- If a spec was selected when the page was shared, the spec selection is preserved in the URL (e.g. via a query param `?spec=<spec_id>`)
- Shared pages work without the visitor being logged in
- Page includes appropriate Open Graph meta tags for rich link previews when shared on social media / messaging apps:
  - `og:title` — e.g. "2019 Ford Focus ST-Line — VehicleSpecs"
  - `og:description` — key vehicle stats
  - `og:url`

---

### 7. Vehicle Comparison

**Description:** Users can compare two vehicles side by side, with all DVLA and spec data presented in a structured comparison layout.

**Acceptance Criteria:**
- User can initiate a comparison from any vehicle profile page ("Compare with another vehicle")
- User then looks up a second registration (same lookup flow as Feature 1)
- Both vehicles are displayed side by side in a comparison table
- Comparison covers all available fields: DVLA data + spec data
- Fields where the two vehicles differ are visually highlighted
- Tax and MOT status indicators are shown for both vehicles
- The comparison page has its own shareable URL:
  - Structured as `/compare/[reg1]/[reg2]` (e.g. `/compare/AB12CDE/XY21ZZZ`)
  - Optionally includes spec IDs as query params: `?spec1=<id>&spec2=<id>`
  - Works for unauthenticated visitors
- Open Graph meta tags are included for the comparison page:
  - `og:title` — e.g. "Ford Focus vs Honda Civic — VehicleSpecs"
- Comparison is fully responsive — on mobile, cards stack vertically with field labels intact

---

## Non-Functional Requirements

- **Performance:** DVLA and DVSA API calls should be made server-side; results should be cached short-term (e.g. 1 hour TTL) to avoid redundant external API calls for the same registration
- **Error handling:** All external API failures must be caught and surfaced to the user with actionable messages — the app should never show an unhandled error
- **Accessibility:** All pages must meet WCAG 2.1 AA standard
- **SEO:** Vehicle and comparison pages should be server-rendered for discoverability
- **Security:** Registration plates submitted by users must be sanitised before use in any API call or database query; DVLA and DVSA API keys must never be exposed client-side

---

## Out of Scope for v1

- Valuation / pricing estimates
- Insurance quotes or affiliate integrations
- Push/email notifications (e.g. MOT due reminders)
- Mobile native app
- Admin CMS for managing the spec database (manual DB seeding is acceptable for v1)
