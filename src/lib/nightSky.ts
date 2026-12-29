import { createRandom } from "@/lib/canvas";

const WHITE = "250,250,249";
const COMET = "236,200,146";
const DUST = ["150,205,200", "190,225,150"];

type Point = { x: number; y: number };
type Comet = Point & {
  vx: number;
  vy: number;
  age: number;
  trail: Point[];
  length: number;
  width: number;
  fade: number;
  caught: boolean;
};
type ShootingStar = Point & { vx: number; vy: number; age: number; life: number };

type SkyOptions = {
  width: number;
  height: number;
  /** Comets are pulled towards this point and vanish inside its radius. */
  hole: Point & { radius: number };
};

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Twinkling stars, faint dust, comets bent by the hole's gravity, and shooting stars. */
export function createNightSky(
  context: CanvasRenderingContext2D,
  { width, height, hole }: SkyOptions,
) {
  const random = createRandom();
  const scale = Math.max(0.6, Math.min(1.4, width / 1200));
  const gravity = 26e5 * scale * scale;

  const stars = createStars();
  const dust = paintDust();
  const comets: Comet[] = [];
  const shootingStars: ShootingStar[] = [];
  const drift = { x: 0, y: 0 };
  let time = 0;
  let side = random() > 0.5 ? 1 : -1;
  let nextComet = 0.6;
  let nextShootingStar = 2.5;

  function createStars() {
    const count = Math.min(1400, Math.round((width * height) / 1100));
    const list = [];
    for (let tries = 0; list.length < count && tries < count * 6; tries++) {
      const x = random() * width;
      const y = random() * height;
      const fromCentre = Math.abs(x - hole.x) / (width / 2);
      const fromHole = Math.hypot(x - hole.x, (y - hole.y) * 1.6);
      const chance =
        (0.25 + 0.75 * smoothstep(0.12, 0.55, fromCentre)) *
        smoothstep(hole.radius * 1.1, hole.radius * 3.2, fromHole);
      if (random() > chance) continue;

      const depth = random();
      const bright = random() > 0.975;
      const tint = random();
      list.push({
        x,
        y,
        depth,
        radius: bright ? 1.1 + random() * 0.8 : 0.35 + depth * 0.75,
        alpha: bright ? 0.9 : 0.18 + depth * 0.55,
        rate: 0.4 + random() * 1.6,
        phase: random() * Math.PI * 2,
        color: tint > 0.93 ? "255,232,190" : tint > 0.86 ? "205,232,225" : WHITE,
      });
    }
    return list;
  }

  /** Dust never moves, so it is painted once and copied into every frame. */
  function paintDust() {
    const layer = document.createElement("canvas");
    layer.width = Math.round(width);
    layer.height = Math.round(height);
    const paint = layer.getContext("2d")!;
    for (let i = 0; i < 16; i++) {
      const offset = random() * width * 0.32;
      const x = i % 2 ? width - offset : offset;
      const y = random() * height;
      const radius = (0.12 + random() * 0.22) * Math.max(width * 0.5, height);
      const color = DUST[random() > 0.75 ? 1 : 0];
      const cloud = paint.createRadialGradient(x, y, 0, x, y, radius);
      cloud.addColorStop(0, `rgba(${color},0.035)`);
      cloud.addColorStop(1, `rgba(${color},0)`);
      paint.fillStyle = cloud;
      paint.fillRect(0, 0, width, height);
    }
    return layer;
  }

  /** Enters from alternating sides, aimed to pass close to the hole. */
  function addComet() {
    side = -side;
    const x = side < 0 ? -40 : width + 40;
    const y = height * (0.04 + random() * 0.5);
    const aimX = hole.x + side * hole.radius * (0.4 + random() * 2.6);
    const aimY = hole.y + (random() - 0.6) * hole.radius * 3;
    const distance = Math.hypot(aimX - x, aimY - y);
    const speed = (70 + random() * 70) * scale;
    comets.push({
      x,
      y,
      vx: ((aimX - x) / distance) * speed,
      vy: ((aimY - y) / distance) * speed,
      age: 0,
      trail: [],
      length: (90 + random() * 120) * scale,
      width: 1 + random() * 1.2,
      fade: 1,
      caught: false,
    });
  }

  function addShootingStar() {
    const fromLeft = random() > 0.5;
    const offset = random() * width * 0.35;
    const speed = (520 + random() * 380) * scale;
    const angle = (fromLeft ? 0.35 : Math.PI - 0.35) + (random() - 0.5) * 0.5;
    shootingStars.push({
      x: fromLeft ? offset : width - offset,
      y: height * (0.08 + random() * 0.5),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      age: 0,
      life: 0.35 + random() * 0.3,
    });
  }

  function move(delta: number) {
    for (const comet of comets) {
      const dx = hole.x - comet.x;
      const dy = hole.y - comet.y;
      const distance = Math.hypot(dx, dy) || 1;
      const pull = gravity / Math.max(distance * distance, hole.radius * hole.radius * 0.8);
      comet.age += delta;
      comet.vx += (dx / distance) * pull * delta;
      comet.vy += (dy / distance) * pull * delta;
      comet.x += comet.vx * delta;
      comet.y += comet.vy * delta;
      comet.caught ||= distance < hole.radius * 1.05;
      if (comet.caught) comet.fade -= delta * 3.2;

      const { trail } = comet;
      trail.push({ x: comet.x, y: comet.y });
      let length = 0;
      for (let i = trail.length - 1; i > 0; i--) {
        length += Math.hypot(trail[i].x - trail[i - 1].x, trail[i].y - trail[i - 1].y);
        if (length > comet.length) {
          trail.splice(0, i - 1);
          break;
        }
      }
    }
    remove(comets, ({ x, y, fade, age }) => {
      const outside = x < -260 || x > width + 260 || y < -260 || y > height + 260;
      return fade <= 0 || outside || age > 40;
    });

    for (const star of shootingStars) {
      star.age += delta;
      star.x += star.vx * delta;
      star.y += star.vy * delta;
    }
    remove(shootingStars, ({ age, life }) => age > life);
  }

  function drawStars() {
    for (const star of stars) {
      const alpha = star.alpha * (0.65 + 0.35 * Math.sin(time * star.rate + star.phase));
      const x = star.x + drift.x * (0.3 + star.depth) * 10;
      const y = star.y + drift.y * (0.3 + star.depth) * 6;
      const r = star.radius;
      context.fillStyle = `rgba(${star.color},${alpha.toFixed(3)})`;
      if (r <= 1) {
        context.fillRect(x - r, y - r, r * 2, r * 2);
        continue;
      }
      context.beginPath();
      context.arc(x, y, r, 0, Math.PI * 2);
      context.fill();
      const halo = context.createRadialGradient(x, y, 0, x, y, r * 5);
      halo.addColorStop(0, `rgba(${star.color},${(alpha * 0.2).toFixed(3)})`);
      halo.addColorStop(1, `rgba(${star.color},0)`);
      context.fillStyle = halo;
      context.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
    }
  }

  function drawComets() {
    for (const { trail, width: thickness, fade, age, x, y } of comets) {
      if (trail.length < 2) continue;
      const strength = Math.max(0, fade) * Math.min(1, age * 1.5);
      for (let i = 1; i < trail.length; i++) {
        const t = i / (trail.length - 1);
        context.strokeStyle = `rgba(${COMET},${(t * t * 0.55 * strength).toFixed(3)})`;
        context.lineWidth = thickness * (0.3 + t * 1.4);
        context.beginPath();
        context.moveTo(trail[i - 1].x, trail[i - 1].y);
        context.lineTo(trail[i].x, trail[i].y);
        context.stroke();
      }
      const radius = 10 * thickness;
      const head = context.createRadialGradient(x, y, 0, x, y, radius);
      head.addColorStop(0, `rgba(255,255,255,${(0.95 * strength).toFixed(3)})`);
      head.addColorStop(0.25, `rgba(${COMET},${(0.35 * strength).toFixed(3)})`);
      head.addColorStop(1, `rgba(${COMET},0)`);
      context.fillStyle = head;
      context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
  }

  function drawShootingStars() {
    context.lineWidth = 1;
    for (const { x, y, vx, vy, age, life } of shootingStars) {
      const tailX = x - vx * 0.07;
      const tailY = y - vy * 0.07;
      const streak = context.createLinearGradient(tailX, tailY, x, y);
      streak.addColorStop(0, `rgba(${WHITE},0)`);
      streak.addColorStop(
        1,
        `rgba(${WHITE},${(Math.sin((Math.PI * age) / life) * 0.8).toFixed(3)})`,
      );
      context.strokeStyle = streak;
      context.beginPath();
      context.moveTo(tailX, tailY);
      context.lineTo(x, y);
      context.stroke();
    }
  }

  function paint() {
    context.clearRect(0, 0, width, height);
    context.drawImage(dust, 0, 0, width, height);
    drawStars();
    context.save();
    context.globalCompositeOperation = "lighter";
    context.lineCap = "round";
    drawComets();
    drawShootingStars();
    context.restore();
  }

  return {
    draw(delta: number, pointer: Point) {
      time += delta;
      drift.x += (pointer.x - drift.x) * 0.05;
      drift.y += (pointer.y - drift.y) * 0.05;
      nextComet -= delta;
      if (nextComet <= 0 && comets.length < 6) {
        addComet();
        nextComet = 1.6 + random() * 2.4;
      }
      nextShootingStar -= delta;
      if (nextShootingStar <= 0) {
        addShootingStar();
        nextShootingStar = 2.5 + random() * 4;
      }
      move(delta);
      paint();
    },

    /** One frame with two comets already on their way in. */
    drawStill() {
      addComet();
      addComet();
      for (let i = 0; i < 150; i++) move(1 / 60);
      paint();
    },
  };
}

function remove<T>(list: T[], done: (item: T) => boolean) {
  for (let i = list.length - 1; i >= 0; i--) if (done(list[i])) list.splice(i, 1);
}
