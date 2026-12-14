import Image from "next/image";

export type Shape = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
type Props = {
  shape: Shape;
  size: number;
  position: Partial<Record<"top" | "left" | "right" | "bottom", string>>;
  opacity?: number;
  rotation?: number;
  blur?: number;
};
export function ShapeDecoration({ shape, size, position, opacity = .04, rotation = 0, blur = 0 }: Props) {
  // The supplied collection skips files 2 and 3.
  const asset = shape === 2 ? 1 : shape === 3 ? 4 : shape;
  return <Image aria-hidden="true" alt="" unoptimized src={`/assets/shapes/shape${asset}.svg`}
    width={size} height={size} className="pointer-events-none absolute z-0 mix-blend-screen"
    style={{ ...position, width: size, height: "auto", opacity, transform: `rotate(${rotation}deg)`, filter: blur ? `blur(${blur}px)` : undefined }} />;
}
