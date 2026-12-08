/**
 * Fact register. The only place numbers live on this site.
 * Every figure carries one tag: Target, Company estimate, or Source (linked and dated).
 * Never add returns, IRR, multiples, raise size, pro forma, cap table or terms here.
 */
export type Tag = 'Target' | 'Company estimate' | 'Source';

export interface Fact {
  id: string;
  value: string;
  label: string;
  tag: Tag;
  note?: string;
  source?: { name: string; url: string; date: string };
}

const f = (x: Fact) => x;

export const facts = {
  finishedBeforeSite: f({
    id: 'finishedBeforeSite',
    value: '80%',
    label: 'Complete at delivery',
    tag: 'Target',
    note: 'Share of baseline installation and finishing labor within the kit scope performed in the factory before shipment.',
  }),
  roboticSteps: f({
    id: 'roboticSteps',
    value: '80%',
    label: 'Factorywide autonomy',
    tag: 'Target',
    note: 'Share of baseline direct factory work minutes performed without human intervention across the factory, including kitting, checks, rework and recovery. Supplier and field work are reported separately.',
  }),
  stories: f({
    id: 'stories',
    value: '5 to 20',
    label: 'stories, one kit of parts',
    tag: 'Target',
    note: 'Design scope of the kit: the same walls, facades and pods serve a 5 story and a 20 story building.',
  }),
  hardCost: f({
    id: 'hardCost',
    value: '30% to 40%',
    label: 'lower hard cost than conventional construction',
    tag: 'Target',
  }),
  scheduleConventional: f({
    id: 'scheduleConventional',
    value: '18 to 24 months',
    label: 'typical on site schedule for a mid rise building today',
    tag: 'Company estimate',
  }),
  scheduleKit: f({
    id: 'scheduleKit',
    value: '9 to 12 months',
    label: 'schedule with the kit',
    tag: 'Target',
  }),
  carryPerHomeMonth: f({
    id: 'carryPerHomeMonth',
    value: '$4,660',
    label: 'carry and site overhead per home for each month of critical path',
    tag: 'Company estimate',
    note: 'Derived from a July 2026 schedule review of a 747 home building: about $3.5 million per month of critical path.',
  }),
  shortage: f({
    id: 'shortage',
    value: '3.7 to 5.5 million',
    label: 'homes the United States is short',
    tag: 'Source',
    source: { name: 'Congressional Research Service, IN12628', url: 'https://www.everycrsreport.com/reports/IN12628.html', date: 'Dec 15, 2025' },
  }),
  offsiteShare: f({
    id: 'offsiteShare',
    value: 'About 3%',
    label: 'of US multifamily buildings were built with modular or panelized methods in 2024',
    tag: 'Source',
    source: { name: 'NAHB Eye on Housing', url: 'https://eyeonhousing.org/2026/10/market-share-for-modular-and-other-non-site-built-housing-in-2025/', date: 'Oct 2026' },
  }),
  prototypeHours: f({
    id: 'prototypeHours',
    value: '13.5 hours',
    label: 'to set New York City’s post disaster housing prototype on site, 2014',
    tag: 'Source',
    note: 'Our team’s earlier work: Garrison Architects (design) and AMSS (general contractor), for NYC Emergency Management.',
    source: { name: 'Architectural Record', url: 'https://www.architecturalrecord.com/articles/3172', date: 'Jun 13, 2014' },
  }),
  beachModules: f({
    id: 'beachModules',
    value: '35',
    label: 'factory assembled steel modules placed at 15 NYC beach sites within five months after Hurricane Sandy',
    tag: 'Source',
    note: 'Designed by Garrison Architects for NYC Parks and the Department of Design and Construction. Comfort and lifeguard stations, not homes.',
    source: { name: 'ENR, NYC Parks Beach Restoration Modules', url: 'https://www.enr.com/articles/284', date: 'Mar 11, 2015' },
  }),
  promiseHomes: f({
    id: 'promiseHomes',
    value: '1,250+',
    label: 'homes D.R. Horton will build with Promise Robotics’ model driven robotic framing',
    tag: 'Source',
    source: { name: 'The Robot Report', url: 'https://www.therobotreport.com/promise-robotics-partners-d-r-horton-physical-ai-homebuilding/', date: 'Oct 13, 2026' },
  }),
  layoutFaster: f({
    id: 'layoutFaster',
    value: '5 times',
    label: 'faster layout by a robot and operator than a typical two person crew',
    tag: 'Source',
    source: { name: 'Construction Robotics (Springer), peer reviewed', url: 'https://link.springer.com/10.1007/s41693-025-00163-z', date: '2025' },
  }),
  drywallDays: f({
    id: 'drywallDays',
    value: '5 to 7 days to about 2',
    label: 'drywall spraying and sanding time with a robotic finishing system on site',
    tag: 'Source',
    source: { name: 'SAE Mobilus, on Canvas', url: 'https://saemobilus.sae.org/articles/drywall-finishing-robots-accelerate-construction-schedules-tbmg-53533', date: '2024' },
  }),
  pipeline: f({
    id: 'pipeline',
    value: '1,600+',
    label: 'homes planned by AoRa Development in Mount Vernon, Yonkers and New Rochelle',
    tag: 'Company estimate',
    note: 'Planned demand, not contracted. It gives a first plant a starting load; it does not validate the product.',
  }),
  aoraCenterHomes: f({
    id: 'aoraCenterHomes',
    value: '747',
    label: 'planned homes at AoRa Center, Mount Vernon, the proposed lead project',
    tag: 'Company estimate',
  }),
  homesPerYear: f({
    id: 'homesPerYear',
    value: 'About 1,000',
    label: 'homes a year from one full plant at maturity',
    tag: 'Company estimate',
  }),
  homesFirstYears: f({
    id: 'homesFirstYears',
    value: '1,750 to 2,600',
    label: 'homes from 2028 through 2031, downside to base case',
    tag: 'Company estimate',
  }),
  plantSize: f({
    id: 'plantSize',
    value: '200,000 to 250,000 SF',
    label: 'full plant under roof, two shifts',
    tag: 'Company estimate',
  }),
  pilotCell: f({
    id: 'pilotCell',
    value: '60,000 to 80,000 SF',
    label: 'leased pilot cell: one wall line and the MEP cobot cell',
    tag: 'Company estimate',
  }),
  plantJobs: f({
    id: 'plantJobs',
    value: '178',
    label: 'factory jobs across two shifts at full run',
    tag: 'Company estimate',
  }),
  partNumbers: f({
    id: 'partNumbers',
    value: 'Under 400',
    label: 'purchased part numbers for the whole kit',
    tag: 'Target',
  }),
  connections: f({
    id: 'connections',
    value: '4',
    label: 'standard connections on every panel edge',
    tag: 'Target',
    note: 'Power and data; hot and cold water; waste; sprinkler. Built from listed products in use today.',
  }),
} satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;
export const allFacts: Fact[] = Object.values(facts);
