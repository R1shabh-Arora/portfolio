/**
 * Long-form project write-ups. Each entry becomes its own page at
 * /projects/<slug>/, rendered to static HTML by scripts/prerender.mjs.
 * Every slug must also be listed in public/sitemap.xml; the build checks this.
 */
export interface CaseStudySection {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  table?: { head: string[]; rows: string[][] };
}

export interface CaseStudy {
  slug: string;
  title: string;
  /** Used for <title>; keep the full string under about 60 characters. */
  pageTitle: string;
  metaDescription: string;
  summary: string;
  role: string;
  date: string;
  image: string;
  imageAlt: string;
  /** Social preview image. Must be a raster file; SVG previews are ignored. */
  socialImage: string;
  tags: string[];
  sections: CaseStudySection[];
  links: { label: string; url: string }[];
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "manet-ids",
    title: "MANET Intrusion Detection with NS-3 and SVM",
    pageTitle: "MANET Intrusion Detection (NS-3, SVM) | Rishabh Arora",
    metaDescription:
      "MEng project by Rishabh Arora: simulating greyhole attacks on a mobile ad hoc network in NS-3, then testing which features an SVM intrusion detector needs.",
    summary:
      "My MEng individual project. I simulated a greyhole attack on a mobile ad hoc network in NS-3, then trained a support vector machine on UNSW-NB15 and measured how much each input feature contributed.",
    role: "Network Simulation & Machine Learning",
    date: "2024 - 2025",
    image: "/covers/manet.svg",
    imageAlt: "Diagram of a mobile ad-hoc network with one malicious node flagged in red",
    socialImage: "/og-image.png",
    tags: ["NS-3", "C++", "Python", "scikit-learn", "SVM", "AODV", "UNSW-NB15"],
    sections: [
      {
        heading: "The problem",
        paragraphs: [
          "A mobile ad hoc network (MANET) has no central router. Every node forwards traffic for the others, so one dishonest node can damage the whole network. In a greyhole attack, a node takes part in routing as normal but selectively drops packets, which makes it harder to spot than a node that drops everything.",
          "Earlier intrusion detection papers reported high accuracy with 15 to 49 features, but rarely said how much each feature mattered. That was my question: which features does the detector need, and which only add cost?",
        ],
      },
      {
        heading: "Simulating the attack in NS-3",
        paragraphs: [
          "I started with a point-to-point network to check the tooling, then built the MANET. The attack is a custom variant of the AODV routing protocol, with extra parameters that control packet dropping. I used NetAnim to watch the nodes move and FlowMonitor to collect performance data.",
        ],
        table: {
          head: ["Parameter", "Value"],
          rows: [
            ["Simulator", "ns-3.40"],
            ["Nodes", "24 (21 benign, 3 malicious)"],
            ["Area", "100 m x 100 m"],
            ["Movement", "Random waypoint, 10 m/s"],
            ["Routing", "AODV with greyhole attack"],
            ["Traffic", "UDP, 800-byte packets"],
            ["Wireless", "IEEE 802.11b"],
            ["Duration", "200 s"],
          ],
        },
      },
      {
        heading: "Why the model uses UNSW-NB15",
        paragraphs: [
          "The plan was to extract features straight from the simulation. Packets in a MANET cross several hops, and no single capture sees the whole network, so turning the traces into clean labelled features was not feasible in the time I had. I trained on UNSW-NB15 instead, a public intrusion detection dataset. The simulation and the classifier are therefore two separate pieces of work, not one end-to-end detector.",
        ],
      },
      {
        heading: "Training and feature analysis",
        list: [
          "Categorical fields were one-hot encoded and numeric fields were min-max scaled.",
          "The classifier was a scikit-learn SVM with an RBF kernel.",
          "A script retrained the model once per feature, leaving out a different one each time, across 45 features.",
          "I compared each run's F1 score with the baseline that used every feature.",
        ],
      },
      {
        heading: "Results",
        paragraphs: [
          "The SVM performed poorly: the report records 28.46% accuracy with gamma at 0.5 and C at 0.1. I put that down to the parameter choices, the preprocessing and the class imbalance in the dataset.",
          "Removing any one of the features below lowered the F1 score by less than 0.01. With a baseline that weak, these numbers are a starting point for more work rather than proof that a feature is safe to drop.",
        ],
        table: {
          head: ["Feature removed", "Change in F1"],
          rows: [
            ["dtcpb (destination TCP base sequence number)", "-0.0090"],
            ["stcpb (source TCP base sequence number)", "-0.0084"],
            ["is_sm_ips_ports (same source and destination IP and port)", "-0.0024"],
            ["sinpkt (time between source packets)", "-0.0003"],
          ],
        },
      },
      {
        heading: "What I would do differently",
        list: [
          "Check the class balance before training. I found the imbalance late and had to rebuild and rerun the model overnight.",
          "Tune C and gamma with a cross-validated grid search.",
          "Report precision and recall for each attack class, because accuracy hides failures on imbalanced data.",
          "Compare against a random forest as a baseline.",
        ],
      },
    ],
    links: [
      { label: "Read the full report (PDF)", url: "/Final_Project_Report.pdf" },
      { label: "Machine learning code (GitHub)", url: "https://github.com/R1shabh-Arora/MANET_IDS" },
      { label: "NS-3 simulation (GitHub)", url: "https://github.com/R1shabh-Arora/ns3-allinone-3.40" },
    ],
  },
  {
    slug: "soc-home-lab",
    title: "SOC Home Lab with Splunk and Sysmon",
    pageTitle: "SOC Home Lab: Splunk, Sysmon, ATT&CK | Rishabh Arora",
    metaDescription:
      "How Rishabh Arora built a SOC home lab: Sysmon telemetry from Windows into Splunk, attacks from Kali Linux, and SPL detections mapped to MITRE ATT&CK.",
    summary:
      "A home lab for practising detection engineering. I attack a Windows machine from Kali Linux, collect the evidence in Splunk, and write the rules that should have caught it.",
    role: "Detection Engineer",
    date: "2025 – Present",
    image: "/covers/soc.svg",
    imageAlt: "Illustration of a SIEM event timeline bar chart with alert spikes in red",
    socialImage: "/og-image.png",
    tags: ["Splunk", "SPL", "Sysmon", "Kali Linux", "MITRE ATT&CK", "Detection Engineering"],
    sections: [
      {
        heading: "Why I built it",
        paragraphs: [
          "Reading about detections only goes so far. I wanted somewhere I could run a technique, see exactly what it leaves in the logs, and find out whether my rule fires. The lab follows the same loop as a working SOC: ingest, parse, correlate, detect, investigate.",
        ],
      },
      {
        heading: "How it fits together",
        table: {
          head: ["Part", "Job"],
          rows: [
            ["Windows endpoint", "The target, instrumented with Sysmon"],
            ["Sysmon", "Logs detail such as process creation and network connections"],
            ["Splunk Universal Forwarder", "Ships the endpoint's events to the SIEM"],
            ["Splunk", "Indexes the events, runs searches and raises alerts"],
            ["Kali Linux", "The attack machine"],
          ],
        },
      },
      {
        heading: "What I simulate",
        paragraphs: ["Each exercise is mapped to MITRE ATT&CK, so I can see which tactics I have covered:"],
        list: [
          "Credential access: attempts to steal passwords, hashes or tokens.",
          "Lateral movement: using one foothold to reach other systems.",
          "Persistence: changes that let an attacker survive a reboot or logout.",
        ],
      },
      {
        heading: "From attack to detection",
        list: [
          "Run the technique from Kali against the Windows endpoint.",
          "Find the events it produced in Splunk.",
          "Write an SPL rule for the behaviour.",
          "Tune the alert logic to reduce false positives.",
          "Record any coverage gap, with notes on how to close it.",
        ],
      },
      {
        heading: "Where it stands",
        paragraphs: [
          "The lab is ongoing. I use it as a test bed whenever I learn a new technique, and the gaps I record decide what I work on next.",
        ],
      },
    ],
    links: [],
  },
  {
    slug: "picobadusb",
    title: "PicoBadUSB: a Raspberry Pi Pico BadUSB",
    pageTitle: "PicoBadUSB: Raspberry Pi Pico BadUSB | Rishabh Arora",
    metaDescription:
      "Rishabh Arora turns a Raspberry Pi Pico into a BadUSB that types a harmless prank payload, showing how HID attacks work and how to defend against them.",
    summary:
      "A Raspberry Pi Pico that looks like a USB gadget but tells the computer it is a keyboard. It types a harmless prank, to show why an unknown USB device should never be trusted.",
    role: "Developer — Hardware Exploitation PoC",
    date: "2022",
    image: "/badUSB.jpg",
    imageAlt: "Raspberry Pi board with a USB connector, captioned Bad USB",
    socialImage: "/badUSB.jpg",
    tags: ["Raspberry Pi Pico", "CircuitPython", "USB HID", "DuckyScript", "Security Awareness"],
    sections: [
      {
        heading: "How a BadUSB works",
        paragraphs: [
          "Computers trust keyboards. When a USB device says it is a human interface device (HID), the operating system accepts its keystrokes without asking. A BadUSB abuses that trust: it types commands far faster than a person could. Blocking USB storage does not stop it, because it never appears as a drive.",
        ],
      },
      {
        heading: "The build",
        paragraphs: [
          "The Pico runs CircuitPython with Adafruit's HID library. The script interpreter is Dave Bailey's open-source pico-ducky (GPLv2), which reads DuckyScript files and turns each line into key presses. I set it up with a UK keyboard layout and wrote the payload.",
        ],
        list: [
          "On power-up it waits half a second for the computer to recognise it, then runs the payload.",
          "Connecting pin GP0 to ground starts setup mode, so the payload can be edited without running it.",
          "Pins GP4, GP5, GP10 and GP11 choose between up to four payload files.",
        ],
      },
      {
        heading: "The payload: Windows Chaos",
        paragraphs: [
          "The demo opens Notepad, Calculator, Command Prompt, Explorer, Paint and Task Manager through the Run dialog, then moves and resizes windows while typing messages such as \"Remember, it's just a prank.\" It does not download anything, change settings or touch files.",
          "It makes the point quickly: if a stranger's USB stick can open a command prompt and type into it, it can do anything the logged-in user can. Only use a device like this on machines you own or have permission to test.",
        ],
      },
      {
        heading: "How to defend against it",
        list: [
          "Lock the screen when you step away. Keystrokes sent to a locked session cannot open programs.",
          "Allow only approved USB device IDs, for example with Windows device installation restrictions.",
          "Use standard accounts for daily work, so injected commands do not run as administrator.",
          "Alert on shells started from the Run dialog, especially just after a new keyboard is connected.",
          "Teach people to hand in USB devices they find instead of plugging them in.",
        ],
      },
    ],
    links: [
      { label: "Source code (GitHub)", url: "https://github.com/R1shabh-Arora/PicoBadUSB" },
      { label: "pico-ducky by Dave Bailey (GitHub)", url: "https://github.com/dbisu/pico-ducky" },
    ],
  },
];

export const caseStudyPath = (slug: string) => `/projects/${slug}/`;
