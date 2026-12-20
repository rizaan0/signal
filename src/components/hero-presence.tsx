"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { introSettled } from "@/lib/intro";

const EASE = [0.2, 0, 0, 1] as const;
const BOX = { w: 200, h: 108 };
const PAD = 32;
const HERO_GAP = 26;
const PEER_GAP = 20;
const ENTRANCES = [
  { x: -12, y: 3 },
  { x: 11, y: 2 },
  { x: -4, y: -11 },
  { x: 6, y: 9 },
  { x: -9, y: -5 },
  { x: 3, y: -8 },
  { x: 8, y: -3 },
  { x: -7, y: 7 },
] as const;

type RegionId =
  | "top-left"
  | "top-centre"
  | "top-right"
  | "middle-left"
  | "middle-right"
  | "bottom-left"
  | "bottom-centre"
  | "bottom-right";

type Rect = { x: number; y: number; w: number; h: number };
type RegionBox = Rect & { minX: number; maxX: number; minY: number; maxY: number };
type Spot = Rect & { id: string };
type Side = "left" | "centre" | "right";
type Band = "top" | "middle" | "bottom";

const PATTERNS: RegionId[][] = [
  ["top-left", "middle-right", "bottom-centre"],
  ["top-right", "bottom-left", "top-centre"],
  ["middle-left", "bottom-right", "top-left"],
  ["top-centre", "middle-left", "bottom-right"],
  ["top-left", "bottom-right", "middle-right"],
  ["bottom-left", "top-right", "middle-left"],
  ["middle-right", "bottom-left", "top-left"],
  ["top-right", "middle-left", "bottom-centre"],
  ["top-left", "middle-right", "bottom-left"],
  ["top-right", "middle-left", "bottom-right"],
  ["top-left", "top-right", "bottom-left"],
  ["middle-left", "middle-right", "bottom-right"],
  ["top-left", "middle-right", "bottom-left", "top-right"],
  ["middle-left", "top-right", "bottom-right", "top-left"],
  ["top-left", "middle-right", "bottom-right", "middle-left"],
  ["top-right", "middle-left", "bottom-left", "bottom-right"],
  ["top-left", "top-right", "bottom-centre", "middle-left"],
  ["top-centre", "middle-left", "middle-right", "bottom-centre"],
  ["top-left", "middle-right", "bottom-centre", "top-right"],
  ["middle-left", "middle-right", "bottom-centre", "top-left"],
];

const ASKERS = ["Maya", "Jonah", "Jones", "Priya", "Noah", "Sam", "Lena", "Alex", "Ren"] as const;

const scenes = [
  { id: "summarize", prompt: "Summarize yesterday's emails", response: "12 emails condensed into 3 key updates." },
  { id: "invoice", prompt: "Find the latest invoice from Northwind", response: "Found the December invoice in your inbox." },
  { id: "archive", prompt: "Archive all promotional emails", response: "Archived 8 newsletters from your inbox." },
  { id: "calendar", prompt: "What's on my calendar tomorrow?", response: "You have 3 meetings scheduled tomorrow." },
] as const;

function pickAsker() {
  return ASKERS[Math.floor(Math.random() * ASKERS.length)];
}

const slots = new Map<string, Spot>();
const seats = new Map<string, RegionId>();
let pattern: RegionId[] | null = null;
let seen = new Set<RegionId>();
let lastPattern = "";

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function overlaps(a: Rect, b: Rect, gap = 0) {
  return a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;
}

function localRect(target: Element, root: DOMRect): Rect {
  const box = target.getBoundingClientRect();
  return { x: box.left - root.left, y: box.top - root.top, w: box.width, h: box.height };
}

function parts(id: RegionId): { side: Side; band: Band } {
  const [band, side] = id.split("-") as [Band, Side];
  return { side, band };
}

function adjacent(a: RegionId, b: RegionId) {
  const left = parts(a);
  const right = parts(b);
  if (left.side !== right.side || left.side === "centre") return false;
  const order = ["top", "middle", "bottom"];
  return Math.abs(order.indexOf(left.band) - order.indexOf(right.band)) === 1;
}

type TypingJob = { id: string; lead: number; onLead: () => void; run: () => void };

