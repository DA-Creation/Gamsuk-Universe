import Phaser from "phaser";
import {
  ASSET_KEYS,
  ASSET_PATHS,
  MONSTER_FRAME_HEIGHT,
  MONSTER_FRAME_WIDTH,
  NPC_FRAME_HEIGHT,
  NPC_FRAME_WIDTH,
  PLAYER_FRAME_HEIGHT,
  PLAYER_FRAME_WIDTH,
  TRAINER_BATTLE_FRAME_HEIGHT,
  TRAINER_BATTLE_FRAME_WIDTH
} from "../constants";

export default class BootScene extends Phaser.Scene {
  constructor() {
    super("BootScene");
  }

  preload() {
    this.load.image(ASSET_KEYS.GROUND_TILES, ASSET_PATHS.GROUND_TILES);
    this.load.image(ASSET_KEYS.TREE_TILES, ASSET_PATHS.TREE_TILES);
    this.load.image(ASSET_KEYS.WATER_TILES, ASSET_PATHS.WATER_TILES);
    this.load.image(ASSET_KEYS.ROCK_TILES, ASSET_PATHS.ROCK_TILES);
    this.load.image(ASSET_KEYS.PORTAL_TILES, ASSET_PATHS.PORTAL_TILES);
    this.load.image(ASSET_KEYS.BUILDING_LAB, ASSET_PATHS.BUILDING_LAB);
    this.load.image(ASSET_KEYS.BUTTON_STAT, ASSET_PATHS.BUTTON_STAT);

    this.load.spritesheet(ASSET_KEYS.HERO, ASSET_PATHS.HERO, {
      frameWidth: PLAYER_FRAME_WIDTH,
      frameHeight: PLAYER_FRAME_HEIGHT
    });
    this.load.spritesheet(ASSET_KEYS.HERO_BATTLE, ASSET_PATHS.HERO_BATTLE, {
      frameWidth: TRAINER_BATTLE_FRAME_WIDTH,
      frameHeight: TRAINER_BATTLE_FRAME_HEIGHT
    });
    this.load.spritesheet(ASSET_KEYS.NPC_GUIDE, ASSET_PATHS.NPC_GUIDE, {
      frameWidth: NPC_FRAME_WIDTH,
      frameHeight: NPC_FRAME_HEIGHT
    });
    this.load.spritesheet(ASSET_KEYS.NPC_CHIEF, ASSET_PATHS.NPC_CHIEF, {
      frameWidth: NPC_FRAME_WIDTH,
      frameHeight: NPC_FRAME_HEIGHT
    });
    this.load.spritesheet(ASSET_KEYS.NPC_CHOI, ASSET_PATHS.NPC_CHOI, {
      frameWidth: NPC_FRAME_WIDTH,
      frameHeight: NPC_FRAME_HEIGHT
    });
    this.load.spritesheet(ASSET_KEYS.NPC_CHOI_BATTLE, ASSET_PATHS.NPC_CHOI_BATTLE, {
      frameWidth: TRAINER_BATTLE_FRAME_WIDTH,
      frameHeight: TRAINER_BATTLE_FRAME_HEIGHT
    });
    this.load.spritesheet(ASSET_KEYS.MON_1, ASSET_PATHS.MON_1, {
      frameWidth: MONSTER_FRAME_WIDTH,
      frameHeight: MONSTER_FRAME_HEIGHT
    });
    this.load.spritesheet(ASSET_KEYS.MON_2, ASSET_PATHS.MON_2, {
      frameWidth: MONSTER_FRAME_WIDTH,
      frameHeight: MONSTER_FRAME_HEIGHT
    });
    this.load.spritesheet(ASSET_KEYS.MON_3, ASSET_PATHS.MON_3, {
      frameWidth: MONSTER_FRAME_WIDTH,
      frameHeight: MONSTER_FRAME_HEIGHT
    });
  }

  create() {
    this.scene.start("TamagotchiScene");
  }
}
