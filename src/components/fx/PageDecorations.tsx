"use client";

import { usePathname } from "next/navigation";
import { AsciiBackground } from "./AsciiBackground";
import { ShapeDecoration, type Shape } from "./ShapeDecoration";
import css from "./decorations.module.css";

type Mesh = Parameters<typeof ShapeDecoration>[0];
const routes: Record<string, Mesh[]> = {
  "/": [
    {shape: 1, size: 300, position: {bottom: "4%", right: "2%"}, rotation: 15},
    {shape: 5, size: 200, position: {top: "2%", left: "-2%"}, opacity: .03},
  ],
  "/battlefield": [
    {shape: 7, size: 400, position: {top: "2%", left: "8%"}, opacity: .05},
    {shape: 9, size: 250, position: {top: "46%", right: "1%"}, rotation: -20},
  ],
  "/media-war": [
    {shape: 4, size: 350, position: {top: "3%", right: "18%"}},
    {shape: 8, size: 200, position: {bottom: "7%", left: "2%"}},
  ],
  "/part-i": [
    {shape: 6, size: 300, position: {top: "46%", right: "3%"}, opacity: .03},
  ],
  "/synthesis": [
    {shape: 10, size: 350, position: {top: "3%", left: "13%"}},
  ],
};
const shapes: Shape[] = [1, 4, 5, 6, 7, 8, 9, 10];
export function PageDecorations() {
  const path = usePathname() || "/";
  const seed = Array.from(path).reduce((n, c) => (31 * n + c.charCodeAt(0)) >>> 0, 0);
  const meshes = routes[path] ?? [{shape: shapes[seed % shapes.length], size: 280, position: {top: (8 + seed % 46) + "%", right: "3%"}, opacity: .03}];
  return <div aria-hidden="true" className={css.layer}>
    {meshes.map(mesh => <ShapeDecoration key={mesh.shape} {...mesh} />)}
    <AsciiBackground path={path} />
  </div>;
}
