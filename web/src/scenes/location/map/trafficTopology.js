export const VERTICAL_STREETS = [
  { x: 56, dir: -1, minY: -46, maxY: 338 },
  { x: 182, dir: 1, minY: -46, maxY: 338 },
  { x: 300, dir: -1, minY: -46, maxY: 338 },
  { x: 418, dir: 1, minY: -46, maxY: 338 },
  { x: 536, dir: -1, minY: 112, maxY: 270 },
  { x: 638, dir: 1, minY: 112, maxY: 270 },
];

const HORIZONTAL_Y = [42, 77, 112, 192, 270];
const HORIZONTAL_DIR = {
  42: -1,
  77: 1,
  112: -1,
  192: 1,
  270: -1,
};

const VIEIRA_WEST_Y = 334.5;
const VIEIRA_EAST_Y = 341.5;
const VIEIRA_CENTER_Y = 338;
const VIEIRA_BEND_X = 590;

const LEFT_PORTAL_X = -46;
const RIGHT_PORTAL_X = 726;
const TOP_PORTAL_Y = -46;

export const ENTRY_PORTALS = [
  {
    id: 'e-ns',
    axis: 'h',
    y: 42,
    dir: -1,
    x: 476,
    entryPoints: [
      { x: 476, y: TOP_PORTAL_Y },
      { x: 476, y: 42 },
    ],
    major: false,
    busAllowed: false,
  },
  {
    id: 'e-rd',
    axis: 'h',
    y: 77,
    dir: 1,
    x: LEFT_PORTAL_X,
    major: false,
    busAllowed: false,
  },
  {
    id: 'e-bt',
    axis: 'h',
    y: 112,
    dir: -1,
    x: RIGHT_PORTAL_X,
    major: true,
    busAllowed: true,
  },
  {
    id: 'e-vp',
    axis: 'h',
    y: 192,
    dir: 1,
    x: LEFT_PORTAL_X,
    major: true,
    busAllowed: true,
  },
  {
    id: 'e-pm',
    axis: 'h',
    y: 270,
    dir: -1,
    x: 638,
    entryPoints: [
      { x: 726, y: 326 },
      { x: 656, y: 278 },
      { x: 638, y: 270 },
    ],
    major: true,
    busAllowed: true,
  },
  {
    id: 'e-vsw',
    axis: 'h',
    y: VIEIRA_WEST_Y,
    dir: -1,
    x: VIEIRA_BEND_X,
    entryPoints: [
      { x: 726, y: 377 },
      { x: VIEIRA_BEND_X, y: VIEIRA_WEST_Y },
    ],
    major: true,
    busAllowed: true,
  },
  {
    id: 'e-vse',
    axis: 'h',
    y: VIEIRA_EAST_Y,
    dir: 1,
    x: LEFT_PORTAL_X,
    major: true,
    busAllowed: true,
  },
  {
    id: 'e-ja',
    axis: 'v',
    x: 182,
    dir: 1,
    y: TOP_PORTAL_Y,
    major: false,
    busAllowed: false,
  },
  {
    id: 'e-fa',
    axis: 'v',
    x: 418,
    dir: 1,
    y: TOP_PORTAL_Y,
    major: true,
    busAllowed: false,
  },
];

function getVerticalStreet(x) {
  return VERTICAL_STREETS.find((street) => street.x === x) ?? null;
}

function normalizeIntersectionY(y) {
  return Math.abs(y - VIEIRA_CENTER_Y) <= 5 ? VIEIRA_CENTER_Y : y;
}

function getHorizontalDir(y) {
  if (y === VIEIRA_WEST_Y) return -1;
  if (y === VIEIRA_EAST_Y) return 1;
  return HORIZONTAL_DIR[y] ?? 1;
}

function appendHorizontalExit(waypoints, y, dir, kind) {
  if (dir < 0) {
    waypoints.push({ x: LEFT_PORTAL_X, y });
    return;
  }

  if (y === 192) {
    waypoints.push({ x: RIGHT_PORTAL_X, y: 196 });
    return;
  }

  if (y === VIEIRA_EAST_Y) {
    waypoints.push({ x: VIEIRA_BEND_X, y: VIEIRA_EAST_Y });
    if (kind !== 'bus' && Math.random() < 0.38) {
      waypoints.push({ x: 656, y: 278 });
      waypoints.push({ x: RIGHT_PORTAL_X, y: 214 });
    } else {
      waypoints.push({ x: RIGHT_PORTAL_X, y: 384 });
    }
    return;
  }

  waypoints.push({ x: RIGHT_PORTAL_X, y });
}

