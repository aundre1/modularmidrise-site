// Structured site content. Numbers come from facts.ts only.
export const contact = {
  email: 'aundre@modularmidrise.com',
  phone: '+1 516-810-5622',
  phoneHref: 'tel:+15168105622',
  location: 'New York metro, site selection underway',
};

export const nav = [
  { href: '/system/', label: 'System', sheet: 'A-101' },
  { href: '/factory/', label: 'Factory', sheet: 'A-201' },
  { href: '/robotics/', label: 'Robotics', sheet: 'A-301' },
  { href: '/impact/', label: 'Impact', sheet: 'G-001' },
  { href: '/investors/', label: 'Investors', sheet: 'G-101' },
];

export const footerNav = [
  { href: '/proof/', label: 'Why this time is different' },
  { href: '/roadmap/', label: 'Roadmap' },
  { href: '/projects/', label: 'Projects' },
  { href: '/partners/', label: 'Partners' },
  { href: '/team/', label: 'Team' },
  { href: '/contact/', label: 'Contact' },
  { href: '/privacy/', label: 'Privacy' },
];

export type Status = 'Engaged' | 'In discussion' | 'Planned' | 'Pilot' | 'Open';

export const partners: { name: string; role: string; status: Status; detail: string }[] = [
  { name: 'Garrison Architects', role: 'Kit of parts design', status: 'Engaged', detail: 'Designed New York City’s post disaster housing prototype (2014) and the factory built NYC Parks beach modules after Hurricane Sandy.' },
  { name: 'Mike LaRue', role: 'Manufacturing and industrial engineering', status: 'Engaged', detail: 'Built JP Cullen’s prefabrication program after a career in industrial and lean engineering.' },
  { name: 'AMSS', role: 'Modular production and lines', status: 'Engaged', detail: 'General contractor for New York City’s post disaster housing prototype; plans modular factory lines and production.' },
  { name: 'Arup', role: 'Engineering', status: 'In discussion', detail: 'Engineering review of the frame, connections and building systems.' },
];

export const openPartnerRoles = [
  { role: 'Robot and automation makers', want: 'Framing, board, MEP cobot, flat finishing and vision QA cells with a US service base.' },
  { role: 'Slim floor frame suppliers', want: 'A framework price for reference buildings and a shared connection library.' },
  { role: 'Bathroom and kitchen pod makers', want: 'Pods that land on preset anchors and present our four connections.' },
  { role: 'Contractors and developers', want: 'A pilot floor, an erection guarantee and offtake outside our own pipeline.' },
  { role: 'Systems integrators', want: 'Commissioning support with full handover of code and models.' },
];

export const team = [
  {
    name: 'Aundre Oldacre',
    role: 'Founder and Managing Member, Modular Midrise. Co CEO, AoRa Development',
    photo: '/img/team-aundre-oldacre',
    bio: 'Past Chair of the National Institute of Building Sciences Off Site Construction Council. New York developer and financier leading AoRa Development’s planned housing pipeline in Westchester.',
  },
  {
    name: 'James Garrison',
    role: 'Kit of parts design lead. Principal, Garrison Architects',
    photo: '/img/team-james-garrison',
    bio: 'Designed New York City’s urban post disaster housing prototype, set on site in 13.5 hours in 2014, and the factory built beach modules NYC Parks placed after Hurricane Sandy. Two decades of modular design.',
  },
  {
    name: 'Mike LaRue',
    role: 'Manufacturing and industrial engineering lead',
    photo: '/img/team-mike-larue',
    bio: 'Navy engineer, then a General Motors career in industrial and lean engineering. Built the prefabrication program at JP Cullen, moving site work into the shop.',
  },
];

