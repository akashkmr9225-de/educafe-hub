"use client";

import { useEffect, useRef, useState } from "react";

export function ThreeDHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglSupported, setWebglSupported] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!gl) {
      setWebglSupported(false);
      return;
    }
    setWebglSupported(true);

    let animationId: number;
    let scene: any;
    let camera: any;
    let renderer: any;
    let shapes: any[] = [];
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastTime = 0;

    const initThree = async () => {
      const ThreeModule = await import("three");

      scene = new ThreeModule.Scene();
      camera = new ThreeModule.PerspectiveCamera(50, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
      camera.position.z = 5;

      renderer = new ThreeModule.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);

      const colors = [0x0b3d2e, 0x0e6b54, 0xe07a2c];

      const geometries = [
        new ThreeModule.IcosahedronGeometry(0.6, 0),
        new ThreeModule.OctahedronGeometry(0.7, 0),
        new ThreeModule.TetrahedronGeometry(0.65, 0),
        new ThreeModule.DodecahedronGeometry(0.55, 0),
      ];

      shapes = geometries.map((geo, i) => {
        const mat = new ThreeModule.MeshPhysicalMaterial({
          color: colors[i % colors.length],
          metalness: 0.15,
          roughness: 0.6,
          clearcoat: 0.3,
          clearcoatRoughness: 0.2,
          transparent: true,
          opacity: 0.9,
        });
        const mesh = new ThreeModule.Mesh(geo, mat);
        mesh.position.set(
          (Math.random() - 0.5) * 3,
          (Math.random() - 0.5) * 3,
          (Math.random() - 0.5) * 2
        );
        mesh.rotation.set(Math.random(), Math.random(), Math.random());
        mesh.userData = {
          baseX: mesh.position.x,
          baseY: mesh.position.y,
          baseZ: mesh.position.z,
          rotSpeedX: (Math.random() - 0.5) * 0.002,
          rotSpeedY: (Math.random() - 0.5) * 0.003,
          floatSpeed: 0.5 + Math.random() * 0.5,
          floatOffset: Math.random() * Math.PI * 2,
        };
        scene.add(mesh);
        return mesh;
      });

      const ambient = new ThreeModule.AmbientLight(0xffffff, 0.6);
      scene.add(ambient);

      const dirLight = new ThreeModule.DirectionalLight(0xffffff, 0.8);
      dirLight.position.set(2, 4, 3);
      scene.add(dirLight);

      const rimLight = new ThreeModule.DirectionalLight(0xe07a2c, 0.3);
      rimLight.position.set(-2, -2, -2);
      scene.add(rimLight);

      const handleResize = () => {
        camera.aspect = canvas.clientWidth / canvas.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      };
      window.addEventListener("resize", handleResize);

      const handleMouseMove = (e: MouseEvent) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      };
      canvas.addEventListener("mousemove", handleMouseMove);

      const animate = (time: number) => {
        animationId = requestAnimationFrame(animate);
        const dt = prefersReduced ? 0 : (time - lastTime) * 0.001;
        lastTime = time;

        targetX += (mouseX - targetX) * 0.05;
        targetY += (mouseY - targetY) * 0.05;

        shapes.forEach((mesh, i) => {
          if (!prefersReduced) {
            mesh.rotation.x += mesh.userData.rotSpeedX;
            mesh.rotation.y += mesh.userData.rotSpeedY;

            mesh.position.y =
              mesh.userData.baseY + Math.sin(time * 0.001 * mesh.userData.floatSpeed + mesh.userData.floatOffset) * 0.15;
            mesh.position.x =
              mesh.userData.baseX + Math.cos(time * 0.001 * mesh.userData.floatSpeed + mesh.userData.floatOffset) * 0.1;
          }

          mesh.position.x += targetX * 0.15 * (i + 1) * 0.3;
          mesh.position.y += targetY * 0.15 * (i + 1) * 0.3;
        });

        camera.position.x += (targetX * 0.5 - camera.position.x) * 0.03;
        camera.position.y += (targetY * 0.5 - camera.position.y) * 0.03;
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
      };

      animate(0);
      setSceneReady(true);

      return () => {
        window.removeEventListener("resize", handleResize);
        canvas.removeEventListener("mousemove", handleMouseMove);
        cancelAnimationFrame(animationId);
        shapes.forEach((m) => {
          if (m.geometry) m.geometry.dispose();
          if (m.material) {
            const mat = m.material;
            if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
            else mat.dispose();
          }
        });
        renderer.dispose();
      };
    };

    initThree();
  }, []);

  if (!webglSupported) {
    return (
      <div
        className="hero-fallback"
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #0b3d2e 0%, #0e6b54 50%, #1a4d3a 100%)",
        }}
        aria-hidden="true"
      >
        <svg
          width="280"
          height="280"
          viewBox="0 0 280 280"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ opacity: 0.6 }}
        >
          <polygon points="140,20 260,90 260,190 140,260 20,190 20,90" stroke="#e07a2c" strokeWidth="2" fill="none" />
          <polygon points="140,50 230,100 230,180 140,230 50,180 50,100" stroke="#0e6b54" strokeWidth="1.5" fill="none" />
          <circle cx="140" cy="140" r="30" stroke="#e07a2c" strokeWidth="2" fill="none" />
        </svg>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="hero-canvas"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        display: sceneReady ? "block" : "none",
      }}
      aria-hidden="true"
    />
  );
}