export function generateWaypoints(portal, kind = 'car') {
  const maxTurns =
    kind === 'bus'
      ? 0
      : kind === 'limo'
        ? Math.random() < 0.65
          ? 0
          : 1
        : Math.random() < 0.28
          ? 0
          : Math.random() < 0.72
            ? 1
            : 2;

  const waypoints = portal.entryPoints
    ? portal.entryPoints.map((pt) => ({ ...pt }))
    : [{ x: portal.x, y: portal.y }];

  let axis = portal.axis;
  let dir = portal.dir;
  let cx = portal.x;
  let cy = portal.y;
  let turnsDone = 0;
  let stepsOnCurrentAxis = 0;

  for (let guard = 0; guard < 18; guard += 1) {
    if (axis === 'h') {
      const levelY = normalizeIntersectionY(cy);
      const validCrossX = VERTICAL_STREETS.filter((street) => {
        if (levelY < street.minY || levelY > street.maxY) return false;
        if (levelY === 77 && street.x > 182) return false;
        return true;
      }).map((street) => street.x);

      const candidates =
        dir > 0
          ? validCrossX.filter((sx) => sx > cx)
          : validCrossX.filter((sx) => sx < cx).reverse();

      if (candidates.length === 0) {
        appendHorizontalExit(waypoints, cy, dir, kind);
        break;
      }

      const nextX = candidates[0];
      cx = nextX;
      waypoints.push({ x: cx, y: cy });
      stepsOnCurrentAxis += 1;

      const vStreet = getVerticalStreet(cx);
      const isVieira = cy === VIEIRA_WEST_Y || cy === VIEIRA_EAST_Y;
      const canGoInDir =
        vStreet &&
        (vStreet.dir < 0 ? levelY > vStreet.minY : levelY < vStreet.maxY);
      const canTurnVertical =
        Boolean(canGoInDir) &&
        (vStreet.dir === -1 || (!isVieira && vStreet.dir === 1));

      const mustTurnVertical = levelY === 77 && dir > 0 && cx >= 182;

      if (
        canTurnVertical &&
        (mustTurnVertical ||
          (turnsDone < maxTurns &&
            stepsOnCurrentAxis >= 1 &&
            Math.random() < (kind === 'limo' ? 0.22 : 0.36)))
      ) {
        axis = 'v';
        dir = vStreet.dir;
        turnsDone += 1;
        stepsOnCurrentAxis = 0;
      }
    } else {
      const vStreet = getVerticalStreet(cx);
      const levels = [...HORIZONTAL_Y, VIEIRA_CENTER_Y].filter((ly) => {
        if (!vStreet) return false;
        if (ly < vStreet.minY || ly > vStreet.maxY) return false;
        if (ly === 42 && cx > 418) return false;
        if (ly === 77 && cx >= 182) return false;
        return true;
      });

      const currentLevel = normalizeIntersectionY(cy);
      const candidates =
        dir > 0
          ? levels.filter((ly) => ly > currentLevel)
          : levels.filter((ly) => ly < currentLevel).reverse();

      if (candidates.length === 0) {
        waypoints.push({ x: cx, y: TOP_PORTAL_Y });
        break;
      }

      const nextLevel = candidates[0];

      if (nextLevel === VIEIRA_CENTER_Y) {
        const turnLeft = Math.random() < 0.5;
        const laneY = turnLeft ? VIEIRA_WEST_Y : VIEIRA_EAST_Y;
        cy = laneY;
        waypoints.push({ x: cx, y: cy });
        axis = 'h';
        dir = turnLeft ? -1 : 1;
        turnsDone += 1;
        stepsOnCurrentAxis = 0;
        continue;
      }

      cy = nextLevel;
      waypoints.push({ x: cx, y: cy });
      stepsOnCurrentAxis += 1;

      const mustTurnHere = Boolean(
        vStreet &&
          ((dir < 0 && cy <= vStreet.minY) || (dir > 0 && cy >= vStreet.maxY))
      );
      const hDir = getHorizontalDir(cy);

      if (
        mustTurnHere ||
        (turnsDone < maxTurns &&
          stepsOnCurrentAxis >= 1 &&
          Math.random() < (kind === 'limo' ? 0.35 : 0.42))
      ) {
        axis = 'h';
        dir = hDir;
        turnsDone += 1;
        stepsOnCurrentAxis = 0;
      }
    }
  }

  const last = waypoints[waypoints.length - 1];
  const isExited =
    last.x <= LEFT_PORTAL_X + 1 ||
    last.x >= RIGHT_PORTAL_X - 1 ||
    last.y <= TOP_PORTAL_Y + 1;

  if (!isExited) {
    if (axis === 'h') {
      appendHorizontalExit(waypoints, last.y, dir, kind);
    } else {
      waypoints.push({ x: last.x, y: TOP_PORTAL_Y });
    }
  }

  return waypoints;
}

