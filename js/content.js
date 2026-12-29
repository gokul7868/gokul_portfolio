/* ------------------------------------------------------------------
   EDIT THIS FILE to make the site yours. Nothing else needs changing.
   Skills are the ones you gave. The four PROJECTS, "Based in",
   the email and the links are SAMPLES: replace them.
   ------------------------------------------------------------------ */
const CONTENT = {
  sample: true,            // set to false once projects, email and links are really yours (hides the footer note)

  /* ---------- Home ---------- */
  name: "Gokul",
  headline: "I'm Gokul, a\u00a0Zoho\u00a0developer",
  intro: "I build Zoho apps, CRM setups and dashboards that replace manual work, and the websites that go with them.",
  services: [
    ["Zoho apps", "Creator, CRM and People shaped around the way your team already works."],
    ["Data and reports", "SQL, Excel and Zoho Analytics turned into numbers you can act on."],
    ["Websites", "Clean, quick sites in HTML, CSS and JavaScript, live on Vercel."],
  ],

  /* ---------- About: one tab each, they change as you scroll ---------- */
  aboutTitle: "One person for the app, the data and the site",
  about: {
    "What I do": [
      "I'm a Zoho developer. I take a process that lives in spreadsheets, calls and messages, and turn it into an app people can simply open and use.",
      "Because I also build websites and work with SQL, the form on your site, the record in your CRM and the chart in your report can all be one connected flow.",
    ],
    "How I work": [
      "I start by watching how the work is done today: who enters what, who approves it, who needs the report.",
      "Then I build the smallest version that helps, let people use it, and improve it from what they tell me.",
    ],
    "Beyond code": [
      "I edit videos too, which helps when a new tool needs a short walkthrough or a product needs a clean introduction.",
      "It also taught me pacing: show one thing at a time, and cut whatever does not help.",
    ],
  },
  facts: [
    ["Main focus", "Zoho development"],
    ["Also", "Websites, SQL, video editing"],
    ["Based in", "Your city"],
    ["Open to", "Freelance and full-time"],
  ],

  /* ---------- Skills: name, then the sentence shown in the speech bubble ---------- */
  skillsTitle: "What I work with",
  skillsText: "Pick a skill and I'll tell you what I use it for.",
  skills: {
    "Zoho": [
      ["Zoho Creator", "Custom business apps: forms, approvals, reports and automatic steps in one place."],
      ["Zoho CRM", "Leads, deals and follow-ups set up to match how you really sell."],
      ["Zoho Analytics", "Dashboards that bring data together and refresh on their own."],
      ["Zoho People", "Attendance, leave and employee records without the spreadsheet."],
      ["Zoho SalesIQ", "Live chat and visitor tracking, so website visitors become leads."],
    ],
    "Web": [
      ["HTML", "Clear structure that browsers, search engines and screen readers understand."],
      ["CSS", "Layout, colour and motion that hold up on every screen."],
      ["JavaScript", "The behaviour behind the page, including the cube you just scrolled."],
      ["Website development", "From an empty folder to a finished, responsive site."],
      ["GitHub", "Every change saved, reviewable and easy to undo."],
      ["Vercel", "Puts the site online, with a preview link for each change."],
    ],
    "Data and media": [
      ["SQL", "Queries that pull exactly the rows a report needs."],
      ["MySQL Workbench", "Designing tables, running queries and keeping databases tidy."],
      ["Excel", "Formulas, pivots and clean-up for data that arrives messy."],
      ["Google Sheets", "Shared, live sheets that a whole team can work in."],
      ["Video editing", "Cuts, captions and pacing for promos and walkthroughs."],
    ],
  },

  /* ---------- Work: SAMPLES. Use  image: "shot.png"  to show a real screenshot instead of the drawn screen ---------- */
  workTitle: "Selected work",
  projects: [
    { title: "Leave and approvals app", type: "Sample, Zoho Creator", screen: "leave", link: "",
      text: "Staff apply on their phone, the manager approves in one tap, and the balance updates itself.",
      points: ["One form instead of long mail threads", "Automatic reminders for pending requests", "Monthly summary for HR"], tags: ["Zoho Creator", "Zoho People"] },
    { title: "Sales pipeline", type: "Sample, Zoho CRM", screen: "crm", link: "",
      text: "A CRM laid out in the team's own sales stages, so nobody has to ask where a deal stands.",
      points: ["Website enquiries arrive as leads", "Follow-up tasks created automatically", "A clear next step on every deal"], tags: ["Zoho CRM", "SalesIQ"] },
    { title: "Sales dashboard", type: "Sample, Zoho Analytics", screen: "chart", link: "",
      text: "Data from MySQL and Excel brought together in one dashboard the owner opens every morning.",
      points: ["Sales by month and region", "Filters anyone can use", "Refreshes on a schedule"], tags: ["Zoho Analytics", "SQL", "Excel"] },
    { title: "Business website", type: "Sample, web", screen: "site", link: "",
      text: "A quick company site with live chat, connected so that every enquiry reaches the CRM.",
      points: ["Works on any phone", "Live chat through SalesIQ", "Updated through GitHub and Vercel"], tags: ["HTML", "CSS", "JavaScript", "Vercel"] },
  ],

  /* ---------- Process: moves on as you scroll ---------- */
  methodTitle: "How a project runs",
  methodText: "Four steps, and you know where we are at every one of them.",
  steps: [
    ["Understand", "We walk through how the work happens today and where it gets stuck.", ["Short call", "Process map", "Agreed scope"]],
    ["Design", "I plan the forms, tables and screens. You comment before I build.", ["Data structure", "Sample screens", "Your feedback"]],
    ["Build", "The app or site takes shape, and you can open it at any time.", ["Working version", "Regular updates", "Test with real users"]],
    ["Launch", "We move the data, train the team and go live. I stay close after.", ["Data import", "Short training video", "Support after launch"]],
  ],

  /* ---------- Contact ---------- */
  contactTitle: "Let's build it together",
  contactText: "Tell me what takes too long today. A few lines are enough to start.",
  footerText: "Still doing it by hand? Let's turn it into an app.",
  topics: ["Zoho work", "A website", "A job", "A question"],
  email: "hello@example.com",
  links: [
    ["GitHub", "https://github.com/"],
    ["LinkedIn", "https://www.linkedin.com/"],
    ["Instagram", "https://www.instagram.com/"],
  ],
};
