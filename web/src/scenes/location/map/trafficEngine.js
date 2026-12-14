import {
  ENTRY_PORTALS,
  buildSmoothRoute,
  generateWaypoints,
  sampleRoute,
} from './trafficTopology';

const CAR_PALETTE_DAY = [
  '#E7E0D2',
  '#DFC38D',
  '#94C4B4',
  '#D9CEBA',
  '#F2E7CF',
  '#C7D3CC',
  '#E3D3B3',
];

const CAR_PALETTE_NIGHT = [
  '#C8C1B4',
  '#B6A88A',
  '#A9B6B0',
  '#9E998E',
  '#DFC38D',
  '#98A69F',
  '#B8B0A0',
];

const BUS_ACCENTS = ['#2FA69A', '#C9A86A'];

function isAreaClear(x, y, fleet, excludeId, minDistance) {
  for (let i = 0; i < fleet.length; i += 1) {
    const other = fleet[i];
    if (other.id === excludeId || !other.active) continue;
    if (Math.hypot(other.pos.x - x, other.pos.y - y) < minDistance) {
      return false;
    }
  }
  return true;
}

function pickSpawnPortal(fleet, vehicle, lastPortalIds) {
  const pool =
    vehicle.kind === 'bus'
      ? ENTRY_PORTALS.filter((p) => p.busAllowed)
      : vehicle.kind === 'limo'
        ? ENTRY_PORTALS.filter((p) => p.major)
        : ENTRY_PORTALS;

  const fresh = pool.filter((p) => !lastPortalIds.includes(p.id));
  const ordered = [
    ...fresh.sort(() => Math.random() - 0.5),
    ...pool.filter((p) => lastPortalIds.includes(p.id)).sort(() => Math.random() - 0.5),
  ];

  for (let i = 0; i < ordered.length; i += 1) {
    const candidate = ordered[i];
    const spawnPt = candidate.entryPoints ? candidate.entryPoints[0] : candidate;
    if (isAreaClear(spawnPt.x, spawnPt.y, fleet, vehicle.id, 78)) {
      return candidate;
    }
  }

  return null;
}

function spawnVehicle(vehicle, fleet, recentPortals, randomProgress = false) {
  const portal = pickSpawnPortal(fleet, vehicle, recentPortals);
  if (!portal) {
    vehicle.active = false;
    vehicle.cooldown = 0.6;
    return;
  }

  const waypoints = generateWaypoints(portal, vehicle.kind);
  const route = buildSmoothRoute(waypoints, vehicle.kind === 'limo' ? 13 : 10);

  let initialS = 0;
  if (randomProgress) {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const candidateS = route.totalLength * (0.1 + Math.random() * 0.62);
      const sample = sampleRoute(route, candidateS);
      if (isAreaClear(sample.x, sample.y, fleet, vehicle.id, 72)) {
        initialS = candidateS;
        break;
      }
    }
  }

  vehicle.portalId = portal.id;
  vehicle.route = route;
  vehicle.s = initialS;
  vehicle.speed = vehicle.maxSpeed * (randomProgress ? 0.9 : 0.7);
  vehicle.pos = sampleRoute(route, initialS);
  vehicle.active = true;
  vehicle.isYielding = false;
  vehicle.cooldown = 0;

  recentPortals.push(portal.id);
  if (recentPortals.length > 4) {
    recentPortals.shift();
  }
}

export function createTrafficFleet(carCount = 7, initialIsDaytime = true) {
  const fleet = [];
  const recentPortals = [];

  for (let i = 0; i < carCount; i += 1) {
    const vehicle = {
      id: i,
      kind: 'car',
      halfLength: 6,
      maxSpeed: 38 + (i % 4) * 4.5,
      colorDay: CAR_PALETTE_DAY[i % CAR_PALETTE_DAY.length],
      colorNight: CAR_PALETTE_NIGHT[i % CAR_PALETTE_NIGHT.length],
      accentColor: null,
      active: false,
      isYielding: false,
      cooldown: 0,
      portalId: null,
      route: null,
      s: 0,
      speed: 0,
      pos: { x: -100, y: -100, dx: 1, dy: 0, angle: 0 },
    };
    fleet.push(vehicle);
    spawnVehicle(vehicle, fleet, recentPortals, true);
  }

  for (let b = 0; b < 2; b += 1) {
    const bus = {
      id: carCount + b,
      kind: 'bus',
      halfLength: 12,
      maxSpeed: 29 + b * 2.5,
      colorDay: '#E7E3D9',
      colorNight: '#B8B4AA',
      accentColor: BUS_ACCENTS[b % BUS_ACCENTS.length],
      active: false,
      isYielding: false,
      cooldown: b === 0 ? 0.25 : 2.6,
      portalId: null,
      route: null,
      s: 0,
      speed: 0,
      pos: { x: -100, y: -100, dx: 1, dy: 0, angle: 0 },
    };
    fleet.push(bus);
    if (initialIsDaytime && b === 0) {
      spawnVehicle(bus, fleet, recentPortals, true);
    }
  }

  const limo = {
    id: carCount + 2,
    kind: 'limo',
    halfLength: 14,
    maxSpeed: 34,
    colorDay: '#111614',
    colorNight: '#111614',
    accentColor: '#DFC38D',
    active: false,
    isYielding: false,
    cooldown: 0.8,
    portalId: null,
    route: null,
    s: 0,
    speed: 0,
    pos: { x: -100, y: -100, dx: 1, dy: 0, angle: 0 },
  };
  fleet.push(limo);

  return { fleet, recentPortals };
}