function measureQuadLength(x0, y0, cx, cy, x1, y1) {
  let len = 0;
  let px = x0;
  let py = y0;
  const steps = 10;
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const mt = 1 - t;
    const nx = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
    const ny = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
    len += Math.hypot(nx - px, ny - py);
    px = nx;
    py = ny;
  }
  return len;
}

export function buildSmoothRoute(waypoints, cornerRadius = 10) {
  const segments = [];
  const intersections = [];
  let totalLength = 0;
  let cursorX = waypoints[0].x;
  let cursorY = waypoints[0].y;

  const pushLine = (x1, y1) => {
    const len = Math.hypot(x1 - cursorX, y1 - cursorY);
    if (len < 0.05) return;
    segments.push({
      type: 'line',
      x0: cursorX,
      y0: cursorY,
      x1,
      y1,
      len,
      sStart: totalLength,
      sEnd: totalLength + len,
    });
    totalLength += len;
    cursorX = x1;
    cursorY = y1;
  };

  for (let i = 1; i < waypoints.length - 1; i += 1) {
    const prev = waypoints[i - 1];
    const curr = waypoints[i];
    const next = waypoints[i + 1];

    const dxIn = curr.x - prev.x;
    const dyIn = curr.y - prev.y;
    const lenIn = Math.hypot(dxIn, dyIn);

    const dxOut = next.x - curr.x;
    const dyOut = next.y - curr.y;
    const lenOut = Math.hypot(dxOut, dyOut);

    if (lenIn < 0.05 || lenOut < 0.05) continue;

    const uxIn = dxIn / lenIn;
    const uyIn = dyIn / lenIn;
    const uxOut = dxOut / lenOut;
    const uyOut = dyOut / lenOut;

    const cross = Math.abs(uxIn * uyOut - uyIn * uxOut);
    const ixY = normalizeIntersectionY(curr.y);

    if (cross < 0.05) {
      pushLine(curr.x, curr.y);
      intersections.push({
        key: `${curr.x}:${ixY}`,
        x: curr.x,
        y: ixY,
        s: totalLength,
      });
    } else {
      const r = Math.min(cornerRadius, lenIn * 0.38, lenOut * 0.38);
      const enterX = curr.x - uxIn * r;
      const enterY = curr.y - uyIn * r;
      const exitX = curr.x + uxOut * r;
      const exitY = curr.y + uyOut * r;

      pushLine(enterX, enterY);

      const qLen = measureQuadLength(enterX, enterY, curr.x, curr.y, exitX, exitY);
      segments.push({
        type: 'quad',
        x0: enterX,
        y0: enterY,
        cx: curr.x,
        cy: curr.y,
        x1: exitX,
        y1: exitY,
        len: qLen,
        sStart: totalLength,
        sEnd: totalLength + qLen,
      });

      intersections.push({
        key: `${curr.x}:${ixY}`,
        x: curr.x,
        y: ixY,
        s: totalLength + qLen * 0.5,
      });

      totalLength += qLen;
      cursorX = exitX;
      cursorY = exitY;
    }
  }

  const end = waypoints[waypoints.length - 1];
  pushLine(end.x, end.y);

  return { segments, intersections, totalLength };
}

export function sampleRoute(route, distance) {
  const clamped = Math.max(0, Math.min(route.totalLength, distance));
  const segs = route.segments;
  let seg = segs[segs.length - 1];

  for (let i = 0; i < segs.length; i += 1) {
    if (clamped <= segs[i].sEnd) {
      seg = segs[i];
      break;
    }
  }

  const t = seg.len > 0 ? Math.max(0, Math.min(1, (clamped - seg.sStart) / seg.len)) : 0;

  if (seg.type === 'line') {
    const x = seg.x0 + (seg.x1 - seg.x0) * t;
    const y = seg.y0 + (seg.y1 - seg.y0) * t;
    const dx = (seg.x1 - seg.x0) / seg.len;
    const dy = (seg.y1 - seg.y0) / seg.len;
    return {
      x,
      y,
      dx,
      dy,
      angle: Math.atan2(dy, dx) * (180 / Math.PI),
    };
  }

  const mt = 1 - t;
  const x = mt * mt * seg.x0 + 2 * mt * t * seg.cx + t * t * seg.x1;
  const y = mt * mt * seg.y0 + 2 * mt * t * seg.cy + t * t * seg.y1;
  const tx = 2 * mt * (seg.cx - seg.x0) + 2 * t * (seg.x1 - seg.cx);
  const ty = 2 * mt * (seg.cy - seg.y0) + 2 * t * (seg.y1 - seg.cy);
  const tLen = Math.hypot(tx, ty) || 1;
  const dx = tx / tLen;
  const dy = ty / tLen;

  return {
    x,
    y,
    dx,
    dy,
    angle: Math.atan2(dy, dx) * (180 / Math.PI),
  };
}