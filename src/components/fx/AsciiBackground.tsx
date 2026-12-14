"use client";

import type { CSSProperties } from "react";
import { AsciiSprite, type Direction } from "./AsciiSprite";
import { CEDAR, DRONE, F35_BANK, F35_LEFT, F35_RIGHT, type SpriteGrid } from "./sprite-grids";
import css from "./decorations.module.css";

type Placement = [SpriteGrid, Direction, number, number, number, number, number, boolean?];
// Grid, direction, top %, left %, rendered width, opacity, rotation, contrails.
const routes: Record<string, Placement[]> = {
  "/": [[F35_LEFT, "left", 6, 67, 175, .03, -8]],
  "/battlefield": [
    [F35_LEFT, "left", 13, 29, 300, .04, 6, true],
    [F35_RIGHT, "right", 65, 8, 300, .04, -9, true],
    [DRONE, "hover", 81, 78, 150, .03, 12],
  ],
  "/media-war": [[F35_BANK, "bank-right", 49, 53, 250, .03, -3, true], [DRONE, "hover", 4, 79, 180, .04, -15]],
  "/part-i": [[CEDAR, "static", 23, 27, 400, .02, 0]],
  "/synthesis": [[CEDAR, "static", 76, 11, 500, .015, 0], [F35_BANK, "bank-right", 5, 71, 200, .035, -12]],
};
const palette = ["var(--zio-mint)", "var(--threat)", "var(--archive)", "var(--primary)"];
const green = ["var(--zio-mint)"];

export function AsciiBackground({ path }: { path: string }) {
  return routes[path]?.map(([sprite, direction, top, left, width, opacity, rotation, contrails], i) =>
    <div key={i} className={css.sprite} style={{
      top: top + "%", left: `min(${left}%, max(0px, calc(100% - ${width * .8}px)))`, opacity, width: 500,
      transformOrigin: "top left", transform: `rotate(${rotation}deg) scale(${width / 500})`,
      "--drift": direction === "left" ? "-60px" : direction === "hover" ? "10px" : "60px",
    } as CSSProperties}>
      <div className={direction === "static" ? undefined : css.parallax}>
        <div className={direction === "static" ? undefined : css.drift}>
          <AsciiSprite sprite={sprite} direction={direction} palette={sprite === CEDAR ? green : palette} contrails={contrails} />
        </div>
      </div>
    </div>);
}