function getVehiclePriorityRank(vehicle) {
  if (vehicle.kind === 'bus') return 2;
  if (vehicle.kind === 'limo') return 1;
  return 0;
}

function hasPriorityOver(other, self, otherDist, selfDist) {
  if (otherDist < other.halfLength + 9) {
    return true;
  }

  if (other.isYielding && other.speed < 2.5) {
    return false;
  }

  if (otherDist < selfDist - 8) {
    return true;
  }

  if (selfDist < otherDist - 8) {
    return false;
  }

  const otherRank = getVehiclePriorityRank(other);
  const selfRank = getVehiclePriorityRank(self);
  if (otherRank !== selfRank) {
    return otherRank > selfRank;
  }

  return other.id < self.id;
}

function computeTargetSpeed(vehicle, fleet) {
  let targetSpeed = vehicle.maxSpeed;
  const v = vehicle;
  const vx = v.pos.x;
  const vy = v.pos.y;
  const vdx = v.pos.dx;
  const vdy = v.pos.dy;

  for (let i = 0; i < fleet.length; i += 1) {
    const o = fleet[i];
    if (o.id === v.id || !o.active) continue;

    const relX = o.pos.x - vx;
    const relY = o.pos.y - vy;
    const forward = relX * vdx + relY * vdy;
    const lateral = Math.abs(relX * -vdy + relY * vdx);
    const headingDot = vdx * o.pos.dx + vdy * o.pos.dy;

    if (forward > 0 && headingDot > 0.45 && lateral < 8) {
      const stopGap = v.halfLength + o.halfLength + 13;
      const slowGap = stopGap + 26;

      if (forward <= stopGap) {
        return { speed: 0, yielding: true };
      }
      if (forward < slowGap) {
        const ratio = (forward - stopGap) / (slowGap - stopGap);
        targetSpeed = Math.min(targetSpeed, v.maxSpeed * ratio);
      }
    }
  }

  const intersections = v.route?.intersections ?? [];
  for (let k = 0; k < intersections.length; k += 1) {
    const ix = intersections[k];
    const distToIx = ix.s - v.s;
    const stopEdge = v.halfLength + 11;
    const checkStart = v.halfLength + 34;

    if (distToIx <= v.halfLength + 4 || distToIx > checkStart) continue;

    let mustYield = false;
    let cautionCrossing = false;

    for (let i = 0; i < fleet.length; i += 1) {
      const o = fleet[i];
      if (o.id === v.id || !o.active) continue;

      const headingDot = vdx * o.pos.dx + vdy * o.pos.dy;
      if (headingDot > 0.65) continue;

      const oToIxX = ix.x - o.pos.x;
      const oToIxY = ix.y - o.pos.y;
      const oDistToIx = Math.hypot(oToIxX, oToIxY);

      if (oDistToIx > o.halfLength + 30) continue;

      const oInsideBox = oDistToIx < o.halfLength + 9;
      const oApproaching =
        oDistToIx > 0.1 &&
        (oToIxX * o.pos.dx + oToIxY * o.pos.dy) / oDistToIx > 0.45;

      if (!oInsideBox && !oApproaching) continue;

      if (hasPriorityOver(o, v, oDistToIx, distToIx)) {
        mustYield = true;
        break;
      }

      cautionCrossing = true;
    }

    if (mustYield) {
      if (distToIx <= stopEdge + 3) {
        return { speed: 0, yielding: true };
      }
      const ratio = (distToIx - stopEdge) / (checkStart - stopEdge);
      return {
        speed: Math.min(targetSpeed, v.maxSpeed * Math.max(0, ratio)),
        yielding: true,
      };
    }

    if (cautionCrossing) {
      targetSpeed = Math.min(targetSpeed, v.maxSpeed * 0.82);
    }
  }

  return { speed: targetSpeed, yielding: false };
}

export function stepTrafficFleet(state, dt, isDaytime) {
  const { fleet, recentPortals } = state;

  for (let i = 0; i < fleet.length; i += 1) {
    const vehicle = fleet[i];
    const allowedNow =
      vehicle.kind === 'car' ||
      (vehicle.kind === 'bus' && isDaytime) ||
      (vehicle.kind === 'limo' && !isDaytime);

    if (!vehicle.active) {
      vehicle.isYielding = false;
      if (!allowedNow) continue;
      vehicle.cooldown -= dt;
      if (vehicle.cooldown <= 0) {
        spawnVehicle(vehicle, fleet, recentPortals, false);
      }
      continue;
    }

    const decision = computeTargetSpeed(vehicle, fleet);
    vehicle.isYielding = decision.yielding;

    const accel = decision.speed < vehicle.speed ? 145 : 58;
    const delta = decision.speed - vehicle.speed;
    const maxStep = accel * dt;

    if (Math.abs(delta) <= maxStep) {
      vehicle.speed = decision.speed;
    } else {
      vehicle.speed += Math.sign(delta) * maxStep;
    }

    vehicle.s += vehicle.speed * dt;

    if (vehicle.s >= vehicle.route.totalLength) {
      vehicle.active = false;
      vehicle.isYielding = false;
      vehicle.speed = 0;
      vehicle.cooldown =
        vehicle.kind === 'limo'
          ? 3.2 + Math.random() * 3.5
          : vehicle.kind === 'bus'
            ? 2.2 + Math.random() * 2.8
            : 0.45 + Math.random() * 1.4;
      continue;
    }

    vehicle.pos = sampleRoute(vehicle.route, vehicle.s);
  }
}