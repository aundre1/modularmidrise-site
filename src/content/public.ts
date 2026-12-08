export const gates = [
  { title:'Build and finish an apartment bay', detail:'Combine a facade panel, a service wall, a finished floor and a compact wet area in one representative assembly.', evidence:'Transport, erect and inspect the bay. Record damage, fit, accepted yield and labor.' },
  { title:'Price a whole floor', detail:'Use a real plan set and the measured bay to build a scope and cost comparison. AoRa Center is the proposed lead project.', evidence:'Compare installed scope, field crew hours, schedule and total cost on the same basis.' },
  { title:'Launch the first line', detail:'Choose an initial production mix from the funded floor releases and the work measured during the pilot.', evidence:'Confirm site terms, funded releases and equipment acceptance criteria.' },
  { title:'Expand on committed demand', detail:'Add capacity where the first line demonstrates a material throughput constraint.', evidence:'Require a signed independent buyer and measured evidence of the bottleneck.' },
];
export const views = [
  { key:'assembly', title:'Building assembly', alt:'Exploded steel frame multifamily concept with detached facades, exposed floor cassettes and a wet area assembly', parts:[
    { title:'Facade panel', x:20,y:47, factory:'Install insulation, glazing and the specified exterior finish.', field:'Set, align, seal and inspect panel interfaces.' },
    { title:'Floor cassette', x:49,y:23, factory:'Prepare the floor assembly and protect the specified finish for transport.', field:'Erect, connect and close the joints.' },
    { title:'Structural frame', x:49,y:79, factory:'Coordinate the frame geometry, anchors and interfaces with the panel system.', field:'Erect the structure and inspect the load path and connections.' },
  ]},
  { key:'bay', title:'Apartment bay', alt:'Finished apartment bay with detached floor cassette, glazed facade, service wall and tiled bathroom', parts:[
    { title:'Service wall', x:80,y:47, factory:'Preassemble the accessible mechanical, electrical and plumbing runs in a repeatable wall.', field:'Make final connections and perform required tests and inspections.' },
    { title:'Wet area', x:71,y:19, factory:'Evaluate repeatable waterproofing, tile and fixture installation.', field:'Set and connect the assembly. Verify interfaces and waterproof transitions.' },
    { title:'Floor finish', x:48,y:63, factory:'Install and protect the specified finish where the cassette design allows.', field:'Close seams, transitions and any remaining trim.' },
  ]},
  { key:'materials', title:'Material options', alt:'Exploded mass timber frame with detached timber and architectural precast facade options', parts:[
    { title:'Timber enclosure', x:22,y:42, factory:'Coordinate timber panels, glazing and finishes to the project detail.', field:'Connect and inspect the enclosure interfaces.' },
    { title:'Mass timber frame', x:49,y:32, factory:'Coordinate timber geometry and connection locations with the kit.', field:'Erect, connect and verify the structural assembly.' },
    { title:'Precast option', x:82,y:42, factory:'Evaluate a precast enclosure option where project engineering supports it.', field:'Set, anchor, seal and inspect the joints.' },
  ]},
];
export const energy = [
  { key:'solar', title:'Onsite generation and storage', alt:'Concept cutaway with rooftop solar, facade solar, and a separate equipment room with battery cabinets', detail:'Evaluate roof and facade solar with battery storage against the project load profile, electrical design and interconnection options.' },
  { key:'geoexchange', title:'Ground source heating and cooling', alt:'Concept cutaway of heat pumps and vertical ground loops below a multifamily building', detail:'Evaluate a ground loop and heat pumps against site conditions, the building load and the space required for the borefield.' },
  { key:'recovery', title:'Wastewater heat recovery', alt:'Concept cutaway with separate wastewater and hydronic risers, heat pumps and thermal storage', detail:'Test whether recoverable wastewater heat and thermal storage can serve a useful building load. Keep wastewater and building loops separate.' },
];
