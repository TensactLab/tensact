import type { EventItem } from "@/lib/data/types";

/**
 * Placeholder events. Replace them in Sanity ("Event") or here. `date` is ISO (YYYY-MM-DD).
 * status: upcoming and planned are events we host, past is a finished one, attending is someone else's event we go to.
 */
const FAQS = [
  { q: "What will the programme cover?", a: "Short talks from the team and guests, followed by open discussion. The agenda is published here as soon as it is confirmed." },
  { q: "How can I attend?", a: "Use the request form on this page. Places are limited, and we review requests on a rolling basis and reply by email." },
  { q: "What does it cost to attend?", a: "Attending is free." },
  { q: "Are there speaking opportunities?", a: "Yes. Choose \"Apply to speak\" on the request form and tell us what you would like to present." },
];

export const EVENTS: EventItem[] = [
  {
    slug: "tensact-research-forum-lagos-2027",
    title: "Tensact Research Forum",
    status: "upcoming",
    date: "2027-03-18",
    city: "Lagos",
    venue: "Venue to be announced",
    format: "Invite only",
    summary: "A day of short talks and open discussion on distributed systems, cryptography and open source tooling.",
    about: [
      "The Tensact Research Forum brings researchers, engineers and builders together to share work in progress and to ask each other hard questions.",
      "The morning is a single track of short talks. The afternoon is split into small working sessions, each led by a member of the lab.",
      "Everything we learn is written up on the Research page after the event.",
    ],
    speakers: [
      { name: "Absalem Aroon", role: "Founder and CEO", org: "Tensact Labs" },
      { name: "Auwal Saner", role: "COO", org: "Tensact Labs" },
      { name: "Usman Adam", role: "CTO", org: "Tensact Labs" },
    ],
    agenda: [
      { time: "10:00", kind: "Opening", title: "Welcome" },
      { time: "10:15", kind: "Talk", title: "What we learned building Meridian" },
      { time: "11:00", kind: "Talk", title: "Open source tooling, one year on" },
      { time: "12:00", kind: "Break", title: "Lunch and networking" },
      { time: "13:00", kind: "Session", title: "Working sessions in small groups" },
      { time: "15:30", kind: "Close", title: "Readouts and what comes next" },
    ],
    faqs: FAQS,
  },
  {
    slug: "open-source-day-abuja-2027",
    title: "Open Source Day",
    status: "planned",
    dateLabel: "September 2027",
    city: "Abuja",
    format: "Open",
    summary: "A hands-on day for first-time contributors, with maintainers on hand to help with a first pull request.",
    about: ["A relaxed day to pick a project, set up your tools and land a first change with help from the people who maintain it."],
    speakers: [],
    agenda: [],
    faqs: FAQS,
  },
  {
    slug: "tensact-research-forum-nairobi-2027",
    title: "Tensact Research Forum",
    status: "planned",
    dateLabel: "October 2027",
    city: "Nairobi",
    format: "Invite only",
    summary: "The second Research Forum of the year.",
    about: ["Details will be published as soon as the venue and date are confirmed."],
    speakers: [],
    agenda: [],
    faqs: FAQS,
  },
  {
    slug: "partner-conference-example",
    title: "Partner conference (example)",
    status: "attending",
    date: "2027-02-10",
    endDate: "2027-02-11",
    city: "Lisbon",
    format: "Open",
    summary: "An example of an event the team attends. Replace it with a real one in Sanity.",
    about: [],
    speakers: [],
    agenda: [],
    faqs: [],
  },
  {
    slug: "open-research-session-lagos-2026",
    title: "Open research session",
    status: "past",
    date: "2026-11-20",
    city: "Lagos",
    venue: "Online and in person",
    format: "Open",
    summary: "The team presented work in progress and took questions from the community.",
    about: ["A first public session where the team presented work in progress and took questions."],
    speakers: [],
    agenda: [],
    faqs: [],
  },
];
