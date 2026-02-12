import Phaser from "phaser";
import "./style.css";
import {
  BASE_HEIGHT,
  BASE_WIDTH,
  PIXEL_ART,
  ROUND_PIXELS
} from "./constants";
import BattleScene from "./scenes/BattleScene";
import BootScene from "./scenes/BootScene";
import Field11Scene from "./scenes/Field11Scene";
import StatusScene from "./scenes/StatusScene";
import TamagotchiScene from "./scenes/TamagotchiScene";
import WorldScene from "./scenes/WorldScene";

const config = {
  type: Phaser.CANVAS,
  parent: "game-root",
  width: BASE_WIDTH,
  height: BASE_HEIGHT,
  pixelArt: PIXEL_ART,
  backgroundColor: "#1a1a1a",
  antialias: false,
  roundPixels: ROUND_PIXELS,
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth || BASE_WIDTH,
    height: window.innerHeight || BASE_HEIGHT,
    autoCenter: Phaser.Scale.NO_CENTER
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  scene: [BootScene, TamagotchiScene, WorldScene, Field11Scene, StatusScene, BattleScene]
};

new Phaser.Game(config);
