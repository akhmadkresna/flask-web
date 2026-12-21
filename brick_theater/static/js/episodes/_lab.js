// Dev-only: character line-up for checking models.  BRICK_DEV=1 python app.py  ->  /watch/_lab
import * as THREE from 'three';
import * as B from '../bricks.js';
const { C } = B;
export function build(stage, tl) {
  const scene = stage.scene; B.sunLight(stage); tl.duration = 10; tl.bg.color.set(0x9fd4ff);
  const g = B.baseplate(100, 40, C.lime); scene.add(g);
  const add = (o, x, y = 0, z = 0) => { o.position.set(x, y, z); scene.add(o); return o; };
  const figs = [
    B.minifig({ torso: C.white, legs: C.dark, hat: 'chef', face: 'smile', arms: C.white }),
    B.minifig({ torso: C.blue, legs: C.black, hat: 'police', hair: { style: 'pony', color: 0x8a4b1d }, arms: C.blue }),
    B.minifig({ torso: C.white, legs: C.white, helmet: true, backpack: 'space', face: 'laugh', arms: C.white, hair: { color: 0x3b2a1a, style: 'long' } }),
    B.minifig({ torso: C.green, legs: C.blue, hat: 'party', face: 'wow', arms: C.green }),
    B.minifig({ torso: C.purple, legs: C.dark, hair: { style: 'bun', color: 0xdddddd }, face: 'wink', arms: C.purple }),
    B.minifig({ torso: C.lime, legs: C.green, hat: 'antenna', face: 'dino', skin: 0x7ed957, arms: C.lime }),
    B.minifig({ torso: C.orange, legs: C.dark, hat: 'hardhat', face: 'sad', arms: C.orange }),
    B.minifig({ torso: C.red, legs: C.blue, hat: 'crown', face: 'smile', arms: C.red }),
  ];
  figs.forEach((f, i) => { add(f, -14 + i * 4, 0, 0); tl.cast(f); });
  add(B.dog(), 22, 0, 0).rotation.y = -0.5; tl.cast(scene.children.at(-1));
  add(B.trex({ scale: 0.8 }), 32, 0, -4); tl.cast(scene.children.at(-1));
  add(B.rocket(), -26, 0, -2);
  tl.cut([0, 8, 30], [0, 3.5, 0], 0, 35);
  tl.act(figs[2], 'dance', 3, 10); tl.act(figs[1], 'walk', 3, 10); tl.act(figs[0], 'wave', 3, 10); tl.act(figs[3], 'scared', 3, 10);
  tl.cam([-4, 4, 14], [-4, 3.5, 0], 3, 0.1);
  tl.cam([46, 10, 20], [32, 6, -4], 6, 0.1);
  tl.cam([-34, 9, 24], [-26, 7, 0], 8, 0.1);
}
