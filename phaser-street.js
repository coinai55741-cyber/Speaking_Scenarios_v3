let streetTap = () => {};
function streetBlocked() {
  return document.activeElement === $("#player-name-input") || state.inModule || state.panelOpen || state.talking || state.menuOpen ||
    $("#fade").classList.contains("on");
}

function streetFocusX() {
  if (VW < 760) return player.x;
  const roadCenter=roadX(player.y);
  const comfortableDistance=VW/streetZoom()*.42;
  return Phaser.Math.Clamp(roadCenter,player.x-comfortableDistance,player.x+comfortableDistance);
}

class StreetScene extends Phaser.Scene {
  create() {
    this.followTarget = this.add.zone(streetFocusX(), player.y, 1, 1);
    const keyboard = this.input.keyboard;
    this.controls = keyboard.addKeys("W,A,S,D,UP,LEFT,DOWN,RIGHT", false);
    keyboard.on("keydown-F", () => {
      if (!streetBlocked()) interact();
    });
    this.spots = [
      ...BUILDINGS.map(b => ({ x: b.doorX, y: b.doorY + 34, kind: "building", b,
        label: b.modules.length ? b.name + "・選關卡" : b.name })),
      ...NPCS.map(npc => ({ x: npc.x, y: npc.y, kind: "npc", npc, label: "跟" + npc.name + "說話" })),
      ...MASCOTS.map(mascot => ({
        get x() { return mascot.x; },
        get y() { return mascot.y; },
        kind: "mascot", mascot, label: "跟" + mascot.name + "說話"
      })),
      { x: POOL.x, y: POOL.y, kind: "pool", label: "去許願" }
    ];
    const camera = this.cameras.main;
    camera.setBounds(-3000, -GROUND_TOP + 40, WORLD.w + 6000, WORLD.h + GROUND_TOP);
    camera.centerOn(streetFocusX(), player.y);
    camera.startFollow(this.followTarget, false, .09, .09);
    const zoom = () => {
      camera.setZoom(streetZoom());
      /* 手機直拿：上面有資訊和任務卡，主角站低一點，建築和招牌才不會躲在框後面 */
      camera.setFollowOffset(0, VW < 760 && VH > VW ? VH * .13 / streetZoom() : 0);
    };
    this.scale.on("resize", zoom);
    zoom();
    this.game.canvas.addEventListener("wheel", event => {
      if (streetBlocked()) return;
      event.preventDefault();
      streetZoomFactor = Phaser.Math.Clamp(streetZoomFactor * Math.exp(-Math.sign(event.deltaY) * .13), .68, 1.9);
      zoom();
    }, { passive: false });
    const worldPoint = (x, y) => {
      const view = this.drawView;
      return view && { x: view.x + x * view.width / this.scale.width, y: view.y + y * view.height / this.scale.height };
    };
    /* 觸控輕點：不走過去，只跟身邊的人說話、開旁邊的門、找草地寶物 */
    streetTap = (x, y) => {
      const point = worldPoint(x, y);
      if (!point) return;
      const person = this.personAt(point);
      if (person) {
        if (Phaser.Math.Distance.BetweenPoints(player, person) < 170) {
          track("ui_click", { label: person.label, target: "street" });
          nearTarget = person;
          interact();
        } else toast("再走近一點，就可以" + person.label + "喔。");
        return;
      }
      if (searchGrass(point)) return;
      if (nearTarget?.kind === "building" && Phaser.Math.Distance.BetweenPoints(point, nearTarget) < 110) interact();
    };
    /* 滑鼠：點哪裡就走到哪裡 */
    this.input.on("pointerdown", pointer => {
      if (pointer.wasTouch || streetBlocked()) return;
      const point = worldPoint(pointer.x, pointer.y);
      if (!point) return;
      const person = this.personAt(point);
      if (person) {
        track("ui_click", { label: person.label, target: "street" });
        this.walkUpTo(person);
        return;
      }
      if (searchGrass(point)) return;
      const door = this.closest(point, this.spots.filter(spot => spot.kind === "building" && spot.b.modules.length));
      if (door) {
        track("ui_click", { label: door.label, target: "street" });
        goToLocation(door.b);
      } else {
        player.target = {
          x: Phaser.Math.Clamp(point.x, 46, WORLD.w - 46),
          y: Phaser.Math.Clamp(point.y, 90, WORLD.h - 36)
        };
        player.autoDoor = false;
      }
    });
    this.game.events.on(Phaser.Core.Events.POST_RENDER, () => {
      const zoom = streetZoom();
      const width = VW / zoom, height = VH / zoom;
      const centerY = camera.worldView.centerY;
      const centerX = VW >= 760
        ? Phaser.Math.Clamp(roadX(Phaser.Math.Clamp(centerY, 0, WORLD.h)), player.x - width * .36, player.x + width * .36) // 對準石板路，主角走到兩側時跟過去
        : camera.worldView.centerX;
      this.drawView = { x: centerX - width / 2, y: centerY - height / 2, width, height };
      render(this.time.now, this.drawView);
    });
  }

