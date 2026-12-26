/* THE HOUSE. Everything the 3D model, plans, room list and areas show comes from here.
   Units are feet. x runs left to right seen from the road, y runs from the front wall (0) to the back.
   Change a number, reload the page, and the model and the plans both follow. */
const HOUSE = (() => {
  const W = 30, D = 38;            // footprint, wall to wall across the plot
  const FY = -14.5;                // front of the upper floors; the window shades reach the plot line at -16
  const FF = 10.5;                 // floor to floor
  const PLOT = { x0: 0, x1: 30, y0: -16, y1: 44 };   // 30 x 60 ft plot (assumed)
  // front: car gate and walking gate, as [from, to]
  const YARD = { gate: [5.8, 24.2], wicket: [24.7, 28.2] };
  const DUCT = { x: 6.09, y: 19.39, w: 1.56, d: 1.56 };   // closed pipe duct from the ground to the roof: drain, water and fan pipes
  const SKY = { x: 5, y: 3.5, w: 4, d: 4 };   // rooflight in the terrace floor, above the kitchen island
  const STAIR = { x0: 20.9, x1: 29.25, y0: 14.9, yL: 21.57, y1: 25.575, mid: 25.075, risers: 18 };

  // Shared wall lines. Keep new walls on these so beams and pipes stay simple.
  const E = .75, P = .375;         // 9 inch outer walls, 4.5 inch partitions
  const L1 = 12.14, L2 = 16.51, L3 = 21.14, L4 = 25.76, XB = 14.565, XR = 17.565, LF = 10.64, XD = 12.865, XS = 5.59;
  const XW = 7.84;   // end wall of the ground and first-floor bathroom block
  const ductWalls = () => [wall(5.9, 19.01, 5.9, 20.95, P), wall(5.9, 19.2, 7.65, 19.2, P)];
  const wetVent = (s, h) => [vent(18.2, 2, s, h), vent(23.4, 2, s, h)];   // toilet and bathroom each have a window in the left wall

  // opening: [kind, centre along the wall, width, sill, head, hinge(0 start,1 end), swing(+1/-1)]
  const win = (c, w, s = 2.75, h = 7.5) => ({ k: 'win', c, w, s, h });
  const vent = (c, w = 2, s = 5.5, h = 7.5) => ({ k: 'vent', c, w, s, h });
  const door = (c, w = 2.6, hinge = 0, swing = 1) => ({ k: 'door', c, w, s: 0, h: 7, hinge, swing });
  const barred = (c, w) => ({ ...win(c, w, 3, 8), bars: 1 });   // ground-floor window with a fixed steel grille
  const wall = (x1, y1, x2, y2, t, ops = []) => ({ x1, y1, x2, y2, t, ops });
  const pocket = (c, w = 2.5, to = 0) => ({ ...door(c, w, to), pocket: 1 }); // slides into the wall, needs no swing space
  const low = (w, top) => ({ ...w, top });   // a wall that stops under the stair
  const skin = w => ({ ...w, skin: 1 });     // thin wall whose road or left side is outdoors
  const S6 = 25.08;                          // wall line under the upper stair flight
  // The side walls stand on the plot boundary, so they only have small bathroom windows, one for the utility, and the first-floor event windows. They sit flush, with no shade over the neighbour's land.
  const sides = (y0 = FY, left = [], right = []) => [wall(.375, y0, .375, 38, E, left), wall(29.625, y0, 29.625, 38, E, right)];
  const flush = c => ({ ...win(c, 5, 3, 8), flush: 1 });
  // the stair has its own closed hall on every floor: a solid wall with a door, and frosted strips above eye level for daylight
  const stairSide = () => wall(20.7, LF, 20.7, 25.95, P, [{ ...door(12.8, 3.4, 0, 1), lock: 1 }, vent(20, 8, 7.6, 9.4)]);
  const stairFront = () => wall(20.5, LF, 29.25, LF, P, [vent(25, 7, 7.6, 9.4)]);
  const floors = [
    { id: 'ground', name: 'Ground floor', short: 'Ground', z: 0,
      blurb: 'An open hall, a bedroom for older parents or guests, and a toilet and bathroom that open from the hall. One solid steel door at the front, one at the back.',
      walls: [
        ...sides(10.45, wetVent(7.6, 9.2).map(o => ({ ...o, bars: 2 }))),
        wall(E, 37.625, 29.25, 37.625, E, [barred(6.7, 6), { ...door(15.4, 3.4, 0, -1), steel: 1 }, barred(23.5, 8)]),
        skin(wall(E, LF, 29.25, LF, P, [barred(7, 8), barred(17.6, 5.4), { ...door(23, 3.8, 1, -1), steel: 1 }, { ...vent(27.2, 2.6, 7.6, 9.4), bars: 2 }])), stairSide(),
        // bedroom, toilet and bathroom, below the same rooms upstairs; the short thick wall boxes in the drain pipe
        wall(E, L4, 13.055, L4, P), wall(E, L2, 8.0275, L2, P), wall(E, L3, 7.65, L3, P), ...ductWalls(),
        wall(XW, 16.325, XW, 25.95, P, [door(17.95, 2.3, 0, -1), door(24.05, 2.8, 1, 1)]),
        wall(XD, 25.575, XD, 37.25, P, [door(27.7, 3, 1, -1)]),
        // under the stair: storage only
        low(wall(24.9, 15.1, 29.25, 15.1, P, [door(27.3, 2.4, 1, 1)]), 9.3),
        ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => { const t = (STAIR.yL - STAIR.y0) / 8; return low(wall(S6, STAIR.yL - n * t, S6, STAIR.yL - (n - 1) * t, P), FF / 2 + n * FF / 18 - 1.1); }),
        low(wall(20.9, 21.5, 29.25, 21.5, P), 4.75), low(wall(20.9, 25.4, 29.25, 25.4, P), 4.6)
      ],
      rooms: [
        { n: 'Covered porch and parking', x: 0, y: FY, w: 30, d: 10.45 - FY, f: 'paver', open: 1, v: [27, -12.8, 14, 6], lbl: [14.9, 7.6], note: 'Two cars side by side, both fully under the floor above, each free to leave on its own. About 6 ft stays clear in front of the family door, the only entrance from the road side. Move the cars out for extra event space.' },
        { n: 'Open hall', x: E, y: 10.825, w: 28.5, d: 26.4, f: 'tile', v: [14.4, 23.5, 26, 32], lbl: [14.2, 18], note: 'The sitting area is at the quiet back, behind the stair. A tea counter with sink and small fridge stands in the front corner, on the same pipes as the toilet, so nobody has to climb to the kitchen for tea or water. Two barred windows to the porch, a steel door to the back strip.',
          parts: [[E, 10.825, 19.76, 5.5], [8.03, 16.325, 12.48, 9.3], [13.055, 25.625, 16.195, 11.625]] },
        { n: 'Entrance and stair hall', x: 20.9, y: 10.825, w: 8.35, d: 4.075, f: 'tile', v: [28, 11.7, 21.5, 14], lbl: [25, 12.6], note: 'The family door opens here. The stair goes straight up from it, so people can reach any floor without walking through the hall, and nobody in the hall sees them.' },
        { n: 'Ground bedroom', x: E, y: 25.95, w: 11.925, d: 11.3, f: 'wood', v: [9.6, 28.2, 2.5, 35], note: 'For older parents or guests who cannot climb stairs. A 3 ft door, with the bathroom right next to it.' },
        { n: 'Bathroom', x: E, y: 21.325, w: 6.9, d: 4.25, f: 'grip', wet: 1, v: [6.8, 24.6, 2, 22.6], note: 'Opens from the hall, a few steps from the bedroom door. Step-free shower with grab bars, small high window in the left wall. The door opens outwards, so help can get in if someone falls.' },
        { n: 'Guest toilet', x: E, y: 16.7, w: 6.9, d: 4.25, f: 'grip', wet: 1, v: [5, 17.6, 1.6, 20], note: 'For short visits, straight from the hall. WC and basin, small high window in the left wall. The closed duct in the corner holds the drain for all floors.' },
        { n: 'Tall storage', x: 25.27, y: 15.29, w: 3.98, d: 6.02, f: 'tile', v: [27, 16.1, 27.4, 21.3], lbl: [27.3, 18.8], note: 'Under the upper flight, with a normal door. Shoes, inverter, cleaning things.' },
        { n: 'Low storage', x: 21.25, y: 21.7, w: 8, d: 3.5, f: 'tile', v: [25.8, 29.5, 25.8, 24], lbl: [25.9, 23.9], note: 'Under the landing, about 4½ ft high, opened from the hall. Folding chairs, tools.' }
      ],
      items: [
        ['car', 5.5, -10, 6, 13.6, 'S'], ['car', 17.4, -10, 6, 13.6, 'S'], ['bike', 1.4, 2.4, 2.2, 5.6, 'S'],
        ['plant', 27.6, 35.6, 1.4, 1.4, 'S'], ['kcounter', E, 14.3, 4.9, 2, 'S'], ['fridge', 5.75, 14.1, 2.2, 2.2, 'S'],
        ['rug', 20.2, 28.2, 6.4, 7.2, 'E'], ['sofa', 26.3, 28.2, 2.9, 7, 'W'], ['low', 22.6, 30, 2, 3.4, 'E'], ['tv', 13.06, 29.5, 1.3, 4.2, 'E'],
        ['wc', 3.9, 18.75, 1.4, 2.2, 'S'], ['basin', 1.4, 19.6, 1.6, 1.35, 'S'], ['arm', 18.6, 27.3, 2.5, 2.5, 'E'],
        ['shower', E, 21.325, 2.6, 4.25, 'E'], ['wc', 3.7, 21.325, 1.4, 2.2, 'N'], ['basin', 5.6, 21.325, 1.6, 1.3, 'N'],
        ['bed', E, 30.2, 6.6, 5.4, 'E'], ['side', E, 35.7, 1.4, 1.4, 'E'], ['wardrobe', 10.675, 30.4, 2, 6.6, 'W'], ['arm', 1.4, 26.4, 2.5, 2.5, 'N']
      ] },

    { id: 'first', name: 'First floor', short: 'First', z: FF,
      blurb: 'One big open floor for the family and for events. The only rooms are a toilet and a bathroom, side by side against the left wall.',
      walls: [
        ...sides(FY, [flush(-1.5), flush(8), ...wetVent(5.5, 7.5)], [flush(-6.5), flush(3), flush(31.6)]),
        wall(E, FY + .375, 29.25, FY + .375, E, [{ ...win(6.2, 8, 2.5, 8), shade: 1 }, { ...win(20.6, 14, 2.5, 8), shade: 1 }]),
        wall(E, 37.625, 29.25, 37.625, E, [win(7, 10, 2.5, 8), win(20.6, 13, 2.5, 8)]),
        wall(E, L2, 8.0275, L2, P), wall(E, L3, 7.65, L3, P), wall(E, L4, 8.0275, L4, P), ...ductWalls(),
        wall(XW, 16.325, XW, 25.95, P, [door(17.95, 2.3, 0, -1), door(23.75, 2.4, 1, -1)]),
        wall(20.7, L4, 29.25, L4, P),
        stairSide(), stairFront()
      ],
      rooms: [
        { n: 'Family and event hall', x: E, y: FY + E, w: 28.5, d: 51, f: 'tile', v: [27, 2, 5, -9], lbl: [17, 5], note: 'Everyday TV corner at the front, everything else left clear. Seats about 40 to 50 people in the front and middle, with food or a second group at the back. Windows on all four sides let air cross the hall. Two washbasins stand in the back left corner, behind the bathroom. A chair cupboard stands behind the stair.',
          parts: [[E, -13.75, 28.5, 24.2], [E, 10.45, 19.76, 5.875], [8.03, 16.325, 12.48, 9.625], [E, 25.95, 28.5, 11.3]] },
        { n: 'Stair hall', x: 20.9, y: 10.825, w: 8.35, d: 4.075, f: 'tile', v: [28, 11.7, 21.5, 14], lbl: [25, 12.6], note: 'Closed off from the event hall. Family can go up and down during an event without being seen. The solid door locks from the hall side with a turn knob and a bolt, and from the stair side with a key. It opens towards the stair, the way people leave.' },
        { n: 'Toilet', x: E, y: 16.7, w: 6.9, d: 4.25, f: 'grip', wet: 1, v: [5, 17.6, 1.6, 20], note: 'Separate from the bathroom, so guests never queue behind a shower. Own window in the left wall. Washbasins are around the corner.' },
        { n: 'Bathroom', x: E, y: 21.325, w: 6.9, d: 4.25, f: 'grip', wet: 1, v: [6.6, 24.8, 2, 22.6], note: 'A second WC during events, and a shower if someone sleeps here. Own window in the left wall, storage loft above.' }
      ],
      items: [
        ['wc', 3.9, 18.75, 1.4, 2.2, 'S'], ['basin', 1.4, 19.6, 1.6, 1.35, 'S'], ['basin', 2.2, 25.95, 1.55, 1.45, 'N'], ['basin', 4.6, 25.95, 1.55, 1.45, 'N'], ['wardrobe', 23, 25.95, 6, 1.9, 'N'],
        ['tv', E, -12.6, 1.3, 6.6, 'E'], ['rug', 3.6, -13.2, 6.4, 7.6, 'E'], ['sofa', 10, -13, 2.9, 7.4, 'W'], ['low', 6, -11, 2, 3.4, 'E'], ['arm', 7.4, -4.9, 2.5, 2.5, 'S'],
        ['round', 23, 31.6, 3, 3, 'S'], ['chair', 21.2, 32.3, 1.6, 1.5, 'E'], ['chair', 26.2, 32.3, 1.6, 1.5, 'W'], ['plant', 27.7, -13.5, 1.4, 1.4, 'S'], ['plant', 27.7, 35.7, 1.3, 1.3, 'S'],
        ['shower', E, 21.325, 2.6, 4.25, 'E'], ['wc', 3.7, 21.325, 1.4, 2.2, 'N'], ['basin', 5.6, 21.325, 1.6, 1.3, 'N'],
        ['seat', 15.4, -13.75, 10.4, 1.6, 'N']
      ] },

    { id: 'second', name: 'Second floor', short: 'Second', z: FF * 2,
      blurb: 'Where the family lives: a living room at the front, an open kitchen and dining space behind it, both bedrooms at the quiet back.',
      walls: [
        ...sides(FY, [{ ...vent(14.3, 2.6, 4.5, 7.5), flush: 1 }, ...wetVent(5.5, 7.5)]),
        wall(E, FY + .375, 29.25, FY + .375, E, [{ ...win(6.2, 8, 2.5, 8), shade: 1 }, { ...win(20.6, 14, 2.5, 8), shade: 1 }]),
        wall(E, 37.625, 29.25, 37.625, E, [win(6.7, 6.5), vent(14.2, 1.6), win(22.5, 6)]),
        wall(E, L1, 14.375, L1, P, [pocket(8.9)]),
        wall(E, L2, 14.7525, L2, P), wall(E, L3, 9.35, L3, P), ...ductWalls(), wall(XW, 19.01, XW, 20.95, P),
        wall(9.54, 16.7, 9.54, 25.575, P, [door(18, 2.4, 0, -1)]), wall(XB, 11.95, XB, 16.325, P),
        wall(E, L4, 29.25, L4, P, [pocket(6.6), door(16.025, 2.5, 1, 1), door(19, 2.5, 0, 1)]), wall(XD, 25.95, XD, 37.25, P, [door(27.7, 2.6, 1, -1)]), wall(XR, 25.95, XR, 37.25, P),
        stairSide(), stairFront()
      ],
      rooms: [
        { n: 'Living room', x: E, y: FY + E, w: 28.5, d: 14.125, f: 'tile', v: [27.5, -.8, 5, -10], lbl: [19, -5], note: 'A full living room across the front, open to the dining space behind. Window seat with storage.', parts: [[E, -13.75, 28.5, 14.125]] },
        { n: 'Open kitchen', x: E, y: .375, w: 13.4, d: 11.575, f: 'tile', v: [15, 2.4, 2, 10], lbl: [5.6, 2.4], note: 'L-shaped counter, and an island that runs straight into the dining table. A rooflight above the island brings daylight from the terrace. The hob vents up through the roof.' },
        { n: 'Dining', x: 14.15, y: .375, w: 15.1, d: 10.075, f: 'tile', v: [27.5, 9.4, 6, 4], lbl: [22, 6], parts: [[14.15, .375, 15.1, 10.075], [14.15, 10.45, 6.36, 1.5]], note: 'Seats six, with clear floor beside it for a longer table when guests come.' },
        { n: 'Stair hall', x: 20.9, y: 10.825, w: 8.35, d: 4.075, f: 'tile', v: [28, 11.7, 21.5, 14], lbl: [25, 12.6], note: 'Its door is the front door of the family floor. Give it a proper lock, so guests from an event cannot wander in.' },
        { n: 'Utility', x: E, y: 12.325, w: 13.625, d: 4, f: 'grip', v: [13.4, 15.2, 2, 13.8], note: 'Washing machine, sink, mops, gas cylinder. Long enough to dry clothes indoors, away from the dust. Own window in the left wall, plus an exhaust fan.' },
        { n: 'Study and linen space', x: 9.73, y: 16.7, w: 10.78, d: 8.87, f: 'tile', v: [19.4, 17.6, 11, 23.5], lbl: [16, 20.5], note: 'Open space outside the bedrooms, with a desk and a tall linen cupboard. It has no window of its own, so it needs good lights.' },
        { n: 'Family bathroom', x: E, y: 16.7, w: 8.6, d: 4.25, f: 'grip', wet: 1, v: [7.6, 17.7, 2, 18.6], note: 'For the kids’ room and daytime use. Own window in the left wall, storage loft above.' },
        { n: 'Main bathroom', x: E, y: 21.325, w: 8.6, d: 4.25, f: 'grip', wet: 1, v: [8.6, 24.7, 2, 22.6], note: 'Private to the main bedroom. Sliding door, own window in the left wall.' },
        { n: 'Main bedroom', x: E, y: 25.95, w: 11.925, d: 11.3, f: 'wood', v: [10.2, 28.2, 2.5, 35], note: 'Only the bed, so there is less room to cool. King-size bed with drawers below.' },
        { n: 'Dressing room', x: 13.055, y: 25.95, w: 4.32, d: 11.3, f: 'wood', v: [14.2, 27, 14.2, 37], note: 'Wardrobes up to the ceiling, kept out of the cooled bedroom. The two doors also keep out noise and heat from the landing.' },
        { n: 'Kids’ bedroom', x: 17.755, y: 25.95, w: 11.495, d: 11.3, f: 'wood', v: [20.4, 28.4, 23.5, 37], note: 'A bunk bed leaves about 20 sq ft more floor to play on, with a long desk for two.' }
      ],
      items: [
        ['kcounter', E, 2.6, 2, 7.35, 'E'], ['hob', E, 9.95, 4.45, 2, 'S'], ['fridge', 5.25, 9.75, 2.3, 2.2, 'S'],
        ['island', 5.75, 3.2, 2.4, 4.6, 'E'],
        ['table', 8.2, 4, 6, 3, 'S'], ['chair', 8.6, 2.2, 1.5, 1.6, 'N'], ['chair', 10.45, 2.2, 1.5, 1.6, 'N'], ['chair', 12.3, 2.2, 1.5, 1.6, 'N'], ['chair', 8.6, 7.2, 1.5, 1.6, 'S'], ['chair', 10.45, 7.2, 1.5, 1.6, 'S'], ['chair', 12.3, 7.2, 1.5, 1.6, 'S'],
        ['tv', E, -12.6, 1.3, 6.6, 'E'], ['rug', 3.6, -13.2, 6.4, 7.6, 'E'], ['sofa', 10, -13, 2.9, 7.4, 'W'], ['low', 6, -11, 2, 3.4, 'E'],
        ['seat', 17, -13.75, 10, 1.6, 'N'], ['arm', 25.6, -8, 2.5, 2.5, 'W'], ['arm', 18, -8, 2.5, 2.5, 'E'], ['round', 21.6, -8.2, 3, 3, 'S'],
        ['wardrobe', 14.755, 12, 1.3, 4.6, 'E'], ['wardrobe', 9.76, 19.6, 1.6, 3.6, 'E'], ['desk', 9.8, 23.65, 4.6, 1.9, 'S'], ['chair', 11.3, 21.9, 1.5, 1.6, 'N'],
        ['plant', 27.7, -13.5, 1.4, 1.4, 'S'],
        ['washer', E, 14.2, 2.1, 2.1, 'E'], ['ucounter', 2.95, 14.5, 4, 1.8, 'S'],
        ['shower', E, 16.7, 2.9, 4.25, 'E'], ['wc', 4.1, 18.75, 1.4, 2.2, 'S'], ['basin', 8.04, 19.55, 1.3, 1.38, 'S'],
        ['shower', E, 21.325, 2.9, 4.25, 'E'], ['wc', 4, 21.325, 1.4, 2.2, 'N'], ['basin', 6.2, 21.325, 2, 1.4, 'N'],
        ['bed', E, 29.8, 6.7, 6, 'E'], ['side', E, 35.9, 1.4, 1.3, 'E'], ['wardrobe', 15.37, 29, 2, 8.2, 'W'],
        ['bunk', 26.2, 30.65, 3, 6.5, 'S'], ['desk', 18.4, 35.3, 6, 1.9, 'S'], ['chair', 19.4, 33.5, 1.5, 1.6, 'N'], ['chair', 21.9, 33.5, 1.5, 1.6, 'N'], ['wardrobe', 23.2, 25.95, 6, 1.9, 'N']
      ] },

    { id: 'terrace', name: 'Terrace', short: 'Terrace', z: FF * 3,
      blurb: 'Open sky at the front, shade at the back. An 8 kW solar roof stands on a high steel frame, with a walkway and rinse pipe for cleaning.',
      walls: [
        skin(wall(20.7, LF, 20.7, 25.95, P, [door(12.4, 2.8, 1, -1), win(19.8, 6, 3, 7.5)])),
        wall(29.625, 10.45, 29.625, 26.5, E),
        skin(wall(20.5, LF, 29.25, LF, P, [win(25, 6)])),
        wall(20.5, 26.14, 29.25, 26.14, E)
      ], wallH: 8.5,
      rooms: [
        { n: 'Open terrace', x: .5, y: FY + .5, w: 29, d: 30.3, f: 'roof', open: 1, v: [27.5, -12, 9, 30], lbl: [14, 2], note: 'Open sky, nothing fixed on the floor. Light sand tiles reflect heat without showing dust.', parts: [[.5, -14, 29, 17.1], [.5, 3.1, 4.1, 4.8], [9.4, 3.1, 20.1, 4.8], [.5, 7.9, 29, 2.5], [.5, 10.4, 19.9, 5.9]] },
        { n: 'Shaded space under the panels', x: .5, y: 16.3, w: 29, d: 21.2, f: 'roof', open: 1, v: [8, 23, 23, 36], lbl: [13.6, 30], note: 'Almost 9 ft of headroom at the front, more behind. Only the water tank and a cleaning ladder stand here.', parts: [[13.1, 16.3, 7.3, 4.8], [.5, 21.1, 19.9, 5.4], [.5, 26.5, 29, 11]] }
      ],
      items: [['solar', 6.75, 17, 22.5, 20.34, 'N'], ['tank', 25.4, 27.2, 3.8, 3.8, 'S']] }
  ];

  // steel grille on every outside window above the ground floor: upright bars with one cross rail, so children cannot climb it
  floors.slice(1).forEach(f => f.walls.forEach(w => { if (w.t > .5 || w.skin) w.ops.forEach(o => { if (o.k === 'win' || o.k === 'vent') o.bars = 2; }); }));

  const materials = [
    ['Floors', 'Matt vitrified tile, 600 × 1200 mm, one warm grey throughout', 'Mops clean, no polishing. Use narrow epoxy joints and buy one extra box per floor.', 'Glossy tile, marble'],
    ['Bedroom floors', 'Wood-look vitrified plank', 'Looks like oak but is safe from termites and monsoon damp.', 'Laminate or real wood'],
    ['Bathroom and utility floors', 'Anti-skid tile, R10 or R11, sloped to a linear drain', 'Dry within minutes, no water left standing.', 'Pebble or mosaic'],
    ['Walls', 'Washable matt acrylic in off-white; tile to 7 ft in wet rooms', 'Marks wipe off. Touch up with the same shade code.', 'Wallpaper, texture paint'],
    ['Outside walls', 'Dust-resistant exterior acrylic paint in a sand tone, on smooth plaster', 'The colour of the local dust, so a dirty week does not show. Rain or a hose rinses it.', 'White paint, rough or textured plaster, grooves'],
    ['Windows', 'uPVC with rubber seals, side-hung where possible, with a fine mesh you can lift out', 'Side-hung windows close tighter than sliders and have no floor track to fill with dust.', 'Local wood frames'],
    ['Window grilles', 'Plain upright square steel bars, gaps under 4½ inches, galvanised and powder-coated dark grey, one cross rail only', 'Safe for children and nothing for them to climb. Few ledges, so little dust. The gaps let the breeze through.', 'Ornamental patterns, thin flat strips, bars that are only painted'],
    ['Ground-floor doors', 'Solid steel, multi-point lock, hidden hinges, bolts top and bottom', 'No glass within reach. Grilles are welded and fixed into the wall, not screwed on.', 'Glass doors, sliding doors, collapsible gates that rattle and catch dust'],
    ['Inside doors', 'Flush doors, laminate both sides, in granite or WPC frames', 'Termite-proof frame, flat face with nothing to dust.', 'Carved or panelled doors'],
    ['Kitchen', 'BWP (IS 710) plywood boxes, matt laminate fronts, granite or quartz top', 'Handles steam and heat. Choose branded soft-close hinges and channels.', 'Particle board, high-gloss acrylic'],
    ['Bathroom fittings', 'Wall-hung WC, concealed tank with a service panel, single-lever taps', 'Floor under the WC stays clear. Pick a brand with a service centre nearby.', 'Imported fittings without spares'],
    ['Stair', 'Granite treads with a grooved edge, plain steel bar railing', 'Hard-wearing. Bars need far less wiping than glass.', 'Glass railing'],
    ['Roof', 'Waterproofing membrane, insulation, then light heat-reflecting tile', 'The most important money in the house: heat and leaks both start here.', 'Bare concrete slab']
  ];

  const ideas = [
    ['One wall for all the toilets', 'The six toilets and bathrooms stand in pairs, all on the left wall and above each other on all three floors. One vertical drain serves them all.', 'Every'],
    ['Storage under the stair', 'A tall store with a normal door below the upper flight, and about 28 sq ft of low storage below the landing.', 'Ground'],
    ['Shorter bathroom', 'The first-floor bathroom is 7 ft long instead of 9 ft 8 in, and the hall gains the difference.', 'First'],
    ['Window seats with storage', 'Seating for three or four in 1½ ft of depth, with toys and bedding inside.', 'First, second'],
    ['Table joined to the island', 'One line instead of two pieces, which frees a whole sitting corner.', 'Second'],
    ['Storage wall in the landing', 'The landing is wider than it needs to be, so 1¼ ft becomes a floor-to-ceiling pantry and linen cupboard.', 'Second'],
    ['Lofts over two bathrooms', 'The ceilings of the first-floor bathroom and the family bathroom drop to 7½ ft. The space above holds suitcases and also hides pipes.', 'First, second'],
    ['Sliding doors', 'The utility and main bathroom doors slide instead of swinging into a small room. A 4½ inch brick wall is too thin to hide them, so they run along its face or in a boxed panel.', 'Second'],
    ['Standard-size bedrooms', 'The main bedroom and the ground bedroom are about 135 sq ft each instead of 200. That is a third less floor to cool.', 'Ground, second'],
    ['Bunk bed and full-height wardrobes', 'Sleep and store upwards, keep the floor clear.', 'Second']
  ];
  const later = [
    ['Make the house shorter', 'Every 2 ft less depth saves about 180 sq ft over three floors. The clear middle of the first-floor hall is the easiest part to give up.'],
    ['Folding partition in the family hall', 'Closes off the back end as a guest room for the night. The bathroom is right beside it.'],
    ['Washing machine under the utility counter', 'Clears standing room in the utility.']
  ];

  const solar = [
    ['Walkway between the panels', '2 ft wide, reached by a fixed ladder beside the stair room. Every panel is within reach of a soft brush on a long pole.'],
    ['Rinse pipe', 'Nozzles along the top edge of both panel blocks. Open one tap for a few minutes and dust runs down the slope.'],
    ['Gutter', 'Catches the wash water and the rain at the low edge and takes both down to the recharge pit.'],
    ['Safety line', 'A steel cable along the walkway to clip a harness to. Never step on the panels.'],
    ['When and how', 'Early morning, while the glass is cool. About every two weeks in the dry months, rarely in the monsoon. Use soft water: hard borewell water leaves white marks.']
  ];

  const dust = [
    ['No slats, grooves or ledges', 'The wooden slats are gone. In their place is a flat panel of large porcelain tiles that wipes or hoses clean.'],
    ['Dark washable base', 'Stone-look tile for the lowest 2½ ft, where rain splashes mud. The boundary wall gets the same.'],
    ['Sloped shades and sills', 'Dust slides off with the rain. Each needs a drip groove below, so dirty water falls clear and leaves no streaks on the wall.'],
    ['Solid lower half on the gates', 'Stops the dust that passing vehicles throw up at car and ankle height.'],
    ['Sealed openings', 'The open louvres are gone. Bathrooms have closed frosted windows and exhaust fans with a flap.'],
    ['Dust stops at the door', 'A 3 ft mat outside both entrances and an outdoor tap near the porch for feet, cars and hosing walls.'],
    ['Paved parking with a drain', 'No bare soil or lawn in front, so nothing turns to dust or mud. Hose it towards a covered channel at the gate.']
  ];

  const decisions = [
    ['AC sizes', 'Have a supplier work them out from room size, windows and roof insulation. The second floor sits under the terrace, so roof insulation matters as much as room size.'],
    ['Building up to the front edge', 'Many local rules require open space in front, and I have not confirmed what applies here. The walls stop 1½ ft short of the plot line, so that the window shades do not hang over the road. Check power lines along the road too.'],
    ['Car gate', 'The opening is about 18 ft wide, too wide for one sliding leaf on this plot. A four-leaf folding gate fits. Check the turning space against the real road width.'],
    ['Solar connection', '8 kW will probably need a three-phase connection. Ask the electricity company about the load, net metering and current subsidies before you order.'],
    ['Solar frame', 'A raised roof of over 400 sq ft catches strong wind. The engineer must design the posts and their fixings together with the roof slab.'],
    ['Water pressure', 'The tank stands on the terrace floor, shaded by the panels so it cannot shade them. It is lower than usual, so the top-floor showers need a small pressure pump.'],
    ['The shared drain', 'The vertical pipe stands in a closed duct about 1½ ft square, in the corner of the toilet on every floor. Give the duct a removable panel on each floor for repairs. Ask the plumber for a cleaning hatch at the bottom, a vent above the roof, and a separate connection for the ground-floor WCs, so a blockage lower down cannot push water up into them. Kitchen and laundry water should run in its own pipe beside it.'],
    ['Air during events', 'Open windows alone may not be enough on a still, hot evening with 50 people. Plan two quiet exhaust fans high on the back wall and ceiling fans over the whole hall. All opening windows need mesh and grilles.'],
    ['Events on the first floor', 'Tell the engineer before the design starts that the first floor must carry a crowd. It cannot easily be strengthened later. The stair is 4 ft wide but still the only way down, so ask about a second exit.'],
    ['Locks on the stair doors', 'Each floor has a solid door to the stair. Use a lock with a turn knob on the room side and a key on the stair side, plus a bolt for the night. Leave the bolt open during events, so nobody is held up on the way out. Anyone upstairs can still go down to the family door when the first floor is locked.'],
    ['Doors to the stair', 'The closed stair hall keeps people private and also helps keep smoke out of the stair. Ask for fire-rated doors that close by themselves and never need a key from the inside. The stair gets borrowed daylight only, so plan motion-sensor lights on the inverter, and an opening window at the top.'],
    ['Ground bedroom window', 'It has fixed bars. Choose a grille that opens from inside, so the room has a second way out in a fire.'],
    ['Building up to both side boundaries', 'I have not confirmed that this is allowed on your plot. Ask the local authority before anything else. If a side gap is required, the width changes.'],
    ['Windows in the side walls', 'The first floor has two on the left and three on the right, for events. Windows on a boundary wall are often not allowed, and a neighbour may build right against them, so ask the local authority and do not depend on them. The wide front and back windows already let air pass through without them. If you can keep 3 to 4 ft free along one side, those windows become safe to rely on. Waterproof the side walls well: they may be out of reach later.'],
    ['Grilles and fire', 'Every outside window has a grille, which also stops people getting out. On each upper floor, make the left front window grille a hinged one that opens from inside without a hunt for the key. Do the same in every bedroom, and keep the back steel door easy to open.'],
    ['Kitchen rooflight', 'It is 4 × 4 ft, on a raised kerb so rain cannot run in. Use laminated double glass that reflects heat, a steel grille below it, and a shade for the summer. An opening type lets cooking heat out, but needs a fine mesh against dust.'],
    ['Air for the bathrooms', 'All six bathrooms and the utility now depend on small windows in the left side wall. If those are not allowed, or a neighbour builds against them, exhaust fans can blow into pipes in the duct and out above the terrace. Put a fan pipe for each room in the duct from the start: it costs little now and cannot be added later. Put the fans on the inverter.'],
    ['Plot size and shape', 'I assumed 30 × 60 ft, with the upper floors across the full width and up to the front, and a 6 ft paved strip behind. The real plot changes everything else.'],
    ['Which way the road faces', 'Use the sun controls to test it. A west-facing front needs much deeper shade.'],
    ['Local approval', 'Setbacks, height and parking rules depend on plot size, road width and the local authority. Get the current rule sheet before drawings start.'],
    ['Earthquake zone', 'I could not confirm the zone for Mau. The neighbouring districts I found are listed in zones III and IV. The structural engineer must confirm it against the current IS 1893.'],
    ['Soil test and flood level', 'Do both before fixing the foundation. The floor here sits 18 inches above the ground; raise it if the street floods.'],
    ['Kitchen on the second floor', 'Every gas cylinder and grocery bag climbs two flights. Decide early on a small lift or a goods hoist; this layout does not yet hold space for one.'],
    ['Columns and beams', 'Column positions are indicative. The first floor is almost completely open, so the bedroom walls above it need beams, and probably one or two columns at the back, so have an engineer design them before you fix ceiling heights.'],
    ['Water and power', 'Borewell or municipal supply, tank size, inverter, and conduits for solar and a car charger. Conduits cost little now and a lot later.'],
    ['Rainwater', 'Roof pipes should lead to a recharge pit under the paved strip at the back.']
  ];

  return { W, D, FF, PLOT, YARD, FY, DUCT, SKY, STAIR, floors, materials, decisions, ideas, later, solar, dust };
})();
