/*
 * Draws each recipe as a dish seen from above, using inline SVG only.
 *
 * A recipe's `art` object has:
 *   vessel  "plate", "bowl", "skillet", "tray" or "board"
 *   food    optional: "stack", "noodles", "dip", "toast", "taco", "cookie" or
 *           "apple". Without it, the vessel is filled with the base color.
 *   base    main color of the food
 *   pieces  toppings: { shape, color, count, size, spread }
 *           spread (0 to 1) keeps toppings close to the middle
 *
 * Toppings are placed with a seeded random generator, so a recipe looks the
 * same every time it is drawn.
 */
const PlateArt = (() => {
  const RIM = "#1d3f8f";
  const SHADOW = "#14213d";
  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

  // Foods served as separate portions: where each one sits, and how much of
  // it can be covered with toppings.
  const PORTIONS = {
    toast: { radius: 24, at: [[62, 104], [138, 96]] },
    taco: { radius: 15, at: [[100, 66], [100, 100], [100, 134]] },
    cookie: { radius: 12, at: [[100, 100], [100, 64], [131, 82], [131, 118], [100, 136], [69, 118], [69, 82]] },
    apple: { radius: 8, at: [[78, 78], [122, 78], [78, 122], [122, 122]] }
  };

  /** Small deterministic generator (mulberry32) seeded from a string. */
  function createRandom(text) {
    let state = 2166136261;
    for (const character of text) {
      state = Math.imul(state ^ character.codePointAt(0), 16777619);
    }
    return () => {
      state = (state + 0x6d2b79f5) | 0;
      let value = Math.imul(state ^ (state >>> 15), 1 | state);
      value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  const round = (number) => Math.round(number * 10) / 10;

  const circle = (x, y, r, attributes) =>
    `<circle cx="${round(x)}" cy="${round(y)}" r="${round(r)}" ${attributes}/>`;

  const SHAPES = {
    dot: (color, s) => circle(0, 0, s, `fill="${color}"`),
    ring: (color, s) => circle(0, 0, s, `fill="none" stroke="${color}" stroke-width="${round(Math.max(1.6, s * 0.2))}"`),
    slice: (color, s) =>
      circle(0, 0, s, `fill="${color}"`) +
      circle(0, 0, s * 0.76, 'fill="#fff" fill-opacity=".42"') +
      circle(0, 0, s * 0.22, `fill="${color}"`),
    strip: (color, s) =>
      `<rect x="${round(-s)}" y="${round(-s * 0.24)}" width="${round(s * 2)}" height="${round(s * 0.48)}" rx="${round(s * 0.24)}" fill="${color}"/>`,
    chunk: (color, s) =>
      `<rect x="${round(-s)}" y="${round(-s * 0.8)}" width="${round(s * 2)}" height="${round(s * 1.6)}" rx="${round(s * 0.5)}" fill="${color}"/>` +
      `<rect x="${round(-s * 0.6)}" y="${round(-s * 0.5)}" width="${round(s * 0.9)}" height="${round(s * 0.3)}" rx="${round(s * 0.15)}" fill="#fff" fill-opacity=".3"/>`,
    leaf: (color, s) =>
      `<path d="M${-s} 0Q0 ${round(-s * 0.9)} ${s} 0Q0 ${round(s * 0.9)} ${-s} 0Z" fill="${color}"/>` +
      `<path d="M${round(-s * 0.7)} 0H${round(s * 0.7)}" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>`,
    egg: (color, s) =>
      `<ellipse rx="${s}" ry="${round(s * 0.84)}" fill="${color}"/>` +
      circle(s * 0.08, 0, s * 0.42, 'fill="#f7b52c"'),
    mushroom: (color, s) =>
      `<path d="M${-s} 0A${s} ${round(s * 0.85)} 0 0 1 ${s} 0Q${s} ${round(s * 0.3)} ${round(s * 0.3)} ${round(s * 0.25)}V${round(s * 0.8)}H${round(-s * 0.3)}V${round(s * 0.25)}Q${-s} ${round(s * 0.3)} ${-s} 0Z" fill="${color}"/>` +
      `<path d="M${round(-s * 0.6)} ${round(-s * 0.15)}A${round(s * 0.62)} ${round(s * 0.5)} 0 0 1 ${round(s * 0.6)} ${round(-s * 0.15)}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.6"/>`
  };

  /** Spreads one set of toppings evenly around (centerX, centerY). */
  function scatter(piece, centerX, centerY, radius, random, stretch = [1, 1]) {
    const draw = SHAPES[piece.shape];
    const reach = Math.max(0, radius * (piece.spread ?? 1) - piece.size * 0.7);
    const turn = random() * Math.PI * 2;
    let markup = "";
    for (let i = 0; i < piece.count; i += 1) {
      // A sunflower spiral fills a circle without clumps or gaps.
      const distance = reach * Math.sqrt((i + 0.5) / piece.count);
      const angle = turn + i * GOLDEN_ANGLE + (random() - 0.5) * 0.5;
      const x = centerX + Math.cos(angle) * distance * stretch[0];
      const y = centerY + Math.sin(angle) * distance * stretch[1];
      markup += `<g transform="translate(${round(x)} ${round(y)}) rotate(${Math.round(random() * 360)})">${draw(piece.color, piece.size)}</g>`;
    }
    return markup;
  }

  const VESSELS = {
    plate: () =>
      circle(104, 109, 86, `fill="${SHADOW}" fill-opacity=".2"`) +
      circle(100, 100, 85, `fill="#fff" stroke="${RIM}" stroke-width="5"`) +
      circle(100, 100, 65, 'fill="#eef3fa"'),
    bowl: () =>
      circle(105, 111, 82, `fill="${SHADOW}" fill-opacity=".22"`) +
      circle(100, 100, 80, `fill="#fff" stroke="${RIM}" stroke-width="6"`),
    skillet: () =>
      `<g transform="rotate(45 100 100)"><rect x="170" y="90" width="66" height="22" rx="11" fill="#2b303b"/></g>` +
      circle(105, 110, 82, `fill="${SHADOW}" fill-opacity=".22"`) +
      circle(100, 100, 81, 'fill="#2b303b"') +
      circle(100, 100, 73, 'fill="#3c4350"'),
    tray: (base) =>
      `<rect x="16" y="37" width="176" height="138" rx="16" fill="${SHADOW}" fill-opacity=".2"/>` +
      '<rect x="12" y="29" width="176" height="138" rx="16" fill="#dfe5ec"/>' +
      `<rect x="21" y="38" width="158" height="120" rx="10" fill="${base}"/>`,
    board: () =>
      `<rect x="16" y="37" width="176" height="138" rx="22" fill="${SHADOW}" fill-opacity=".2"/>` +
      '<rect x="12" y="29" width="176" height="138" rx="22" fill="#d6a467"/>' +
      '<path d="M26 58H174M26 142H174" stroke="#c08d50" stroke-width="3" stroke-linecap="round"/>'
  };

  const FOOD_RADIUS = { plate: 58, bowl: 70, skillet: 68, tray: 62, board: 60 };

  function drawFood(art, radius) {
    const { base } = art;
    switch (art.food) {
      case "stack":
        return (
          circle(103, 106, 52, 'fill="#a86b2b"') +
          circle(97, 101, 52, `fill="${base}" stroke="#a86b2b" stroke-width="2"`) +
          circle(101, 96, 49, 'fill="#e8b36a" stroke="#b97a35" stroke-width="2"')
        );
      case "noodles": {
        let strands = circle(100, 100, radius, `fill="${base}"`);
        for (let i = 0; i < 9; i += 1) {
          const x = 100 + Math.cos(i * GOLDEN_ANGLE) * 26;
          const y = 100 + Math.sin(i * GOLDEN_ANGLE) * 26;
          for (const r of [36, 28, 20]) {
            strands += circle(x, y, r, `fill="none" stroke="${i % 2 ? "#e9bd7c" : "#dba75f"}" stroke-width="3"`);
          }
        }
        return strands;
      }
      case "dip": {
        let sticks = "";
        for (let i = 0; i < 20; i += 1) {
          const color = i % 2 ? "#ee7f2d" : "#7fb069";
          sticks += `<rect x="134" y="95" width="33" height="10" rx="4" fill="${color}" transform="rotate(${i * 18} 100 100)"/>`;
        }
        return (
          sticks +
          circle(100, 100, 42, `fill="#fff" stroke="${RIM}" stroke-width="4"`) +
          circle(100, 100, 36, `fill="${base}"`) +
          '<path d="M80 104a20 17 0 1 1 22 15 12 10 0 1 1-6-20" fill="none" stroke="#cfae6c" stroke-width="4" stroke-linecap="round"/>'
        );
      }
      default:
        return circle(100, 100, radius, `fill="${base}"`);
    }
  }

  function drawPortion(food, base, x, y) {
    switch (food) {
      case "toast":
        return (
          `<g transform="translate(${x} ${y})">` +
          '<path d="M-26 40V-14C-40-22-34-44-16-44H16C34-44 40-22 26-14V40Q26 46 20 46H-20Q-26 46-26 40Z" fill="#a9682d"/>' +
          `<path d="M-21 38V-17C-32-23-28-38-15-38H15C28-38 32-23 21-17V38Q21 41 18 41H-18Q-21 41-21 38Z" fill="${base}"/></g>`
        );
      case "taco":
        return `<path d="M${x - 40} ${y + 16}A40 34 0 0 1 ${x + 40} ${y + 16}Z" fill="${base}" stroke="#c99335" stroke-width="2.5" stroke-linejoin="round"/>`;
      case "cookie":
        return (
          circle(x, y, 17, `fill="${base}" stroke="#a9682d" stroke-width="1.5"`) +
          `<path d="M${x - 9} ${y - 5}H${x + 9}M${x - 9} ${y}H${x + 9}M${x - 9} ${y + 5}H${x + 9}M${x - 5} ${y - 9}V${y + 9}M${x} ${y - 9}V${y + 9}M${x + 5} ${y - 9}V${y + 9}" stroke="#a9682d" stroke-width="1.5" stroke-linecap="round"/>`
        );
      default:
        return (
          circle(x, y, 21, `fill="${base}"`) +
          circle(x, y, 13, 'fill="#f0d49a"') +
          `<path d="M${x - 15} ${y - 8}A17 17 0 0 1 ${x - 6} ${y - 16}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>`
        );
    }
  }

  /** Returns SVG markup for a recipe. The drawing is decorative. */
  function draw(recipe) {
    const { art } = recipe;
    const random = createRandom(recipe.id);
    let markup = VESSELS[art.vessel](art.base);

    const portions = PORTIONS[art.food];
    if (portions) {
      for (const [x, y] of portions.at) {
        markup += drawPortion(art.food, art.base, x, y);
        for (const piece of art.pieces) {
          markup += scatter(piece, x, y, portions.radius, random);
        }
      }
    } else {
      const radius = FOOD_RADIUS[art.vessel];
      const isTray = art.vessel === "tray";
      if (!isTray) {
        markup += drawFood(art, radius);
      }
      for (const piece of art.pieces) {
        markup += isTray
          ? scatter(piece, 100, 98, radius, random, [1.18, 0.86])
          : scatter(piece, 100, 100, radius, random);
      }
    }

    return `<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">${markup}</svg>`;
  }

  return { draw };
})();
