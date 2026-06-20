# Team Leader Triad Coaching Tool

A simple open-code coaching feedback tool for team leaders. It runs fully in the browser and does not require a server, login, database, or internet connection.

## What it does

- Captures session details, observed strengths, and observed opportunities.
- Saves each generated observation in the browser for dashboard tracking.
- Lets the leader add and filter team members.
- Scores five coaching areas:
  - Process and Product Knowledge
  - Communication Clarity
  - Engagement and Ownership
  - Ability to Explain and Coach
  - Problem Solving and Follow Through
- Generates an overall score out of 25 and percentage.
- Creates coaching feedback with strengths, opportunities, area-by-area guidance, and a practical improvement plan.
- Lets the user copy or download the generated feedback.
- Shows a dashboard with:
  - Visible team member list
  - Total observations
  - Average score
  - Average observations per week
  - Latest score movement
  - Weekly and monthly comparison charts
  - Weekly team member comparison table
  - Monthly team member comparison table
  - Team member score trend table
  - Opportunity area score comparison table
  - Opportunity area counts
  - Recent observations
- Exports dashboard data as JSON.

## How to use

Open `index.html` in any modern browser.

The dashboard data is stored in the browser's local storage. It stays private on that device and does not require a database or internet connection. Use `Export data` to download a backup of the saved records.

For a demo roster, use the `Use X, Y, Z` button in the Team Member List section.

## How to customize

Edit `app.js` to change the coaching areas, scoring labels, dashboard calculations, or generated feedback text. The `areas` array at the top of the file controls the five score areas and their coaching guidance.

Edit `styles.css` to change colors, spacing, and layout.

## Files

- `index.html` - App structure
- `styles.css` - Visual design
- `app.js` - Scoring logic and feedback generation

## License

MIT License. You may reuse, edit, and share this tool freely.