/** The kit: what arrives finished, and what the site still does. */
export const kit = [
  { name: 'MEP wall panels', finished: 'Frame, wiring, plumbing, insulation, board and finished surface, with the four connections at each edge, pressure and continuity tested.', site: 'Set, connect the four couplings, close the seam.' },
  { name: 'Facade panels', finished: 'Frame, sheathing, membrane, insulation, windows installed, cladding, packaged heat pump unit set in.', site: 'Hang on the floor edge, seal the joint, plug in.' },
  { name: 'Floor cassettes', finished: 'Structure, acoustic layers, finish floor where the plan allows.', site: 'Land on the slim floor frame and fix.' },
  { name: 'Bathroom and kitchen pods', finished: 'Bought complete from pod makers, then received, tested and sequenced by floor.', site: 'Land on preset anchors, connect.' },
  { name: 'Slim floor steel frame', finished: 'Columns and slim floor beams fabricated off site.', site: 'Erect with cores and podium, which stay site built.' },
];

/** Wall X ray layers, outermost first. */
export const wallLayers = [
  { key: 'finish', name: 'Finished surface', where: 'Done in factory', text: 'Primed and painted flat on the table, where spray and sand lines already run in furniture plants.' },
  { key: 'board', name: 'Board', where: 'Done in factory', text: 'Placed and fastened by a board robot and bridge on a flat table, the most proven robot step in panel plants.' },
  { key: 'insulation', name: 'Insulation', where: 'Done in factory', text: 'Mineral wool fitted between studs for fire and sound. A first task for cobots and humanoid trials.' },
  { key: 'mep', name: 'MEP cartridge', where: 'Done in factory, connected on site', text: 'Pluggable power and data, hot and cold water, waste and a flexible sprinkler drop, placed by a cobot cell and tested before shipping. Four connections meet the next panel at a fixed height and offset.' },
  { key: 'frame', name: 'Frame', where: 'Done in factory', text: 'Cold formed steel studs framed by a stud robot from the building model. Above 85 feet the studs are steel.' },
];

export const connectionsList = [
  { name: 'Power and data', detail: 'One pluggable power connector and one data connector.' },
  { name: 'Hot and cold water', detail: 'Two press or union connections, color keyed.' },
  { name: 'Waste', detail: 'One shielded coupling.' },
  { name: 'Sprinkler', detail: 'One flexible hose connection, tolerant of panel misalignment.' },
];

export type Maturity = 'In production worldwide' | 'Pilot' | 'Research';

/** Walk the line: factory stations in flow order. */
export const stations: {
  id: string; line: string; name: string; does: string; maturity: Maturity; phase: string;
}[] = [
  { id: 'kitting', line: 'Spine', name: 'Kitting supermarket', does: 'Suppliers deliver to the spine in floor sequence. Parts are kitted to carts for each panel. AI agents forecast demand 16 weeks out and check every invoice against its order.', maturity: 'In production worldwide', phase: 'Pilot cell' },
  { id: 'framing', line: 'Line A', name: 'Frame station', does: 'Roll formers cut steel studs from coil; a stud robot places them and the frame is fastened from the building model.', maturity: 'In production worldwide', phase: 'Pilot cell' },
  { id: 'mep', line: 'Line A', name: 'MEP cobot cell', does: 'Collaborative robots place pipe, conduit, boxes and the four edge connections into the open panel, then the cartridge is pressure and continuity tested.', maturity: 'Pilot', phase: 'Pilot cell' },
  { id: 'board', line: 'Line A', name: 'Board robot and bridge', does: 'Insulation goes in, then a board robot places and fixes sheets while a bridge nails, screws, routes and saws openings.', maturity: 'In production worldwide', phase: 'Pilot cell' },
  { id: 'finish', line: 'Line A', name: 'Flat finishing', does: 'Panels are sprayed and sanded flat, the way furniture plants finish boards, which removes most taping and painting from the site.', maturity: 'Pilot', phase: 'Full plant' },
  { id: 'facade', line: 'Line B', name: 'Facade line', does: 'Frame, sheathing, membrane, insulation, windows installed with a glazing manipulator, cladding, then a water test.', maturity: 'In production worldwide', phase: 'Full plant' },
  { id: 'qa', line: 'Lines A and B', name: 'Vision QA', does: 'Every panel is laser scanned and checked against the model. The scan feeds the as built record and the warranty file.', maturity: 'In production worldwide', phase: 'Pilot cell' },
  { id: 'pods', line: 'Cell E', name: 'Pod receiving', does: 'Bought bathroom and kitchen pods are received, connection tested and sequenced by floor. Humanoid trials start here, off the critical path.', maturity: 'Research', phase: 'Full plant' },
  { id: 'outbound', line: 'Outbound', name: 'Outbound by floor', does: 'Flat panels are packed on frames and loaded in floor by floor order. Trucks carry product, not air, with no wide load escorts.', maturity: 'In production worldwide', phase: 'Pilot cell' },
];