function createTypingScheduler() {
  let queue: TypingJob[] = [];
  let pending: TypingJob | null = null;
  let timer: number | null = null;
  let leadTimer: number | null = null;
  let nextAt = 0;

  const clearPending = () => {
    if (timer != null) window.clearTimeout(timer);
    if (leadTimer != null) window.clearTimeout(leadTimer);
    timer = null;
    leadTimer = null;
    pending = null;
  };

  const kick = () => {
    if (timer != null || pending) return;
    const job = queue.shift();
    if (!job) return;
    pending = job;
    const startAt = Math.max(nextAt, performance.now() + job.lead);
    const wait = Math.max(0, startAt - performance.now());
    leadTimer = window.setTimeout(() => {
      leadTimer = null;
      if (pending?.id === job.id) job.onLead();
    }, Math.max(0, wait - job.lead));
    timer = window.setTimeout(() => {
      const current = pending;
      pending = null;
      timer = null;
      if (leadTimer != null) window.clearTimeout(leadTimer);
      leadTimer = null;
      nextAt = performance.now() + rand(2200, 3000);
      try {
        current?.run();
      } finally {
        kick();
      }
    }, wait);
  };

  return {
    request(job: TypingJob) {
      queue = queue.filter((item) => item.id !== job.id);
      queue.push(job);
      kick();
    },
    cancel(id: string) {
      queue = queue.filter((item) => item.id !== id);
      if (pending?.id !== id) return;
      clearPending();
      kick();
    },
    reset() {
      queue = [];
      clearPending();
      nextAt = 0;
    },
  };
}

const typing = createTypingScheduler();

function inflate(rect: Rect, pad: number): Rect {
  return { x: rect.x - pad, y: rect.y - pad, w: rect.w + pad * 2, h: rect.h + pad * 2 };
}

function readFrame() {
  const stage = document.querySelector("[data-hero-stage]");
  const heading = document.querySelector("[data-hero-anchor]");
  if (!stage || !heading) return null;
  const root = stage.getBoundingClientRect();
  const hero = localRect(heading, root);
  const subEl = heading.nextElementSibling;
  const sub = subEl ? localRect(subEl, root) : null;
  const header = document.querySelector("header");
  const minY = (header ? localRect(header, root).h : 68) + 16;
  const integ = document.getElementById("integrates-heading");
  const maxY = integ ? localRect(integ, root).y - 12 : root.height - 28;
  const borderEl = document.querySelector(".auth-frame");
  const border = borderEl ? inflate(localRect(borderEl, root), 28) : null;
  return { root, hero, sub, minY, maxY, border };
}

function obstaclesOf(frame: NonNullable<ReturnType<typeof readFrame>>) {
  const blocks: Rect[] = [
    { x: frame.hero.x - 22, y: frame.hero.y - 16, w: frame.hero.w + 44, h: frame.hero.h + 24 },
  ];
  if (frame.sub) blocks.push({ x: frame.sub.x - 16, y: frame.sub.y - 12, w: frame.sub.w + 32, h: frame.sub.h + 22 });
  if (frame.border) blocks.push(frame.border);
  return blocks;
}

