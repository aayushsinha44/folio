export type Job = { company: string; title: string; dates: string; about: string; logo?: string; current?: boolean };

/**
 * Where I have worked, newest first, from my LinkedIn. Each logo is the company's own, in `public/work/`:
 * Toppr's is cropped from commons.wikimedia.org/wiki/File:Toppr_logo.png (CC BY-SA 4.0), the rest are from their sites. */
export const work: Job[] = [
  {
    company: "OnePay",
    title: "Software Engineer",
    dates: "Dec 2023 – present",
    about: "CI/CD for a large monorepo, service testing, tunnels for local development and self-service infrastructure.",
    logo: "/work/onepay.png",
    current: true,
  },
  {
    company: "slice",
    title: "SDE II",
    dates: "May 2022 – Dec 2023",
    about: "Built a service for SMS, email, push and WhatsApp messages from scratch, and moved the event service to Go.",
    logo: "/work/slice.png",
  },
  {
    company: "Salesforce",
    title: "Associate Member of Technical Staff",
    dates: "Jan 2021 – May 2022",
    about: "Built parts of the Media and Sustainability clouds, in Salesforce Industries.",
    logo: "/work/salesforce.png",
  },
  {
    company: "BrowserStack",
    title: "Software Engineer, after an internship",
    dates: "Jan 2020 – Jan 2021",
    about: "Scaled the analytics platform to 20 times more users, and cut its dashboards' load time by 40%.",
    logo: "/work/browserstack.png",
  },
  {
    company: "Microland",
    title: "Technology Intern",
    dates: "May – Jul 2019",
    about: "Automated moving applications into containers, with Kubernetes, Docker and Python.",
    logo: "/work/microland.svg",
  },
  {
    company: "Toppr",
    title: "Software Developer Intern",
    dates: "May – Jun 2018",
    about: "Worked on the Android app and its Django backend, and on sorting questions into chapters with machine learning.",
    logo: "/work/toppr.png",
  },
  {
    company: "Trip Tales",
    title: "Android Intern",
    dates: "May – Aug 2017",
    about: "Worked on a tourism app with audio guides to places.",
  },
];
