"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import {
  CanvasTexture,
  Group,
  LinearFilter,
  Mesh,
  SRGBColorSpace,
  Texture,
} from "three";
import { projects } from "./projectData";

const repeatedProjects = [...projects, ...projects];

function createFallbackTexture(title: string, index: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1280;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new CanvasTexture(canvas);

  const tones = [
    ["#efebe3", "#2b2b2b"],
    ["#c8c2b8", "#111111"],
    ["#f6f4ef", "#3e3e3e"],
    ["#a9a49b", "#080808"]
  ][index % 4];
  ctx.fillStyle = tones[0];
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = tones[1];
  ctx.globalAlpha = 0.92;
  ctx.fillRect(64, 64, 896, 1152);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(247,244,238,0.38)";
  ctx.lineWidth = 3;
  ctx.strokeRect(96, 96, 832, 1088);
  ctx.fillStyle = "#f7f4ee";
  ctx.font = "700 82px Helvetica Neue, Arial, sans-serif";
  ctx.textBaseline = "top";
  title.split(" ").forEach((word, line) => ctx.fillText(word, 128, 170 + line * 96));
  ctx.font = "500 28px Helvetica Neue, Arial, sans-serif";
  ctx.fillText(`GS-${String(index + 1).padStart(2, "0")}`, 128, 1080);
  ctx.fillText("PROJECT STUDY", 128, 1132);
  ctx.fillStyle = "rgba(247,244,238,0.18)";
  ctx.beginPath();
  ctx.arc(760, 885, 180, 0, Math.PI * 2);
  ctx.fill();

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
}

function createImageTexture(image: HTMLImageElement, title: string, index: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1280;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new CanvasTexture(canvas);

  ctx.fillStyle = "#050505";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  const radius = 64;
  ctx.beginPath();
  ctx.moveTo(radius, 0);
  ctx.lineTo(canvas.width - radius, 0);
  ctx.quadraticCurveTo(canvas.width, 0, canvas.width, radius);
  ctx.lineTo(canvas.width, canvas.height - radius);
  ctx.quadraticCurveTo(canvas.width, canvas.height, canvas.width - radius, canvas.height);
  ctx.lineTo(radius, canvas.height);
  ctx.quadraticCurveTo(0, canvas.height, 0, canvas.height - radius);
  ctx.lineTo(0, radius);
  ctx.quadraticCurveTo(0, 0, radius, 0);
  ctx.clip();

  const scale = Math.min((canvas.width - 96) / image.width, (canvas.height - 116) / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  ctx.filter = "grayscale(0.12) saturate(1) contrast(1.1) brightness(1.2)";
  ctx.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  ctx.filter = "none";
  ctx.fillStyle = "rgba(5,5,5,0.08)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.restore();

  ctx.strokeStyle = "rgba(247,244,238,0.38)";
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);
  ctx.fillStyle = "#f7f4ee";
  ctx.font = "700 48px Helvetica Neue, Arial, sans-serif";
  ctx.fillText(title, 70, canvas.height - 120);
  ctx.font = "500 24px Helvetica Neue, Arial, sans-serif";
  ctx.fillText(`GS-${String(index + 1).padStart(2, "0")}`, 70, canvas.height - 70);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  return texture;
}

function useProjectTexture(title: string, src: string, index: number) {
  const [texture, setTexture] = useState<Texture>(() => createFallbackTexture(title, index));

  useEffect(() => {
    let cancelled = false;
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => {
      if (!cancelled) setTexture(createImageTexture(image, title, index));
    };
    image.onerror = () => {
      if (!cancelled) setTexture(createFallbackTexture(title, index));
    };
    image.src = src;
    return () => {
      cancelled = true;
    };
  }, [index, src, title]);

  return texture;
}

function ProjectPlane({
  src,
  title,
  index,
  radius,
  total,
  reducedMotion
}: {
  src: string;
  title: string;
  index: number;
  radius: number;
  total: number;
  reducedMotion: boolean;
}) {
  const mesh = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const texture = useProjectTexture(title, src, index);
  const angle = (index / total) * Math.PI * 2;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  const y = Math.sin(angle * 1.7) * 0.38;

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const lift = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 1.2 + index) * 0.035;
    mesh.current.position.y = y + lift;
    mesh.current.scale.setScalar(hovered ? 1.08 : 1);
  });

  return (
    <mesh
      ref={mesh}
      position={[x, y, z]}
      rotation={[0.08, -angle + Math.PI / 2, 0]}
      onPointerEnter={(event) => {
        event.stopPropagation();
        setHovered(true);
        document.body.dataset.sceneHover = "true";
      }}
      onPointerLeave={() => {
        setHovered(false);
        document.body.dataset.sceneHover = "false";
      }}
      onClick={() => {
        console.log(`Gravity Studio project: ${title}`);
        window.location.href = "/work";
      }}
      data-cursor="VIEW"
    >
      <planeGeometry args={[1.56, 1.98, 1, 1]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={hovered ? 1 : 0.98}
        toneMapped={false}
      />
    </mesh>
  );
}

export default function ImageTube() {
  const group = useRef<Group>(null);
  const scrollVelocity = useRef(0);
  const pointer = useRef({ x: 0, y: 0, hover: false });
  const { viewport } = useThree();
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    const onWheel = (event: WheelEvent) => {
      scrollVelocity.current += Math.min(Math.abs(event.deltaY) / 900, 0.42);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("wheel", onWheel);
    };
  }, []);

  useFrame((_, delta) => {
    if (!group.current) return;
    const hovering = document.body.dataset.sceneHover === "true";
    const baseSpeed = reducedMotion ? 0.015 : hovering ? 0.045 : 0.105;
    group.current.rotation.y += delta * (baseSpeed + scrollVelocity.current);
    group.current.rotation.x += (pointer.current.y * 0.09 - group.current.rotation.x) * 0.045;
    group.current.rotation.z += (-0.18 + pointer.current.x * 0.07 - group.current.rotation.z) * 0.04;
    group.current.position.x +=
      ((viewport.width > 8 ? 1.85 : 0.75) - group.current.position.x) * 0.04;
    group.current.position.y += ((viewport.width > 8 ? 0.1 : -0.05) - group.current.position.y) * 0.04;
    scrollVelocity.current *= 0.91;
  });

  const radius = viewport.width > 8 ? 3.15 : 2.25;
  const scale = viewport.width > 8 ? 1.08 : 0.72;

  return (
    <group ref={group} rotation={[0, 0, -0.18]} scale={scale}>
      {repeatedProjects.map((project, index) => (
        <ProjectPlane
          key={`${project.title}-${index}`}
          src={project.src}
          title={project.title}
          index={index}
          radius={radius}
          total={repeatedProjects.length}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}