function measureRegions() {
  const frame = readFrame();
  const regions: Partial<Record<RegionId, RegionBox>> = {};
  if (!frame) return regions;
  const { root, hero, minY, maxY } = frame;
  const maxTop = maxY - BOX.h;
  if (maxTop < minY) return regions;
  const blocks = obstaclesOf(frame);
  const placed: Rect[] = [];

  const add = (id: RegionId, minX: number, maxX: number, y: number, ySlack: number, width: number, heightOverride?: number) => {
    const height = heightOverride ?? (width < 180 ? 124 : BOX.h);
    const fittedY = Math.min(y, maxY - height);
    if (maxX < minX || width < 136 || fittedY < minY) return;
    const box: RegionBox = {
      x: minX + (maxX - minX) / 2,
      y: fittedY,
      w: width,
      h: height,
      minX,
      maxX,
      minY: Math.max(minY, fittedY - ySlack),
      maxY: Math.min(maxY - height, fittedY + ySlack),
    };
    const nominal = { x: box.x, y: box.y, w: box.w, h: box.h };
    if (blocks.some((block) => overlaps(nominal, block))) return;
    if (placed.some((other) => overlaps(nominal, other, 28))) return;
    placed.push(nominal);
    regions[id] = box;
  };

  const sideWidth = (room: number) => (room >= 136 ? Math.min(BOX.w, Math.floor(room)) : 0);
  const leftW = sideWidth(hero.x - PAD - HERO_GAP);
  const rightW = sideWidth(root.width - (hero.x + hero.w) - PAD - HERO_GAP);
  const leftMax = hero.x - HERO_GAP - leftW;
  const rightMin = hero.x + hero.w + HERO_GAP;
  const rightMax = root.width - PAD - rightW;
  const travel = maxTop - minY;
  const midGap = travel / 2 - BOX.h;
  const ySlack = midGap >= 28 ? 8 : 0;

  if (leftW > 0 && leftMax >= PAD) {
    add("top-left", PAD, leftMax, minY, ySlack, leftW);
    if (midGap >= 28) add("middle-left", PAD, leftMax, minY + travel / 2, ySlack, leftW);
    add("bottom-left", PAD, leftMax, maxTop, ySlack, leftW);
  }
  if (rightW > 0 && rightMax >= rightMin) {
    add("top-right", rightMin, rightMax, minY, ySlack, rightW);
    if (midGap >= 28) add("middle-right", rightMin, rightMax, minY + travel / 2, ySlack, rightW);
    add("bottom-right", rightMin, rightMax, maxTop, ySlack, rightW);
  }

  const centreX = (root.width - BOX.w) / 2;
  const centreMin = Math.max(PAD, centreX - 18);
  const centreMax = Math.min(root.width - PAD - BOX.w, centreX + 18);
  const topSlack = Math.max(0, Math.min(ySlack, hero.y - HERO_GAP - BOX.h - minY));
  if (minY + BOX.h + HERO_GAP <= hero.y) add("top-centre", centreMin, centreMax, minY, topSlack, BOX.w);
  const subBottom = (frame.sub ? frame.sub.y + frame.sub.h : hero.y + hero.h);
  const bottomH = 88;
  const lowest = root.height - 32 - bottomH;
  const room = lowest - subBottom;
  const below = subBottom + Math.round(room * 0.85);
  if (room >= 72) add("bottom-centre", centreMin, centreMax, below, 0, BOX.w, bottomH);

  return regions;
}

function peersOf(id: string) {
  return [...slots.values()].filter((slot) => slot.id !== id);
}

function blocked(box: RegionBox, peers: Spot[], blocks: Rect[]) {
  const nominal = { x: box.x, y: box.y, w: box.w, h: box.h };
  return blocks.some((block) => overlaps(nominal, block)) || peers.some((peer) => overlaps(nominal, peer, PEER_GAP));
}

function settle(id: string, box: RegionBox, peers: Spot[], blocks: Rect[]) {
  const attempts: Array<[number, number]> = [];
  for (let i = 0; i < 6; i += 1) attempts.push([rand(-16, 16), rand(-8, 8)]);
  attempts.push([0, 0]);
  for (const [dx, dy] of attempts) {
    const spot = {
      x: clamp(box.x + dx, box.minX, box.maxX),
      y: clamp(box.y + dy, box.minY, box.maxY),
      w: box.w,
      h: box.h,
    };
    const crowded = peers.some((peer) => overlaps(spot, peer, PEER_GAP));
    const hits = blocks.some((block) => overlaps(spot, block));
    if (!crowded && !hits) return spot;
  }
  return null;
}

function patternKey(regions: RegionId[]) {
  return [...regions].sort().join("|");
}

function sideWeight(ids: RegionId[]) {
  return ids.reduce(
    (load, id) => {
      load[parts(id).side] += 1;
      return load;
    },
    { left: 0, right: 0, centre: 0 },
  );
}

function scorePattern(regions: RegionId[], placeable: number) {
  const combined = [...new Set([...seats.values(), ...regions])];
  const load = sideWeight(combined);
  let score = placeable * 3;
  if (load.left > 0 && load.right > 0) score += 6;
  score -= Math.abs(load.left - load.right) * 4;
  if (load.centre > 0) score += 2;
  for (let i = 0; i < regions.length; i += 1) {
    for (let j = i + 1; j < regions.length; j += 1) {
      if (adjacent(regions[i], regions[j])) score -= 2;
    }
  }
  return score;
}