  /* 點到的人物或吉祥物（含頭上的名牌）；重疊時選站在前面的 */
  personAt(point) {
    const pool = this.spots.find(spot => spot.kind === "pool");
    if (Math.abs(point.x - pool.x) < 95 && point.y < pool.y + 15 && point.y > pool.y - POOL.h) return pool;
    return this.spots.filter(spot => (spot.npc || spot.mascot) && Math.abs(point.x - spot.x) < (spot.mascot ? 52 : 34) &&
      point.y < spot.y + 20 && point.y > spot.y - (spot.mascot ? spot.mascot.h : NPC_SPRITE_H[spot.npc.id]) - 34)
      .sort((a, b) => b.y - a.y)[0];
  }

  /* 走到旁邊就開口說話 */
  walkUpTo(spot) {
    player.autoDoor = false;
    if (Phaser.Math.Distance.BetweenPoints(player, spot) < (spot.kind === "pool" ? 135 : 100)) {
      player.target = null;
      nearTarget = spot;
      interact();
      return;
    }
    const side = player.x < spot.x ? -1 : 1;
    player.target = { x: Phaser.Math.Clamp(spot.x + side * (spot.kind === "pool" ? 115 : 70), 46, WORLD.w - 46), y: spot.y + 12, talk: spot };
  }

  /* 靠近吉祥物時先跟牠說話，不被旁邊的建築搶走 */
  nearest(point) {
    const mascot = this.closest(point, this.spots.filter(spot => spot.kind === "mascot"));
    return mascot && Phaser.Math.Distance.BetweenPoints(point, mascot) < 100 ? mascot : this.closest(point, this.spots);
  }

  closest(point, spots) {
    let nearest = null;
    let distance = 170;
    for (const spot of spots) {
      const next = Phaser.Math.Distance.BetweenPoints(point, spot);
      if (next < distance) {
        distance = next;
        nearest = spot;
      }
    }
    return nearest;
  }

  update(time, delta) {
    const dt = Math.min(delta / 1000, .05);
    const blocked = streetBlocked();
    let arrived = null;
    player.moving = false;
    if (!blocked) {
      const k = this.controls;
      const direction = new Phaser.Math.Vector2(
        Number(k.D.isDown || k.RIGHT.isDown) - Number(k.A.isDown || k.LEFT.isDown),
        Number(k.S.isDown || k.DOWN.isDown) - Number(k.W.isDown || k.UP.isDown)
      );
      if (joyVec.x || joyVec.y) direction.set(joyVec.x, joyVec.y);
      let maxStep = 335 * dt;
      if (direction.lengthSq()) {
        player.target = null;
        player.autoDoor = false;
      } else if (player.target) {
        const movingMascot = player.target.talk?.mascot;
        if (movingMascot) {
          const side = player.target.approachSide ??= player.x < movingMascot.x ? -1 : 1;
          player.target.x = Phaser.Math.Clamp(movingMascot.x + side * 70, 46, WORLD.w - 46);
          player.target.y = movingMascot.y + 12;
        }
        direction.set(player.target.x - player.x, player.target.y - player.y);
        maxStep = Math.min(maxStep, direction.length());
        if (direction.length() < 12) {
          if (player.target.talk) arrived = player.target.talk;
          else if (player.autoDoor) arrived = this.closest(player.target, this.spots.filter(spot => spot.kind === "building"));
          player.target = null;
          player.autoDoor = false;
          direction.reset();
        } else {
          direction.normalize();
        }
      }
      if (direction.lengthSq() > .0144) {
        player.moving = true;
        if (direction.lengthSq() > 1) direction.normalize();
        player.x = Phaser.Math.Clamp(player.x + direction.x * maxStep, 46, WORLD.w - 46);
        player.y = Phaser.Math.Clamp(player.y + direction.y * maxStep, 90, WORLD.h - 36);
        const stride = Math.floor(player.walkPhase / 3);
        player.walkPhase += dt * 12 * Math.min(1, direction.length()); // 每秒 12 格，搖桿推得輕就走得慢
        if (Math.floor(player.walkPhase / 3) !== stride) TownSfx.step(); // 走路圖一圈 6 格踏兩步，每 3 格響一次
        player.dir = Math.abs(direction.x) > Math.abs(direction.y)
          ? (direction.x < 0 ? "left" : "right") : (direction.y < 0 ? "up" : "down");
        if (player.dir === "left" || player.dir === "right") player.faceRight = player.dir === "right";
      }
    }
    if (!blocked) {
      pickUpLostItems();
      strollNpcs(dt);
      this.spots.forEach(spot => { if (spot.npc) spot.x = spot.npc.x; });
    }
    this.followTarget.setPosition(streetFocusX(), player.y);
    nearTarget = blocked ? null : this.nearest(player);
    $("#interact-prompt").classList.toggle("show", Boolean(nearTarget));
    if (nearTarget) $("#prompt-text").textContent = nearTarget.label;
    if (arrived) {
      nearTarget = arrived;
      interact();
    }
  }
}

if (typeof Phaser === "undefined") {
  $("#stage").textContent = "Phaser 載入失敗，請重新開啟預覽。";
} else {
  new Phaser.Game({
    type: Phaser.CANVAS,
    parent: "phaser-input",
    transparent: true,
    audio: { noAudio: true },
    scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
    scene: StreetScene
  });
}