/** Robotics atlas. Proven where stated; our phase is a plan. */
export const robots: {
  name: string; does: string; provenWhere: string; sourceUrl?: string; sourceName?: string; maturity: Maturity; ourPhase: string;
}[] = [
  { name: 'Framing robots', does: 'Place studs and fasten wall frames on a flat table from the building model.', provenWhere: 'Panel plants in Europe and North America. Model driven robotic framing now builds homes for D.R. Horton.', sourceUrl: 'https://www.therobotreport.com/promise-robotics-partners-d-r-horton-physical-ai-homebuilding/', sourceName: 'The Robot Report, Oct 13, 2026', maturity: 'In production worldwide', ourPhase: 'Pilot cell, 2027' },
  { name: 'Board and sheetrock robots', does: 'Place, fix and cut board on the panel, then nail, screw and route openings.', provenWhere: 'Standard on flat tables in production wall panel lines from German and Swedish makers.', maturity: 'In production worldwide', ourPhase: 'Pilot cell, 2027' },
  { name: 'Plaster and skim coat', does: 'Spray and sand joint compound to a finish level.', provenWhere: 'On US job sites today: five to seven days of drywall finishing cut to about two.', sourceUrl: 'https://saemobilus.sae.org/articles/drywall-finishing-robots-accelerate-construction-schedules-tbmg-53533', sourceName: 'SAE Mobilus', maturity: 'In production worldwide', ourPhase: 'Factory flat finishing, full plant' },
  { name: 'Painting', does: 'Prime and paint wall panels and stitch joints.', provenWhere: 'Autonomous painting robots finish drywall on commercial sites; flat spray lines finish boards in furniture plants.', sourceUrl: 'https://www.robotics247.com/article/okibo_launches_autonomous_ai_guided_painting_and_drywall_finishing_eg7_robot', sourceName: 'Robotics 24/7', maturity: 'In production worldwide', ourPhase: 'Full plant' },
  { name: 'Tiling', does: 'Set floor tile in lobbies and amenity floors.', provenWhere: 'Floor tile robots ship from makers in China; US listing and service are still open questions. We design tile out of the units.', maturity: 'Pilot', ourPhase: 'Site use only, later' },
  { name: 'MEP cobots', does: 'Place pipe, conduit, device boxes and couplings into an open panel.', provenWhere: 'Collaborative robots run pick and place and welding in factories worldwide. Our MEP cell is a custom build on that hardware.', maturity: 'Pilot', ourPhase: 'Pilot cell, 2027' },
  { name: 'Vision QA', does: 'Laser scan each panel against the model before it ships.', provenWhere: 'Standard in automated panel and precast plants.', maturity: 'In production worldwide', ourPhase: 'Pilot cell, 2027' },
  { name: 'Layout robots', does: 'Print the floor plan on the slab for site crews.', provenWhere: 'Peer reviewed: a robot and operator laid out five times faster than a typical two person crew.', sourceUrl: 'https://link.springer.com/10.1007/s41693-025-00163-z', sourceName: 'Construction Robotics, 2025', maturity: 'In production worldwide', ourPhase: 'Every site' },
  { name: 'Humanoids', does: 'Load magazines, kit parts to carts, tend machines, hang insulation, fit trim in pods.', provenWhere: 'A Korean wooden modular housing maker signed to put humanoids on its line in Sept 2026. No one has published productivity data yet.', sourceUrl: 'https://view.asiae.co.kr/en/article/2026090809370628061', sourceName: 'Asia Economy, Sept 8, 2026', maturity: 'Research', ourPhase: 'Measured trial, off the critical path' },
];