function regionBalance(existing: RegionId[], candidate: RegionId) {
  const load = sideWeight(existing);
  const side = parts(candidate).side;
  let score = side === "left" ? load.right - load.left : side === "right" ? load.left - load.right : 0;
  if (side === "centre" && load.left > 0 && load.right > 0) score += 1;
  if (existing.some((id) => adjacent(id, candidate))) score -= 2;
  return score;
}

function choosePattern(available: Partial<Record<RegionId, RegionBox>>, peers: Spot[], blocks: Rect[]) {
  const fitting = PATTERNS.filter((item) => item.every((id) => available[id]));
  const ranked = fitting
    .map((item) => {
      const placeable = item.filter((id) => {
        const box = available[id];
        return box ? !blocked(box, peers, blocks) && ![...seats.values()].includes(id) : false;
      }).length;
      return { item, placeable, score: scorePattern(item, placeable) };
    })
    .filter((item) => item.placeable > 0);
  if (ranked.length === 0) return null;
  const fresh = ranked.filter((item) => patternKey(item.item) !== lastPattern);
  const pool = fresh.length > 0 ? fresh : ranked;
  const best = Math.max(...pool.map((item) => item.score));
  const top = pool.filter((item) => item.score >= best - 3);
  const triples = top.filter((item) => item.item.length === 3);
  const quads = top.filter((item) => item.item.length === 4);
  let bucket = top;
  if (triples.length > 0 && quads.length > 0) bucket = Math.random() < 0.45 ? quads : triples;
  const choice = bucket[Math.floor(Math.random() * bucket.length)].item;
  lastPattern = patternKey(choice);
  return choice;
}

function unseenRegion(available: Partial<Record<RegionId, RegionBox>>, peers: Spot[], blocks: Rect[]) {
  if (!pattern) return null;
  const open = pattern.filter((id) => {
    const box = available[id];
    return !seen.has(id) && box && !blocked(box, peers, blocks) && ![...seats.values()].includes(id);
  });
  if (open.length === 0) return null;
  const seated = [...seats.values()];
  const ranked = open
    .map((id) => ({ id, score: regionBalance(seated, id) }))
    .sort((a, b) => b.score - a.score || Math.random() - 0.5);
  return ranked[0].id;
}

function claim(id: string) {
  if (slots.has(id)) return null;
  const frame = readFrame();
  if (!frame) return null;
  const available = measureRegions();
  const blocks = obstaclesOf(frame);
  const peers = peersOf(id);
  if (pattern && peers.length >= pattern.length) return null;

  let region = unseenRegion(available, peers, blocks);
  if (!region) {
    if (peers.length >= 3) return null;
    const next = choosePattern(available, peers, blocks);
    if (!next) return null;
    pattern = next;
    seen = new Set();
    if (peers.length >= pattern.length) return null;
    region = unseenRegion(available, peers, blocks);
  }
  if (!region) return null;
  const box = available[region];
  if (!box) return null;
  const spot = settle(id, box, peers, blocks);
  if (!spot) return null;
  seen.add(region);
  seats.set(id, region);
  slots.set(id, { ...spot, id });
  return spot;
}

function release(id: string) {
  const region = seats.get(id);
  seats.delete(id);
  slots.delete(id);
  typing.cancel(id);
  if (pattern && region && pattern.every((item) => seen.has(item) && ![...seats.values()].includes(item))) {
    pattern = null;
    seen = new Set();
  }
}

function resetStage() {
  pattern = null;
  seen = new Set();
  lastPattern = "";
  seats.clear();
  slots.clear();
  typing.reset();
}

function pickEntrance(except: number) {
  let index = Math.floor(Math.random() * ENTRANCES.length);
  while (index === except) index = Math.floor(Math.random() * ENTRANCES.length);
  return { index, from: ENTRANCES[index] };
}

function Cursor({ name, from, duration }: { name: string; from: { x: number; y: number }; duration: number }) {
  return (
    <motion.span
      className="inline-flex shrink-0 items-center gap-1"
      initial={{ opacity: 0, x: from.x, y: from.y }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration, ease: EASE }}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-white" fill="currentColor" aria-hidden>
        <path d="M4 2.5 19 12.2 11.2 13.4 8.2 21.2Z" />
      </svg>
      <span className="text-xs leading-4 font-medium text-white/80">{name}</span>
    </motion.span>
  );
}

function Caret() {
  return <span className="ml-px inline-block h-3 w-px translate-y-px bg-white/80" />;
}

