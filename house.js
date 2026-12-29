/* THE HOUSE. Everything the 3D model, plans, room list and areas show comes from here.
   Units are feet. x runs left to right seen from the road, y runs from the front to the back.
   Change a number, reload the page, and the model and the plans both follow. */
const HOUSE = (() => {
  const W = 30, D = 38;            // width across the plot, and the back wall
  const FY = -14.5;                // front wall on every floor; the window shades reach the plot line at -16
  const FF = 10.5;                 // floor to floor
  const PLOT = { x0: 0, x1: 30, y0: -16, y1: 44 };   // 30 x 60 ft plot (assumed)
  const GL = -.75;                 // the road side is 9 inches below the ground floor
  const LANE = { x1: 11, y1: 16.125, ramp: -9.75 };  // parking lane along the left wall; its ramp ends at y = ramp
  const COLS = [[11, 1.2], [11, 15.7]];              // free-standing columns between the lane and the hall
  const DUCT = { x: 6.09, y: 19.39, w: 1.56, d: 1.56 };   // closed pipe duct from the ground to the roof: drain, water and fan pipes
  const STAIR = { x0: 20.9, x1: 29.25, y0: -9.675, yL: -3.005, y1: 1, mid: 25.075, risers: 18 };

  // Shared wall lines. Keep new walls on these so beams and pipes stay simple.
  const E = .75, P = .375;         // 9 inch outer walls, 4.5 inch partitions
  const L1 = 12.14, L2 = 16.51, L3 = 21.14, L4 = 25.76, XB = 14.565, XR = 17.565, XD = 12.865, XG = 15, LS = 1.1875, YF = FY + E;
  const XW = 7.84;   // end wall of the ground-floor and terrace toilet blocks
  const ductWalls = () => [wall(5.9, 19.01, 5.9, 20.95, P), wall(5.9, 19.2, 7.65, 19.2, P)];
  const wetVent = (s, h) => [vent(18.2, 2, s, h), vent(23.4, 2, s, h)];   // each toilet or bathroom has a window in the left wall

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
  // The side walls stand on the plot boundary. Their windows sit flush, with no shade over the neighbour's land.
  const sides = (left = [], right = []) => [wall(.375, FY, .375, 38, E, left), wall(29.625, FY, 29.625, 38, E, right)];
  const flush = c => ({ ...win(c, 5, 3, 8), flush: 1 });
  const high = (c, w = 5) => ({ ...vent(c, w, 6.4, 8.6), bars: 2, flush: 1 });   // barred window above head height
  // the stair has its own closed hall on every floor: solid walls, a door that locks, and a frosted strip above eye level
  const stairWalls = () => [wall(20.7, YF, 20.7, 1.375, P, [{ ...door(-11.775, 3.4, 0, 1), lock: 1 }, vent(-4.575, 8, 7.6, 9.4)]), wall(20.5, LS, 29.25, LS, P)];
  const stairHall = note => ({ n: 'Stair hall', x: 20.9, y: YF, w: 8.35, d: 4.075, f: 'tile', v: [28, -12.9, 21.5, -10.4], lbl: [25, -11.9], note });
  const frontWindows = () => wall(E, FY + .375, 29.25, FY + .375, E, [{ ...win(6.2, 8, 2.5, 8), shade: 1 }, { ...win(16, 6, 2.5, 8), shade: 1 }, { ...win(25, 5.4, 2.5, 8), shade: 1 }]);
  const seats = (x, y) => [['round', x, y, 3, 3, 'S'], ['chair', x - 1.8, y + .7, 1.6, 1.5, 'E'], ['chair', x + 3.2, y + .7, 1.6, 1.5, 'W']];

  const floors = [
    { id: 'ground', name: 'Ground floor', short: 'Ground', z: 0,
      blurb: 'The event floor. Two cars stand one behind the other along the left wall, and one long hall runs beside them from the road to the back. Move the cars out and it is all one space.',
      walls: [
        ...sides([high(-7), high(5), ...wetVent(7.6, 9.2).map(o => ({ ...o, bars: 2 }))], [high(6), high(14), high(22)]),
        wall(E, FY + .375, 29.25, FY + .375, E, [{ k: 'steel', c: 5.75, w: 9.4, s: 0, h: 9, drop: .5 }, { ...door(13.7, 4, 0, 1), steel: 1 }, barred(18.1, 3.8), { ...door(27.1, 3.6, 1, 1), steel: 1 }, { ...vent(23, 3, 7.6, 9.2), bars: 2 }]),
        wall(E, 37.625, 29.25, 37.625, E, [barred(6.2, 6), { ...door(15.4, 3.4, 0, -1), steel: 1 }, barred(23.5, 8)]),
        ...stairWalls(),
        // two toilets, below the bathrooms upstairs; the short walls box in the drain pipe
        wall(E, L2, 8.0275, L2, P), wall(E, L3, 7.65, L3, P), wall(E, L4, 8.0275, L4, P), ...ductWalls(),
        wall(XW, 16.325, XW, 25.95, P, [door(17.95, 2.3, 0, -1), door(23.75, 2.4, 1, -1)]),
        // under the stair: storage only
        low(wall(24.9, STAIR.y0 + .2, 29.25, STAIR.y0 + .2, P, [door(27.3, 2.4, 1, 1)]), 9.3),
        ...[1, 2, 3, 4, 5, 6, 7, 8].map(n => { const t = (STAIR.yL - STAIR.y0) / 8; return low(wall(S6, STAIR.yL - n * t, S6, STAIR.yL - (n - 1) * t, P), FF / 2 + n * FF / 18 - 1.1); }),
        low(wall(20.9, STAIR.yL - .07, 29.25, STAIR.yL - .07, P), 4.75)
      ],
      rooms: [
        { n: 'Parking lane', x: E, y: YF, w: LANE.x1 - E, d: LANE.y1 - YF, f: 'paver', open: 1, v: [2.2, 15.2, 10, -8], lbl: [5.8, -.2], note: 'Two cars, one behind the other, plus a motorbike. Use the switch at the top to take cars out. The floor is level with the hall, so without the cars it simply becomes more hall. Only the first few feet behind the gate slope down to the road. The inner car can leave only after the outer one.' },
        { n: 'Event hall', x: E, y: YF, w: 28.5, d: 51, f: 'tile', v: [16, -11, 16, 30], lbl: [18.4, 8], note: 'One open space, about 51 ft from front to back. Without cars it grows by the parking lane, to about 1,250 sq ft. Roll-down blinds hide the cars when they stay in. Guests have their own steel door from the road. Serving counter with sink at the back.',
          parts: [[LANE.x1, YF, 20.51 - LANE.x1, 15.125], [LANE.x1, 1.375, 29.25 - LANE.x1, 14.95], [8.03, 16.325, 21.22, 9.625], [E, 25.95, 28.5, 11.3]] },
        { ...stairHall('The family door opens here, straight from the road. You reach every floor without walking through the hall, and event guests never see your stair. The door to the hall locks.'), n: 'Family entrance' },
        { n: 'Toilet 1', x: E, y: 16.7, w: 6.9, d: 4.25, f: 'grip', wet: 1, v: [5, 17.6, 1.6, 20], note: 'For event guests, straight from the hall. High barred window in the left wall. The closed duct in the corner holds the one drain for all floors.' },
        { n: 'Toilet 2', x: E, y: 21.325, w: 6.9, d: 4.25, f: 'grip', wet: 1, v: [6.6, 24.8, 2, 22.6], note: 'So men and women can have one each. Two washbasins stand outside, around the corner.' },
        { n: 'Tall storage', x: 25.27, y: -9.285, w: 3.98, d: 6.02, f: 'tile', v: [27, -8.47, 27.4, -3.3], lbl: [27.3, -5.8], note: 'Under the upper flight, with a normal door from the family entrance. Shoes, inverter, cleaning things.' },
        { n: 'Low storage', x: 21.25, y: -2.9, w: 8, d: 3.9, f: 'tile', v: [25.8, 5, 25.8, 0], lbl: [25.2, -1], note: 'Under the landing, about 4½ ft high, opened from the hall. Folding chairs and tables.' }
      ],
      items: [
        ['car', 4.3, 2, 6, 13.6, 'S'], ['car', 4.3, -12.5, 6, 13.6, 'S'], ['bike', 1.1, -8.5, 2.2, 5.6, 'S'],
        ['kcounter', 1, 35.25, 8.4, 2, 'S'], ['fridge', 9.7, 35.05, 2.2, 2.2, 'S'],
        ['wc', 3.9, 18.75, 1.4, 2.2, 'S'], ['basin', 1.4, 19.6, 1.6, 1.35, 'S'], ['wc', 3.7, 21.325, 1.4, 2.2, 'N'], ['basin', 5.6, 21.325, 1.6, 1.3, 'N'], ['basin', 2.2, 25.95, 1.55, 1.45, 'N'], ['basin', 4.6, 25.95, 1.55, 1.45, 'N'],
        ...seats(22, 7), ...seats(22, 14.5), ...seats(22, 22), ...seats(22, 30),
        ['plant', 27.7, 35.7, 1.4, 1.4, 'S'], ['plant', 27.7, 2, 1.4, 1.4, 'S']
      ] },

    { id: 'first', name: 'First floor', short: 'First', z: FF,
      blurb: 'The guest floor: two guest rooms at the quiet back, two bathrooms, and a large free space at the front.',
      walls: [
        ...sides([flush(-3), flush(7), ...wetVent(5.5, 7.5)], [flush(7), flush(19)]),
        frontWindows(),
        wall(E, 37.625, 29.25, 37.625, E, [win(6.7, 6.5), win(22.8, 6.5)]),
        wall(E, L2, 9.7275, L2, P), wall(E, L3, 9.35, L3, P), ...ductWalls(), wall(XW, 19.01, XW, 20.95, P),
        wall(9.54, 16.7, 9.54, 25.575, P, [door(18, 2.4, 0, -1), door(24.1, 2.4, 1, -1)]),
        wall(E, L4, 29.25, L4, P, [door(13.2, 2.7, 1, 1), door(16.8, 2.7, 0, 1)]), wall(XG, 25.95, XG, 37.25, P),
        ...stairWalls()
      ],
      rooms: [
        { n: 'Free space', x: E, y: YF, w: 28.5, d: 39, f: 'tile', v: [15.5, -1, 5, -11], lbl: [15.5, 6], note: 'A sitting corner with TV at the front, the rest left free: children, yoga, extra mattresses, or a quiet place during an event. Small tea counter on the bathroom pipes, so guests need not come up to your kitchen.',
          parts: [[E, YF, 19.76, 15.125], [E, 1.375, 28.5, 14.95], [9.73, 16.325, 19.52, 9.25]] },
        stairHall('The door locks from inside, so guests can close their floor at night.'),
        { n: 'Guest bathroom 1', x: E, y: 16.7, w: 8.6, d: 4.25, f: 'grip', wet: 1, v: [7.6, 17.7, 2, 18.6], note: 'Shower, WC and basin, with its own window. Opens from the free space, not from a bedroom, so anybody can use it.' },
        { n: 'Guest bathroom 2', x: E, y: 21.325, w: 8.6, d: 4.25, f: 'grip', wet: 1, v: [7.4, 24.2, 2, 22.6], note: 'The same again, a few steps from both guest rooms.' },
        { n: 'Guest room 1', x: E, y: 25.95, w: 14.0625, d: 11.3, f: 'wood', v: [11.4, 28.2, 2.5, 35], note: 'The wardrobes take 2 ft along the shared wall, so the part to cool is about 12 × 11 ft, a standard room. They also keep noise out.' },
        { n: 'Guest room 2', x: 15.1875, y: 25.95, w: 14.0625, d: 11.3, f: 'wood', v: [18.6, 28.2, 27.5, 35], note: 'The mirror image of guest room 1.' }
      ],
      items: [
        ['tv', E, -12.6, 1.3, 6.6, 'E'], ['rug', 3.6, -13.2, 6.4, 7.6, 'E'], ['sofa', 10, -13, 2.9, 7.4, 'W'], ['low', 6, -11, 2, 3.4, 'E'],
        ['kcounter', E, 14.3, 4.9, 2, 'S'], ['fridge', 5.75, 14.1, 2.2, 2.2, 'S'], ...seats(23, 5.5), ['plant', 18.4, -.4, 1.4, 1.4, 'S'], ['plant', 27.7, 23.9, 1.4, 1.4, 'S'],
        ['shower', E, 16.7, 2.9, 4.25, 'E'], ['wc', 4.1, 18.75, 1.4, 2.2, 'S'], ['basin', 8.04, 19.55, 1.3, 1.38, 'S'],
        ['shower', E, 21.325, 2.9, 4.25, 'E'], ['wc', 4, 21.325, 1.4, 2.2, 'N'], ['basin', 5.9, 21.325, 1.9, 1.3, 'N'],
        ['bed', E, 29.8, 6.7, 6, 'E'], ['side', E, 35.9, 1.4, 1.3, 'E'], ['wardrobe', 12.8, 29.2, 2, 8, 'W'], ['arm', 1.2, 26.5, 2.5, 2.5, 'N'],
        ['bed', 22.55, 29.8, 6.7, 6, 'W'], ['side', 27.85, 35.9, 1.4, 1.3, 'W'], ['wardrobe', 15.2, 29.2, 2, 8, 'E'], ['arm', 26.3, 26.5, 2.5, 2.5, 'N']
      ] },

    { id: 'second', name: 'Second floor', short: 'Second', z: FF * 2,
      blurb: 'Your home: living room at the front, open kitchen and dining behind it, a family and study space, and both bedrooms at the quiet back.',
      walls: [
        ...sides([flush(-2.6), { ...win(6, 5, 3.6, 7.5), flush: 1 }, { ...vent(14.3, 2.6, 4.5, 7.5), flush: 1 }, ...wetVent(5.5, 7.5)], [flush(7), flush(19)]),
        frontWindows(),
        wall(E, 37.625, 29.25, 37.625, E, [win(6.7, 6.5), vent(14.2, 1.6), win(22.5, 6)]),
        wall(E, L1, 14.375, L1, P, [pocket(8.9)]),
        wall(E, L2, 14.7525, L2, P), wall(E, L3, 9.35, L3, P), ...ductWalls(), wall(XW, 19.01, XW, 20.95, P),
        wall(9.54, 16.7, 9.54, 25.575, P, [door(18, 2.4, 0, -1)]), wall(XB, 11.95, XB, 16.325, P),
        wall(E, L4, 29.25, L4, P, [pocket(6.6), door(16.025, 2.5, 1, 1), door(19, 2.5, 0, 1)]), wall(XD, 25.95, XD, 37.25, P, [door(27.7, 2.6, 1, -1)]), wall(XR, 25.95, XR, 37.25, P),
        ...stairWalls()
      ],
      rooms: [
        { n: 'Living room', x: E, y: YF, w: 19.76, d: 14.125, f: 'tile', v: [18.6, -1.2, 4, -10], lbl: [15.6, -2.4], note: 'At the front, open to the kitchen and dining behind. Window seat with storage.' },
        { n: 'Open kitchen', x: E, y: .375, w: 13.4, d: 11.575, f: 'tile', v: [15, 2.4, 2, 10], lbl: [5.6, 2.4], note: 'L-shaped counter, and an island that runs straight into the dining table. A window over the counter in the left wall. The hob vents through the utility and out of the left wall.' },
        { n: 'Dining', x: 14.15, y: .375, w: 15.1, d: 11.575, f: 'tile', v: [27.5, 10.4, 6, 4], lbl: [22, 6], parts: [[14.15, .375, 6.36, 1], [14.15, 1.375, 15.1, 10.575]], note: 'Seats six, with clear floor beside it for a longer table. A window in the right wall.' },
        stairHall('Its door is the front door of your home. Give it a proper lock, so guests from the other floors cannot wander in.'),
        { n: 'Utility', x: E, y: 12.325, w: 13.625, d: 4, f: 'grip', v: [13.4, 15.2, 2, 13.8], note: 'Washing machine, sink, mops, gas cylinder. Long enough to dry clothes indoors, away from the dust. Own window in the left wall, plus an exhaust fan.' },
        { n: 'Family and study space', x: 9.73, y: 11.95, w: 19.52, d: 13.6, f: 'tile', v: [17, 13.4, 27, 22], lbl: [22.4, 17], parts: [[14.75, 11.95, 14.5, 4.75], [9.73, 16.7, 19.52, 8.87]], note: 'Where the stair used to be. A second, private sitting place with a desk, room to play, a window seat and the linen cupboards. It could become a third bedroom of about 11½ × 11½ ft, but only if the side window is allowed.' },
        { n: 'Family bathroom', x: E, y: 16.7, w: 8.6, d: 4.25, f: 'grip', wet: 1, v: [7.6, 17.7, 2, 18.6], note: 'For the kids’ room and daytime use. Own window in the left wall, storage loft above.' },
        { n: 'Main bathroom', x: E, y: 21.325, w: 8.6, d: 4.25, f: 'grip', wet: 1, v: [8.6, 24.7, 2, 22.6], note: 'Private to the main bedroom. Sliding door, own window in the left wall.' },
        { n: 'Main bedroom', x: E, y: 25.95, w: 11.925, d: 11.3, f: 'wood', v: [10.2, 28.2, 2.5, 35], note: 'Only the bed, so there is less room to cool. King-size bed with drawers below.' },
        { n: 'Dressing room', x: 13.055, y: 25.95, w: 4.32, d: 11.3, f: 'wood', v: [14.2, 27, 14.2, 37], note: 'Wardrobes up to the ceiling, kept out of the cooled bedroom. The two doors also keep out noise and heat.' },
        { n: 'Kids’ bedroom', x: 17.755, y: 25.95, w: 11.495, d: 11.3, f: 'wood', v: [20.4, 28.4, 23.5, 37], note: 'A bunk bed leaves about 20 sq ft more floor to play on, with a long desk for two.' }
      ],
      items: [
        ['kcounter', E, 2.6, 2, 7.35, 'E'], ['hob', E, 9.95, 4.45, 2, 'S'], ['fridge', 5.25, 9.75, 2.3, 2.2, 'S'],
        ['island', 5.75, 3.2, 2.4, 4.6, 'E'],
        ['table', 8.2, 4, 6, 3, 'S'], ['chair', 8.6, 2.2, 1.5, 1.6, 'N'], ['chair', 10.45, 2.2, 1.5, 1.6, 'N'], ['chair', 12.3, 2.2, 1.5, 1.6, 'N'], ['chair', 8.6, 7.2, 1.5, 1.6, 'S'], ['chair', 10.45, 7.2, 1.5, 1.6, 'S'], ['chair', 12.3, 7.2, 1.5, 1.6, 'S'],
        ['tv', E, -12.6, 1.3, 6.6, 'E'], ['rug', 3.6, -13.2, 6.4, 7.6, 'E'], ['sofa', 10, -13, 2.9, 7.4, 'W'], ['low', 6, -11, 2, 3.4, 'E'],
        ['seat', 13.4, YF, 5.6, 1.6, 'N'], ['arm', 14, -8.4, 2.5, 2.5, 'E'], ['round', 16.7, -8.6, 2.2, 2.2, 'S'],
        ['wardrobe', 14.755, 12, 1.3, 4.6, 'E'], ['wardrobe', 9.76, 19.6, 1.6, 3.6, 'E'], ['desk', 9.8, 23.65, 4.6, 1.9, 'S'], ['chair', 11.3, 21.9, 1.5, 1.6, 'N'],
        ['seat', 27.65, 15, 1.6, 8, 'W'], ['rug', 20.4, 15.4, 6.2, 7.2, 'E'], ['arm', 20, 20, 2.5, 2.5, 'E'], ['low', 23.6, 17.6, 2, 3.2, 'E'],
        ['plant', 27.7, 2, 1.4, 1.4, 'S'],
        ['washer', E, 14.2, 2.1, 2.1, 'E'], ['ucounter', 2.95, 14.5, 4, 1.8, 'S'],
        ['shower', E, 16.7, 2.9, 4.25, 'E'], ['wc', 4.1, 18.75, 1.4, 2.2, 'S'], ['basin', 8.04, 19.55, 1.3, 1.38, 'S'],
        ['shower', E, 21.325, 2.9, 4.25, 'E'], ['wc', 4, 21.325, 1.4, 2.2, 'N'], ['basin', 6.2, 21.325, 2, 1.4, 'N'],
        ['bed', E, 29.8, 6.7, 6, 'E'], ['side', E, 35.9, 1.4, 1.3, 'E'], ['wardrobe', 15.37, 29, 2, 8.2, 'W'],
        ['bunk', 26.2, 30.65, 3, 6.5, 'S'], ['desk', 18.4, 35.3, 6, 1.9, 'S'], ['chair', 19.4, 33.5, 1.5, 1.6, 'N'], ['chair', 21.9, 33.5, 1.5, 1.6, 'N'], ['wardrobe', 23.2, 25.95, 6, 1.9, 'N']
      ] },

    { id: 'terrace', name: 'Terrace', short: 'Terrace', z: FF * 3,
      blurb: 'Fully shaded: one roof of solar panels and insulated sheets over the whole terrace, open at the sides, with two toilets, washbasins and a counter.',
      walls: [
        skin(wall(20.7, YF, 20.7, LS, P, [{ ...door(-11.775, 3.4, 0, 1), lock: 1 }, win(-4.575, 6, 3, 7.5)])),
        wall(29.625, FY, 29.625, 1.94, E),
        wall(20.5, FY + .375, 29.25, FY + .375, E, [{ ...win(25, 5.4, 2.5, 7.5), shade: 1 }]),
        { ...wall(20.5, 1.565, 29.25, 1.565, E), flip: 1 },
        // two toilets above the bathrooms below, on the same pipes
        wall(.375, 16.325, .375, 25.95, E, wetVent(5.5, 7.5)), wall(E, L2, 8.0275, L2, P), wall(E, L3, 7.65, L3, P), wall(E, L4, 8.0275, L4, P), ...ductWalls(),
        wall(XW, 16.325, XW, 25.95, P, [door(17.95, 2.3, 0, -1), door(23.75, 2.4, 1, -1)])
      ], wallH: 8.5,
      rooms: [
        { n: 'Covered terrace', x: .5, y: FY + .5, w: 29, d: 51.5, f: 'roof', open: 1, v: [26, 12, 6, -10], lbl: [14, 8.6], note: 'In full shade, with a 3½ ft wall and roll-down blinds all round. About 10 ft of headroom. For evenings, drying, plants, or a second event space of about 40 to 50 people.',
          parts: [[.5, -14, 20, 15.94], [.5, 1.94, 29, 14.385], [8.03, 16.325, 21.47, 9.625], [.5, 25.95, 29, 11.55]] },
        { ...stairHall('You and your guests come straight up without passing through any floor. The door locks at night.'), n: 'Stair room' },
        { n: 'Toilet 1', x: E, y: 16.7, w: 6.9, d: 4.25, f: 'grip', wet: 1, v: [5, 17.6, 1.6, 20], note: 'Directly above the family bathroom, on the same drain.' },
        { n: 'Toilet 2', x: E, y: 21.325, w: 6.9, d: 4.25, f: 'grip', wet: 1, v: [6.6, 24.8, 2, 22.6], note: 'With events on the ground floor, you could leave this one out and keep only the pipes. Two washbasins stand outside, around the corner.' }
      ],
      items: [['solar', 0, -15.1, 30, 16.68, 'N'], ['tank', 25.4, 33.4, 3.8, 3.8, 'S'], ['wardrobe', 20.8, 1.96, 6, 1.9, 'N'], ['kcounter', 2, 35.4, 9, 2, 'S'],
        ['wc', 3.9, 18.75, 1.4, 2.2, 'S'], ['basin', 1.4, 19.6, 1.6, 1.35, 'S'], ['wc', 3.7, 21.325, 1.4, 2.2, 'N'], ['basin', 5.6, 21.325, 1.6, 1.3, 'N'], ['basin', 2.2, 25.95, 1.55, 1.45, 'N'], ['basin', 4.6, 25.95, 1.55, 1.45, 'N'],
        ...seats(5, -12), ...seats(14, -12), ...seats(5, 5), ...seats(23, 14),
        ['plant', .7, -4, 1.4, 1.4, 'S'], ['plant', .7, 28.4, 1.4, 1.4, 'S']] }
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
    ['Terrace roof', 'Insulated metal sheets with a foam core, light colour, bolted to a galvanised steel frame', 'Cooler and quieter in the rain than plain tin. Any sheet can later be swapped for a solar panel.', 'Loose or temporary sheets, plain tin, plastic sheets'],
    ['Terrace floor', 'Waterproofing membrane, insulation, then light heat-reflecting tile', 'Blinds do not stop every shower, so the floor must still be waterproof, with a slope and drains.', 'Bare concrete slab']
  ];

  const ideas = [
    ["One wall for all the toilets","The toilets and bathrooms stand in pairs, all on the left wall and above each other on all four levels. One vertical drain serves them all.","Every"],
    ["Cars in a line, not side by side","Two cars one behind the other need one 10 ft lane along the wall. Side by side they took the whole front half of the ground floor.","Ground"],
    ["Stair in the front corner","The family door opens straight to it from the road, and nothing stands in the middle of any floor.","Every"],
    ["Storage under the stair","A tall store with a normal door below the upper flight, and about 30 sq ft of low storage below the landing for chairs and tables.","Ground"],
    ["One roof, two jobs","The solar roof also shades the terrace and keeps the sun off the family floor below.","Terrace"],
    ["Window seats with storage","Seating for three or four in 1½ ft of depth, with toys and bedding inside.","Second"],
    ["Table joined to the island","One line instead of two pieces, which frees a whole sitting corner.","Second"],
    ["Storage wall beside the utility","1¼ ft of depth becomes a floor-to-ceiling pantry and linen cupboard.","Second"],
    ["Loft over the family bathroom","Its ceiling drops to 7½ ft. The space above holds suitcases and also hides pipes.","Second"],
    ["Sliding doors","The utility and main bathroom doors slide instead of swinging into a small room. A 4½ inch brick wall is too thin to hide them, so they run along its face or in a boxed panel.","Second"],
    ["Standard-size bedrooms","The main bedroom is about 135 sq ft. The guest rooms are about 135 sq ft plus a wall of wardrobes. Small rooms need only small ACs.","First, second"],
    ["Bunk bed and full-height wardrobes","Sleep and store upwards, keep the floor clear.","Second"]
  ];
  const later = [
    ["Make the house shorter","Every 2 ft less depth saves about 180 sq ft over three floors."],
    ["Leave the first floor unfinished at first","Build the shell and the pipes, and finish the guest rooms later. This spreads the cost without changing the design."],
    ["Playschool on the ground floor","The hall is at ground level with its own entrance and two toilets. A school would still need low basins, small WCs, a proper ramp and both cars kept out during school hours. Lay the pipes for the basins now."],
    ['More solar', 'The sheet roof behind the panels can take more panels when you need them. It slopes gently the other way, so they would give a little less power.'],
    ['Washing machine under the utility counter', 'Clears standing room in the utility.']
  ];

  const solar = [
    ["Walkway between the panels","2 ft wide, reached by a fixed ladder at the left side of the terrace. Lock the ladder when guests are there. Every panel is within reach of a soft brush on a long pole."],
    ['Rinse pipe', 'Nozzles along the top edge of both panel blocks. Open one tap for a few minutes and dust runs down the slope.'],
    ['Gutter', 'Catches the wash water and the rain at the low edge and takes both down to the recharge pit.'],
    ['Safety line', 'A steel cable along the walkway to clip a harness to. Never step on the panels.'],
    ['When and how', 'Not during an event: water will drip from the edges. Early morning, while the glass is cool. About every two weeks in the dry months, rarely in the monsoon. Use soft water: hard borewell water leaves white marks.']
  ];

  const dust = [
    ['No slats, grooves or ledges', 'The wooden slats are gone. In their place is a flat panel of large porcelain tiles that wipes or hoses clean.'],
    ["Dark washable base","Stone-look tile for the lowest 2½ ft, where rain splashes mud."],
    ['Sloped shades and sills', 'Dust slides off with the rain. Each needs a drip groove below, so dirty water falls clear and leaves no streaks on the wall.'],
    ["Solid car gate","The gate is closed steel from top to bottom, so road dust stays outside and the cars stay clean too."],
    ['Sealed openings', 'The open louvres are gone. Bathrooms have closed frosted windows and exhaust fans with a flap.'],
    ["Dust stops at the door","A 3 ft mat inside both front doors and a tap in the parking lane for feet, cars and hosing walls."],
    ["Drain along the parking lane","A flush covered channel runs between the lane and the hall, and another across the gate. Water and mud from the tyres stop there. Hose the lane before an event."]
  ];

  const decisions = [
    ["AC sizes","Have a supplier work them out from room size, windows and roof insulation. The terrace roof shades the family floor all day. Insulate the terrace floor as well, so the bedrooms stay cool."],
    ["Cars inside the building","Never run an engine with the gate closed. The high windows on the left help, but ask the engineer about an exhaust fan, a fire extinguisher at the gate, and where an electric car may charge. For a big event take both cars out: it is safer and the gate becomes a wide second exit."],
    ["The inner car is locked in","With cars in a line, the outer one must move first. Put the car you use least inside."],
    ["One floor more than before","Three full floors plus the covered terrace make the house about 43 ft high at the roof. Height limits often change around this size, so ask the local authority early."],
    ["Building up to the front edge","Many local rules require open space in front, and I have not confirmed what applies here. The ground floor now also comes forward to 1½ ft from the plot line. If a front gap is required, the hall and the parking lane get shorter by that much. Check power lines along the road too."],
    ["Car gate and turning in","The gate is about 9½ ft wide in four folding leaves. Turning straight into a lane needs a wide enough road: test it with your own car before you fix the wall. Leaves should fold inwards or sideways, not over the road."],
    ['Solar connection', '8.8 kW will probably need a three-phase connection. Ask the electricity company about the load, net metering and current subsidies before you order.'],
    ["The big terrace roof","It covers about 1,600 sq ft and is open below, so strong wind lifts it as well as pushing it. The engineer must design the posts, bolts and slab together. Do not let a sheet supplier decide this alone. The panels face the road: if that is not roughly south, turn the layout."],
    ['Will the covered terrace count as a floor?', 'A full roof may count towards the area and height you are allowed to build. Ask the local authority before the frame is ordered.'],
    ['Keeping the terrace dry', 'Solar panels alone are not a rainproof roof: water runs through the gaps. Ask for rubber seals and drain channels between the panels, a sheet below the walkway, a lid on the ladder hatch, and an overlap where panels and sheets meet.'],
    ["Weather on the terrace","Hot wind, dust, blowing rain and winter fog still come in from the sides. Choose strong outdoor blinds in side rails, with a mesh type against mosquitoes."],
    ["Neighbours and noise","The ground hall keeps music in better than an open terrace. Keep the terrace for quiet evenings and check the local night-time limits."],
    ["Water pressure","The tank stands on the terrace floor, under the roof. That gives low pressure to the second-floor showers and none to the terrace toilets, so plan a small pressure pump."],
    ['The shared drain', 'The vertical pipe stands in a closed duct about 1½ ft square, in the corner of the toilet on every floor. Give the duct a removable panel on each floor for repairs. Ask the plumber for a cleaning hatch at the bottom, a vent above the roof, and a separate connection for the ground-floor WCs, so a blockage lower down cannot push water up into them. Kitchen and laundry water should run in its own pipe beside it.'],
    ["Air during events","High barred windows on both sides, the front and back windows and ceiling fans move the air. The side windows need permission, so plan two strong exhaust fans at the back as well. An AC for the whole hall would be large and costly to run."],
    ["Crowds and exits","Tell the engineer that the ground hall, the first floor and the terrace must each carry a crowd. The hall has two doors to the road and the car gate. The back door leads only to the closed strip, so do not count it as an exit. The front doors open inwards because the road is so close: hook them open during events. The stair is 4 ft wide and the only way down from the terrace."],
    ["Locks on the stair doors","Each floor has a solid door to the stair. Use a lock with a turn knob on the room side and a key on the stair side, plus a bolt for the night. Anyone upstairs can still go down to the family door when the other floors are locked."],
    ["Doors to the stair","The closed stair hall keeps people private and also helps keep smoke out of the stair, which matters more now that cars stand below. Ask for fire-rated doors that close by themselves and never need a key from the inside. Add motion-sensor lights on the inverter."],
    ["No bedroom on the ground floor","Older parents or guests must climb at least one floor. If that may become a problem, plan the lift now."],
    ['Building up to both side boundaries', 'I have not confirmed that this is allowed on your plot. Ask the local authority before anything else. If a side gap is required, the width changes.'],
    ["Windows in the side walls","Every floor has windows in the left and right walls. Windows on a boundary wall are often not allowed, and a neighbour may build right against them, so ask the local authority and do not depend on them. Without them, the kitchen and the middle of each floor become darker. If you can keep 3 to 4 ft free along one side, those windows become safe to rely on. Waterproof the side walls well: they may be out of reach later."],
    ["Grilles and fire","Every outside window has a grille, which also stops people getting out. In every bedroom and at one front window on each floor, use a hinged grille that opens from inside without a hunt for the key."],
    ['Air for the bathrooms', 'The bathrooms, toilets and utility depend on small windows in the left side wall. If those are not allowed, or a neighbour builds against them, exhaust fans can blow into pipes in the duct and out above the terrace roof. Put a fan pipe for each room in the duct from the start: it costs little now and cannot be added later. Put the fans on the inverter.'],
    ["Plot size and shape","I assumed 30 × 60 ft, with every floor across the full width and up to the front, and a 6 ft paved strip behind. The real plot changes everything else."],
    ['Which way the road faces', 'Use the sun controls to test it. A west-facing front needs much deeper shade.'],
    ['Local approval', 'Setbacks, height and parking rules depend on plot size, road width and the local authority. Get the current rule sheet before drawings start.'],
    ['Earthquake zone', 'I could not confirm the zone for Mau. The neighbouring districts I found are listed in zones III and IV. The structural engineer must confirm it against the current IS 1893.'],
    ["Soil test and flood level","Do both before fixing the foundation. The floor sits only 9 inches above the road, so that cars can roll in. If the street floods higher than that, raise it: every 3 inches more needs about 2 ft more ramp."],
    ["Lift","Your home is now two flights up. This layout does not hold space for a lift yet. The best place is beside the stair, behind the landing, about 5 × 5 ft on each floor. Decide early."],
    ["Columns and beams","Column positions are indicative. Two columns stand between the parking lane and the hall, and the beams over the hall span about 18 ft, which makes them deep. The walls upstairs need beams below them. The terrace roof posts must stand on real columns, not on the slab."],
    ['Water and power', 'Borewell or municipal supply, tank size, inverter, and conduits for solar and a car charger. Conduits cost little now and a lot later.'],
    ['Rainwater', 'Roof pipes should lead to a recharge pit under the paved strip at the back.']
  ];

  return { W, D, FF, PLOT, GL, LANE, COLS, FY, DUCT, STAIR, floors, materials, decisions, ideas, later, solar, dust };
})();