/** Modular graveyard: what failed, and the choice that answers it. */
export const graveyard = [
  { year: '2021', name: 'Katerra', why: 'Tried to own every step of construction at once, with large plants ahead of steady orders.', answer: 'One product, a kit of parts. Pods and frame are bought; we make the flat panels where robots already work.' },
  { year: '2023', name: 'Entekra', why: 'A single plant could not stand alone without enough steady demand.', answer: 'Pipeline before plant: a mock up bay, then a leased pilot cell, then a full plant only with two buildings under contract, one from an outside developer.' },
  { year: '2023', name: 'Veev', why: 'Chased scale before demand was proven.', answer: 'Capital in stages, each released by a measured gate.' },
  { year: '2026', name: 'Factory_OS', why: 'Layoffs after new business and funding dried up, despite thousands of homes delivered.', answer: 'The plant is its own company that sells to outside developers, with contractor and developer equity and offtake.' },
  { year: 'Across the industry', name: 'Volumetric boxes', why: 'Shipping air, wide load escorts, duplicated walls and floors above eight stories, finishing inside a box where robots cannot reach.', answer: 'Flat parts on a slim floor frame. Dense trucks, any height, and finishing done flat on tables.' },
];

/** Roadmap gates, in order. Status is evidence status, never a promise. */
export const gates = [
  { name: 'Platform definition', when: 'Now to Q2 2027', scope: 'Freeze the kit catalog, the four connection standard and the frame choice. Review by New York licensed electrical and plumbing engineers.', exit: 'Standard frozen and reviewed.', status: 'In progress' },
  { name: 'Mock up apartment bay', when: 'Q3 to Q4 2027', scope: 'Two MEP wall panels, a facade panel with window, a floor section and a bought pod, built on production robots with programs generated from the model. Trucked, erected and connected at a test site.', exit: 'Connection time, pressure, air leakage, sound and labor hours by step measured under a third party inspector.', status: 'Planned' },
  { name: 'Priced floor', when: 'After the bay', scope: 'A full floor of a real building priced from the measured bay, with AoRa Center as the candidate.', exit: 'A priced floor package a lender and an outside developer accept.', status: 'Planned' },
  { name: 'Pilot cell', when: 'After a building is committed', scope: 'A leased pilot cell with one wall line and the MEP cobot cell, supplying interior walls for a first building.', exit: 'Mock up passes fire, acoustic and inspection review; one building committed.', status: 'Planned' },
  { name: 'Full plant', when: 'With two buildings under contract', scope: 'Lines A and B, floor, millwork and pod cells, outbound by floor. New York metro, site selection underway.', exit: 'Two buildings under contract, at least one from an outside developer.', status: 'Planned' },
];

export const projects = [
  { name: 'AoRa Center', place: 'Mount Vernon, New York', status: 'Proposed lead project', text: 'A planned mixed income building and the candidate for the first priced floor package. Planned, not contracted.', factId: 'aoraCenterHomes' as const },
  { name: 'AoRa Development pipeline', place: 'Mount Vernon, Yonkers and New Rochelle', status: 'Planned demand', text: 'A planned pipeline that gives a first plant a starting load. Outside developers must follow, because a plant that sells only to its parent fails.', factId: 'pipeline' as const },
];