function Story({ id, prompt, response, leadIn }: (typeof scenes)[number] & { leadIn: number }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(false);
  const [showAnswer, setShowAnswer] = useState(false);
  const [asker, setAsker] = useState<(typeof ASKERS)[number]>("Maya");
  const [promptCount, setPromptCount] = useState(0);
  const [responseCount, setResponseCount] = useState(0);
  const [pos, setPos] = useState<{ x: number; y: number; w: number } | null>(null);
  const [from, setFrom] = useState<(typeof ENTRANCES)[number]>(ENTRANCES[0]);
  const [replyFrom, setReplyFrom] = useState<(typeof ENTRANCES)[number]>(ENTRANCES[3]);
  const [cursorSec, setCursorSec] = useState(0.38);
  const [replySec, setReplySec] = useState(0.38);
  const [fadeSec, setFadeSec] = useState(0.42);

  useEffect(() => {
    if (reduce !== false) return;
    let stopped = false;
    let phase: "idle" | "reserved" = "idle";
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(() => {
        if (!stopped) fn();
      }, ms));
    };

    const cycle = () => {
      if (stopped || phase !== "idle") return;
      const spot = claim(id);
      if (!spot) {
        later(cycle, rand(320, 640));
        return;
      }
      phase = "reserved";
      const ask = pickEntrance(-1);
      const reply = pickEntrance(ask.index);
      const entranceMs = rand(300, 450);
      const replyMs = rand(300, 450);
      const promptStep = rand(35, 50);
      const responseStep = rand(35, 45);
      const pause = rand(500, 800);
      const fade = rand(350, 500);
      const hold = rand(1600, 2600);
      let revealed = false;

      const reveal = () => {
        if (revealed || stopped) return;
        revealed = true;
        setAsker(pickAsker());
        setPos(spot);
        setFrom(ask.from);
        setReplyFrom(reply.from);
        setCursorSec(entranceMs / 1000);
        setReplySec(replyMs / 1000);
        setFadeSec(fade / 1000);
        setShowAnswer(false);
        setPromptCount(0);
        setResponseCount(0);
        setShown(true);
      };

      typing.request({
        id,
        lead: entranceMs,
        onLead: reveal,
        run: () => {
          if (stopped) return;
          reveal();
          for (let i = 1; i <= prompt.length; i += 1) later(() => setPromptCount(i), i * promptStep);
          const promptDone = prompt.length * promptStep;
          later(() => setShowAnswer(true), promptDone);
          const replyAt = promptDone + pause;
          for (let i = 1; i <= response.length; i += 1) later(() => setResponseCount(i), replyAt + i * responseStep);
          const fadeAt = replyAt + response.length * responseStep + hold;
          later(() => setShown(false), fadeAt);
          later(() => {
            release(id);
            setShowAnswer(false);
            setPromptCount(0);
            setResponseCount(0);
            setPos(null);
            phase = "idle";
          }, fadeAt + fade);
          later(cycle, fadeAt + fade + rand(240, 640));
        },
      });
    };

    later(cycle, leadIn + rand(40, leadIn > 0 ? 480 : 160));
    return () => {
      stopped = true;
      phase = "idle";
      release(id);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [id, leadIn, prompt, reduce, response]);

  useEffect(() => {
    if (reduce !== true) return;
    let stopped = false;
    const timer = window.setInterval(() => {
      if (stopped || slots.has(id)) return;
      if (slots.size >= 3 && !seats.has(id)) {
        window.clearInterval(timer);
        return;
      }
      const spot = claim(id);
      if (!spot) return;
      window.clearInterval(timer);
      setAsker(pickAsker());
      setPos(spot);
      setShown(true);
      setShowAnswer(true);
      setPromptCount(prompt.length);
      setResponseCount(response.length);
    }, 120);
    return () => {
      stopped = true;
      window.clearInterval(timer);
      release(id);
    };
  }, [id, prompt, reduce, response]);

  if (!pos) return null;

  const promptDone = promptCount >= prompt.length;
  const responseDone = responseCount >= response.length;

  return (
    <motion.div
      className="absolute max-w-[200px]"
      style={{ left: pos.x, top: pos.y, maxWidth: pos.w }}
      initial={false}
      animate={{ opacity: shown ? 1 : 0 }}
      transition={{ duration: shown ? 0.9 : fadeSec, ease: EASE }}
    >
      <div className="flex items-start gap-1.5">
        <AnimatePresence>
          {shown ? <Cursor key={asker} name={asker} from={from} duration={cursorSec} /> : null}
        </AnimatePresence>
        <p className="text-[13px] leading-[1.4] text-white">
          <span className="bg-white/10">{prompt.slice(0, promptCount)}</span>
          {shown && promptCount > 0 && !promptDone ? <Caret /> : null}
        </p>
      </div>
      <AnimatePresence>
        {showAnswer ? (
          <motion.div
            key="Signal"
            className="mt-3 flex items-start gap-1.5"
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: replySec, ease: EASE }}
          >
            <Cursor name="Signal" from={replyFrom} duration={replySec} />
            <p className="text-[13px] leading-[1.4] text-white/75">
              {response.slice(0, responseCount)}
              {responseCount > 0 && !responseDone ? <Caret /> : null}
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}

const SHADER_ROUTES = new Set(["/", "/login", "/register", "/privacy", "/terms"]);

export function HeroPresence() {
  const pathname = usePathname();
  const shown = SHADER_ROUTES.has(pathname);
  const authRoute = pathname === "/login" || pathname === "/register";
  const stagedRoute = authRoute || pathname === "/privacy" || pathname === "/terms";
  const [released, setReleased] = useState<string | null>(null);
  const hold = stagedRoute && released !== pathname;
  const [wide, setWide] = useState(false);
  const [homeLead, setHomeLead] = useState(3000);
  const seenRoute = useRef(false);

  useLayoutEffect(() => {
    const root = document.documentElement;
    delete root.dataset.screenLeave;
    if (pathname === "/") setHomeLead(introSettled() ? 0 : 3000);

    const first = !seenRoute.current;
    seenRoute.current = true;
    delete root.dataset.homeEnter;
    if (first || pathname !== "/" || !introSettled()) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    root.dataset.homeEnter = "";
    const clear = (event: AnimationEvent) => {
      if (event.animationName !== "screen-enter") return;
      delete root.dataset.homeEnter;
      root.removeEventListener("animationend", clear);
    };
    root.addEventListener("animationend", clear);
    const timer = window.setTimeout(() => {
      delete root.dataset.homeEnter;
      root.removeEventListener("animationend", clear);
    }, 800);
    return () => {
      window.clearTimeout(timer);
      root.removeEventListener("animationend", clear);
    };
  }, [pathname]);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)");
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!wide) return;
    return () => resetStage();
  }, [wide]);

  useEffect(() => {
    if (!stagedRoute) return;
    let decided = false;
    let armed = false;
    let observer: MutationObserver | null = null;
    const release = () => {
      if (decided) return;
      decided = true;
      observer?.disconnect();
      setReleased(pathname);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      release();
      return;
    }
    const arm = () => {
      if (decided || armed) return;
      const fields = document.querySelector("[data-signup-intro] h1 ~ *, .persona-setup h1 ~ *");
      if (!fields) {
        const settled = document.querySelector(".auth-frame h1 ~ *");
        if (
          settled &&
          !document.querySelector("[data-signup-intro]") &&
          Number(getComputedStyle(settled).opacity) > 0.95
        ) {
          release();
        }
        return;
      }
      armed = true;
      observer?.disconnect();
      const started = fields.getAnimations().some((animation) => {
        if (!(animation instanceof CSSAnimation) || animation.animationName !== "signup-content") {
          return false;
        }
        const time = animation.currentTime;
        return typeof time === "number" && time > 0;
      });
      if (started) {
        release();
        return;
      }
      fields.addEventListener("animationstart", release, { once: true });
    };
    arm();
    observer = new MutationObserver(arm);
    if (!decided) {
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["data-signup-intro", "class"],
      });
    }
    const giveUp = window.setTimeout(release, 4200);
    return () => {
      observer?.disconnect();
      window.clearTimeout(giveUp);
    };
  }, [stagedRoute, pathname]);

  if (!wide || !shown || hold) return null;

  return (
    <div data-hero-stage className="pointer-events-none fixed inset-0 z-[6]" aria-hidden>
      {scenes.map((scene) => (
        <Story key={scene.id} {...scene} leadIn={stagedRoute ? 0 : homeLead} />
      ))}
    </div>
  );
}
