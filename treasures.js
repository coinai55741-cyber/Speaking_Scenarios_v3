/* 走失物（藏在建築後面）與草地寶物（隱形，點到才算找到） */
const LOST_REWARD = 10;
const LOST_ITEMS = [
  { id: "scarf", name: "花布巾" },
  { id: "umbrella", name: "油紙傘" }
];
const SECRET_ID = "clover";
/* 能藏走失物的七棟建築；曬穀場、巷口路牌和街道路標後面藏不住東西 */
const HIDING_PLACES = BUILDINGS.filter(b => !["yard", "alley", "sign"].includes(b.type))
  .map(b => ({ name: b.name, x: b.x + 26, y: b.y - 107 }));
const treasures = { lost: [], secret: null, found: new Map(), secretFoundAt: null, hintAt: 0 };

const treasureArt = {};
[...LOST_ITEMS.map(item => item.id), SECRET_ID].forEach(id => {
  const image = new Image();
  image.src = `assets/collect/${id}.webp`;
  treasureArt[id] = image;
});

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

/* 空草地：離石板路、建築、燈籠和人物都有一段距離 */
function isOpenGrass(x, y) {
  if (Math.abs(x - roadX(y)) < 170) return false;
  if (BUILDINGS.some(b => Math.abs(x - b.x - 26) < (b.sw || b.w) / 2 + 40 && y > b.y - 560 && y < b.y + 90)) return false;
  return ![...LANTERNS, ...NPCS, ...MASCOTS, POOL].some(p => Math.abs(x - p.x) < 80 && y > p.y - 210 && y < p.y + 50);
}

function hideTreasures() {
  treasures.found.clear();
  treasures.secretFoundAt = null;
  const places = HIDING_PLACES.slice();
  treasures.lost = LOST_ITEMS.map(item => {
    const place = places.splice(Math.floor(Math.random() * places.length), 1)[0];
    return {
      ...item,
      place: place.name,
      x: Phaser.Math.Clamp(place.x + randomBetween(-60, 60), 70, WORLD.w - 70),
      y: place.y
    };
  });
  let spot;
  do {
    spot = { x: randomBetween(90, WORLD.w - 90), y: randomBetween(160, WORLD.h - 120) };
  } while (!isOpenGrass(spot.x, spot.y));
  treasures.secret = spot;
}

/* 走到旁邊就撿起來 */
function pickUpLostItems() {
  treasures.lost.forEach(item => {
    if (treasures.found.has(item.id) || Math.hypot(player.x - item.x, player.y - item.y) > 58) return;
    treasures.found.set(item.id, item.place + "後面");
    track("treasure_found", { item: item.name });
    state.bank += LOST_REWARD;
    sFanfare();
    refreshHUD(true);
    toast(`在${item.place}後面找到走失的${item.name}！可用燈籠 +${LOST_REWARD}，裝飾也解鎖了喔。`);
  });
}

/* 點到草地寶物回傳 true；點在附近只給提示 */
function searchGrass(point) {
  if (treasures.found.has(SECRET_ID)) return false;
  const distance = Math.hypot(point.x - treasures.secret.x, point.y - treasures.secret.y);
  if (distance <= Math.max(42, 24 / streetZoom())) {
    treasures.found.set(SECRET_ID, "草地裡");
    track("treasure_found", { item: "幸運草" });
    treasures.secretFoundAt = performance.now();
    saveProgress();
    player.target = null;
    sFanfare();
    toast("找到藏在草地裡的幸運草了！專屬裝飾「幸運草光環」解鎖，去收藏冊免費領吧。");
    return true;
  }
  if (distance < 300 && performance.now() - treasures.hintAt > 3000) {
    treasures.hintAt = performance.now();
    toast("這附近的草沙沙響，好像藏著什麼喔。");
  }
  return false;
}

function drawTreasure(c, id, x, y, size, time) {
  const image = treasureArt[id];
  if (!image.complete || !image.naturalWidth) return;
  const bob = Math.sin(time / 300) * 3;
  const glow = c.createRadialGradient(x, y - size * .4, 4, x, y - size * .4, size);
  glow.addColorStop(0, "rgba(255,240,150,.85)");
  glow.addColorStop(1, "rgba(255,240,150,0)");
  c.fillStyle = glow;
  c.beginPath();
  c.arc(x, y - size * .4, size, 0, 7);
  c.fill();
  const w = size * image.naturalWidth / image.naturalHeight;
  c.drawImage(image, x - w / 2, y - size + bob, w, size);
}

function treasureDrawItems(c, time) {
  const items = treasures.lost.filter(item => !treasures.found.has(item.id))
    .map(item => ({ y: item.y, draw: () => drawTreasure(c, item.id, item.x, item.y, 56, time) }));
  if (treasures.secretFoundAt !== null && performance.now() - treasures.secretFoundAt < 4000) {
    const { x, y } = treasures.secret;
    items.push({ y, draw: () => drawTreasure(c, SECRET_ID, x, y, 84, time) });
  }
  return items;
}

function treasureRecordHTML() {
  const rows = [
    ...LOST_ITEMS.map(item => ({ id: item.id, name: item.name, hint: "掉在某棟建築後面，走過去找找看" })),
    { id: SECRET_ID, name: "幸運草", hint: "藏在草地裡看不見，點到才找得到" }
  ];
  const count = rows.filter(row => treasures.found.has(row.id)).length;
  return `<h3 class="sec">尋寶紀錄 ${count} / ${rows.length}</h3>
    <div class="treasure-list">${rows.map(row => {
      const place = treasures.found.get(row.id);
      return `<div class="treasure-row ${place ? "" : "locked"}"><div class="tr-art">${shopArt(row.id)}</div>
        <div><b>${place ? row.name : "？？？"}</b><span>${place ? "在" + place + "找到" : row.hint}</span></div></div>`;
    }).join("")}</div>`;
}

/* 夜晚星星：每顆各自淡入淡出，消失後換到新的位置 */
const NIGHT_STARS = Array.from({ length: 60 }, () => ({ start: 0, life: 0 }));
function drawStars(c, time) {
  c.fillStyle = "#fff";
  NIGHT_STARS.forEach(star => {
    if (time < star.start || time > star.start + star.life) {
      const firstTime = !star.life;
      star.life = randomBetween(1400, 4200);
      star.start = firstTime ? time - Math.random() * star.life : time;
      star.x = Math.random();
      star.y = Math.random() * .55;
      star.r = randomBetween(.45, 1);
    }
    c.globalAlpha = Math.sin(Math.PI * (time - star.start) / star.life) * .9;
    c.beginPath();
    c.arc(star.x * VW, star.y * VH, star.r, 0, 7);
    c.fill();
  });
  c.globalAlpha = 1;
}

hideTreasures();
loadProgress();
