import Phaser from "phaser";

const STAT_MAX = 100;
const DECAY_INTERVAL_MS = 2500;
const AGE_INTERVAL_MS = 20000;
const SLEEP_DURATION_MS = 4500;

function clampStat(value) {
  return Phaser.Math.Clamp(Math.round(value), 0, STAT_MAX);
}

function avg(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export default class TamagotchiScene extends Phaser.Scene {
  constructor() {
    super("TamagotchiScene");
    this.basePetState = null;
    this.petState = null;
    this.ui = {};
    this.actionButtons = [];
    this.isSleeping = false;
    this.sleepWakeAt = 0;
    this.statusEvent = null;
    this.ageEvent = null;
    this.petSprite = null;
  }

  create() {
    this.basePetState = {
      hunger: 78,
      energy: 74,
      happiness: 76,
      hygiene: 72,
      age: 0,
      alive: true
    };
    this.petState = { ...this.basePetState };

    this.drawLayout();
    this.createPetSprite();
    this.createActionButtons();
    this.createInput();
    this.startSimulation();
    this.refreshUi();

    this.scale.on("resize", this.handleResize, this);
    this.events.on("shutdown", this.onShutdown, this);
    this.events.on("destroy", this.onShutdown, this);
  }

  drawLayout() {
    const { width, height } = this.scale;
    const panelWidth = Math.min(520, Math.floor(width * 0.92));
    const panelHeight = Math.min(640, Math.floor(height * 0.9));
    const panelX = Math.floor((width - panelWidth) / 2);
    const panelY = Math.floor((height - panelHeight) / 2);

    this.ui.bgTop = this.add
      .rectangle(width / 2, height * 0.27, width, height * 0.54, 0x35526f)
      .setDepth(-30);
    this.ui.bgBottom = this.add
      .rectangle(width / 2, height * 0.77, width, height * 0.46, 0x172126)
      .setDepth(-29);

    this.ui.panel = this.add
      .rectangle(panelX + panelWidth / 2, panelY + panelHeight / 2, panelWidth, panelHeight, 0xf2f2dc)
      .setStrokeStyle(6, 0x25363f, 1);

    this.ui.title = this.add.text(panelX + 20, panelY + 18, "PIXEL TAMAGOTCHI", {
      fontFamily: "monospace",
      fontSize: "26px",
      color: "#15242d"
    });

    this.ui.subTitle = this.add.text(panelX + 20, panelY + 54, "", {
      fontFamily: "monospace",
      fontSize: "14px",
      color: "#344f5e"
    });

    this.ui.petName = this.add.text(panelX + 20, panelY + 88, "내 디자인몬", {
      fontFamily: "monospace",
      fontSize: "18px",
      color: "#192b33"
    });

    this.ui.mood = this.add.text(panelX + 20, panelY + 116, "", {
      fontFamily: "monospace",
      fontSize: "14px",
      color: "#244856"
    });

    this.ui.stats = this.add.text(panelX + 20, panelY + 152, "", {
      fontFamily: "monospace",
      fontSize: "15px",
      lineSpacing: 8,
      color: "#11242f"
    });

    this.ui.help = this.add.text(panelX + 20, panelY + panelHeight - 40, "", {
      fontFamily: "monospace",
      fontSize: "13px",
      color: "#2d414c"
    });

    this.ui.message = this.add.text(panelX + 20, panelY + panelHeight - 66, "", {
      fontFamily: "monospace",
      fontSize: "14px",
      color: "#29414b"
    });

    this.ui.gameOverMask = this.add
      .rectangle(width / 2, height / 2, width, height, 0x000000, 0.65)
      .setVisible(false)
      .setDepth(30);

    this.ui.gameOverText = this.add
      .text(width / 2, height / 2 - 18, "", {
        fontFamily: "monospace",
        fontSize: "26px",
        color: "#fff1d9",
        align: "center"
      })
      .setOrigin(0.5)
      .setVisible(false)
      .setDepth(31);

    this.ui.restartHint = this.add
      .text(width / 2, height / 2 + 24, "R 또는 버튼으로 다시 시작", {
        fontFamily: "monospace",
        fontSize: "15px",
        color: "#ffe0b0",
        align: "center"
      })
      .setOrigin(0.5)
      .setVisible(false)
      .setDepth(31);
  }

  createPetSprite() {
    const { width } = this.scale;
    const centerX = width / 2;
    const spriteY = 240;

    if (!this.anims.exists("pet-idle")) {
      this.anims.create({
        key: "pet-idle",
        frames: this.anims.generateFrameNumbers("mon1", { start: 0, end: 2 }),
        frameRate: 4,
        repeat: -1
      });
    }

    this.petSprite = this.add.sprite(centerX, spriteY, "mon1", 0).setScale(4);
    this.petSprite.play("pet-idle");

    this.tweens.add({
      targets: this.petSprite,
      y: spriteY - 6,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut"
    });
  }

  createActionButtons() {
    const labels = [
      { id: "feed", label: "1 먹이주기" },
      { id: "play", label: "2 놀아주기" },
      { id: "sleep", label: "3 재우기" },
      { id: "clean", label: "4 씻기기" }
    ];
    const { width, height } = this.scale;
    const buttonWidth = Math.min(220, Math.floor(width * 0.4));
    const buttonHeight = 42;
    const gap = 12;
    const startY = height - buttonHeight * 2 - gap - 36;
    const leftX = Math.floor(width / 2 - buttonWidth - 8);
    const rightX = Math.floor(width / 2 + 8);

    labels.forEach((entry, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = col === 0 ? leftX : rightX;
      const y = startY + row * (buttonHeight + gap);

      const rect = this.add
        .rectangle(x, y, buttonWidth, buttonHeight, 0x2d4957)
        .setOrigin(0, 0)
        .setStrokeStyle(2, 0x93b2c1, 1)
        .setInteractive({ useHandCursor: true });
      const text = this.add.text(x + 12, y + 11, entry.label, {
        fontFamily: "monospace",
        fontSize: "15px",
        color: "#ecf6fc"
      });

      rect.on("pointerdown", () => this.applyAction(entry.id));

      this.actionButtons.push({ id: entry.id, rect, text });
    });

    this.ui.restartButton = this.add
      .rectangle(width / 2, height - 22, 180, 28, 0x7f3f3f)
      .setVisible(false)
      .setDepth(32)
      .setInteractive({ useHandCursor: true })
      .on("pointerdown", () => this.restartPet());
    this.ui.restartButtonLabel = this.add
      .text(width / 2, height - 22, "다시 시작", {
        fontFamily: "monospace",
        fontSize: "14px",
        color: "#ffecec"
      })
      .setOrigin(0.5)
      .setVisible(false)
      .setDepth(33);
  }

  createInput() {
    this.keys = this.input.keyboard.addKeys({
      one: Phaser.Input.Keyboard.KeyCodes.ONE,
      two: Phaser.Input.Keyboard.KeyCodes.TWO,
      three: Phaser.Input.Keyboard.KeyCodes.THREE,
      four: Phaser.Input.Keyboard.KeyCodes.FOUR,
      r: Phaser.Input.Keyboard.KeyCodes.R
    });
  }

  startSimulation() {
    this.statusEvent = this.time.addEvent({
      delay: DECAY_INTERVAL_MS,
      loop: true,
      callback: this.tickDecay,
      callbackScope: this
    });
    this.ageEvent = this.time.addEvent({
      delay: AGE_INTERVAL_MS,
      loop: true,
      callback: () => {
        if (!this.petState.alive) {
          return;
        }
        this.petState.age += 1;
        this.setMessage("시간이 흘러 한 살 더 자랐어요.");
        this.refreshUi();
      }
    });
  }

  tickDecay() {
    if (!this.petState.alive) {
      return;
    }
    if (this.isSleeping && this.time.now >= this.sleepWakeAt) {
      this.isSleeping = false;
      this.setMessage("잠에서 깨어났어요.");
    }

    const sleepEnergyBonus = this.isSleeping ? 5 : 0;

    this.petState.hunger = clampStat(this.petState.hunger - 5);
    this.petState.energy = clampStat(this.petState.energy - 3 + sleepEnergyBonus);
    this.petState.hygiene = clampStat(this.petState.hygiene - 2);
    this.petState.happiness = clampStat(
      this.petState.happiness - (this.petState.hunger < 25 ? 5 : 3)
    );

    if (this.petState.hunger <= 0 || this.petState.energy <= 0 || this.petState.hygiene <= 0) {
      this.triggerGameOver();
      return;
    }

    this.refreshUi();
  }

  applyAction(actionId) {
    if (!this.petState.alive) {
      return;
    }
    if (this.isSleeping && actionId !== "sleep") {
      this.setMessage("지금은 자는 중이라 잠시 기다려주세요.");
      return;
    }

    if (actionId === "feed") {
      this.petState.hunger = clampStat(this.petState.hunger + 18);
      this.petState.hygiene = clampStat(this.petState.hygiene - 4);
      this.petState.happiness = clampStat(this.petState.happiness + 3);
      this.setMessage("배불리 먹었어요.");
    } else if (actionId === "play") {
      this.petState.happiness = clampStat(this.petState.happiness + 18);
      this.petState.energy = clampStat(this.petState.energy - 7);
      this.petState.hunger = clampStat(this.petState.hunger - 4);
      this.setMessage("신나게 놀았어요.");
    } else if (actionId === "sleep") {
      if (this.isSleeping) {
        this.setMessage("이미 쿨쿨 자는 중이에요.");
      } else {
        this.isSleeping = true;
        this.sleepWakeAt = this.time.now + SLEEP_DURATION_MS;
        this.petState.energy = clampStat(this.petState.energy + 24);
        this.setMessage("잠들었어요. 에너지가 회복됩니다.");
      }
    } else if (actionId === "clean") {
      this.petState.hygiene = clampStat(this.petState.hygiene + 22);
      this.petState.happiness = clampStat(this.petState.happiness + 5);
      this.setMessage("깨끗하게 씻었어요.");
    }

    this.refreshUi();
  }

  getLifeStage() {
    if (this.petState.age <= 1) {
      return "유아기";
    }
    if (this.petState.age <= 3) {
      return "성장기";
    }
    if (this.petState.age <= 6) {
      return "청년기";
    }
    return "성체";
  }

  getMoodLabel() {
    const minStat = Math.min(
      this.petState.hunger,
      this.petState.energy,
      this.petState.happiness,
      this.petState.hygiene
    );
    if (this.isSleeping) {
      return "졸려서 잠자는 중";
    }
    if (minStat <= 20) {
      return "위험 상태";
    }
    if (minStat <= 40) {
      return "기분이 좋지 않음";
    }
    if (avg([this.petState.hunger, this.petState.energy, this.petState.happiness, this.petState.hygiene]) >= 80) {
      return "매우 행복함";
    }
    return "안정적";
  }

  refreshUi() {
    const stage = this.getLifeStage();
    const mood = this.getMoodLabel();
    this.ui.subTitle.setText(`나이 ${this.petState.age}일 | 단계 ${stage}`);
    this.ui.mood.setText(`현재 상태: ${mood}`);
    this.ui.stats.setText(
      [
        `배고픔 : ${this.petState.hunger.toString().padStart(3, " ")}`,
        `에너지 : ${this.petState.energy.toString().padStart(3, " ")}`,
        `행복도 : ${this.petState.happiness.toString().padStart(3, " ")}`,
        `청결도 : ${this.petState.hygiene.toString().padStart(3, " ")}`
      ].join("\n")
    );
    this.ui.help.setText("단축키: 1 먹이  2 놀이  3 수면  4 목욕  |  R 재시작");

    const health = avg([
      this.petState.hunger,
      this.petState.energy,
      this.petState.happiness,
      this.petState.hygiene
    ]);
    const tint = health < 30 ? 0xff9696 : health < 60 ? 0xffd580 : 0xffffff;
    this.petSprite.setTint(tint);

    this.updateButtonStates();
  }

  updateButtonStates() {
    const disabled = !this.petState.alive;
    this.actionButtons.forEach((button) => {
      const sleepingBlock = this.isSleeping && button.id !== "sleep";
      const canUse = !disabled && !sleepingBlock;
      button.rect.setFillStyle(canUse ? 0x2d4957 : 0x5a666d, 1);
      button.rect.disableInteractive();
      if (canUse) {
        button.rect.setInteractive({ useHandCursor: true });
      }
    });
  }

  triggerGameOver() {
    this.petState.alive = false;
    this.ui.gameOverMask.setVisible(true);
    this.ui.gameOverText.setVisible(true).setText("GAME OVER\n돌봄에 실패했어요");
    this.ui.restartHint.setVisible(true);
    this.ui.restartButton.setVisible(true);
    this.ui.restartButtonLabel.setVisible(true);
    this.setMessage("상태를 0으로 만들지 않도록 계속 관리해 주세요.");
    this.updateButtonStates();
  }

  restartPet() {
    this.petState = { ...this.basePetState };
    this.isSleeping = false;
    this.sleepWakeAt = 0;
    this.ui.gameOverMask.setVisible(false);
    this.ui.gameOverText.setVisible(false);
    this.ui.restartHint.setVisible(false);
    this.ui.restartButton.setVisible(false);
    this.ui.restartButtonLabel.setVisible(false);
    this.setMessage("새로운 하루를 시작했어요.");
    this.refreshUi();
  }

  setMessage(text) {
    this.ui.message.setText(`메시지: ${text}`);
  }

  handleResize() {
    this.scene.restart();
  }

  onShutdown() {
    this.scale.off("resize", this.handleResize, this);
    if (this.statusEvent) {
      this.statusEvent.remove(false);
      this.statusEvent = null;
    }
    if (this.ageEvent) {
      this.ageEvent.remove(false);
      this.ageEvent = null;
    }
  }

  update() {
    if (Phaser.Input.Keyboard.JustDown(this.keys.one)) {
      this.applyAction("feed");
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.two)) {
      this.applyAction("play");
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.three)) {
      this.applyAction("sleep");
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.four)) {
      this.applyAction("clean");
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.r)) {
      this.restartPet();
    }
  }
}
