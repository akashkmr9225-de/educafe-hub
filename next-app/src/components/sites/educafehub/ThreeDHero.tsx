"use client";

import { useEffect, useRef, useState } from "react";

export function ThreeDHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webglSupported, setWebglSupported] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [showCanvas, setShowCanvas] = useState(false);

  // Lazy init: only mount canvas when near viewport using native IntersectionObserver
  useEffect(() => {
    if (!canvasRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowCanvas(entry.isIntersecting);
      },
      { rootMargin: "0px 0px 200px 0" }
    );

    observer.observe(canvasRef.current);

    return () => {
      observer.disconnect();
    };
  }, []);

  // Three.js scene setup — runs when showCanvas changes to true
  useEffect(() => {
    if (!showCanvas || !canvasRef.current) return;

    import("three").then((THREE) => {
      const canvas = canvasRef.current!;
      const preferReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // EduCafe brand colors
      const ACCENT = new THREE.Color(0x0b6e5d);   
      const HERO_A = new THREE.Color(0x0a4a3e);   
      const HERO_B = new THREE.Color(0x0d6e5b);    
      const SAFFRON = new THREE.Color(0xcf4307);   
      const BACKGROUND = new THREE.Color(0x082c22);

      // WebGL context check
      const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
      if (!gl) {
        setWebglSupported(false);
        setSceneReady(true);
        return;
      }
      setWebglSupported(true);

      // Initialize scene
      const scene = new THREE.Scene();
      scene.background = BACKGROUND;
      scene.fog = new THREE.Fog(BACKGROUND, 10, 50);

      const camera = new THREE.PerspectiveCamera(
        50,
        canvas.clientWidth / canvas.clientHeight,
        0.1,
        100
      );
      camera.position.z = 6;

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(BACKGROUND, 1);
      renderer.shadowMap.enabled = true;

      // Soft studio lighting
      const fillLight = new THREE.AmbientLight(0xffffff, 0.3);
      scene.add(fillLight);

      const keyLight = new THREE.RectAreaLight(0xffffff, 0.4, 4, 4);
      keyLight.position.set(3, 4, 4);
      keyLight.rotation.x = -0.3;
      keyLight.color = HERO_A;
      scene.add(keyLight);

      const fillLight2 = new THREE.RectAreaLight(0xffffff, 0.2, 4, 4);
      fillLight2.position.set(-3, 4, 4);
      fillLight2.rotation.x = -0.3;
      fillLight2.color = HERO_B;
      scene.add(fillLight2);

      const rimLight = new THREE.RectAreaLight(SAFFRON, 0.15, 3, 3);
      rimLight.position.set(0, -3, 5);
      rimLight.rotation.x = 0.5;
      scene.add(rimLight);

      // 3D Document element
      const documentGeom = new THREE.PlaneGeometry(2.2, 1.3, 32, 32);
      const documentMat = new THREE.MeshPhysicalMaterial({
        color: HERO_A,
        metalness: 0.2,
        roughness: 0.4,
        clearcoat: 0.5,
        clearcoatRoughness: 0.1,
        transmission: 0.3,
        thickness: 0.01,
        side: THREE.DoubleSide,
      });
      const documentMesh = new THREE.Mesh(documentGeom, documentMat);
      documentMesh.position.set(0, 0.2, 0);
      documentMesh.receiveShadow = true;
      documentMesh.castShadow = true;
      scene.add(documentMesh);

      // Title plane
      const titleGeom = new THREE.PlaneGeometry(1.8, 0.4, 32, 32);
      const titleMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        metalness: 0,
        roughness: 0.8,
        transparent: true,
        opacity: 0.95,
      });
      const titleMesh = new THREE.Mesh(titleGeom, titleMat);
      titleMesh.position.set(0, 0.8, 0.1);
      titleMesh.rotation.x = -0.1;
      scene.add(titleMesh);

      // Floating cards
      const cardColors = [ACCENT, HERO_B, SAFFRON];
      const cards: any[] = [];

      for (let i = 0; i < 4; i++) {
        const cardGeom = new THREE.PlaneGeometry(0.5 + Math.random() * 0.3, 0.35 + Math.random() * 0.25);
        const cardMat = new THREE.MeshPhysicalMaterial({
          color: cardColors[i % cardColors.length],
          metalness: 0.1,
          roughness: 0.6,
          transparent: true,
          opacity: 0.7,
        });
        const card = new THREE.Mesh(cardGeom, cardMat);
        card.position.set(
          (Math.random() - 0.5) * 1.5,
          (Math.random() - 0.5) * 1.2,
          -0.5 - Math.random() * 0.5
        );
        card.rotation.z = (Math.random() - 0.5) * 0.3;
        card.userData = {
          baseX: card.position.x,
          baseY: card.position.y,
          driftSpeed: 0.001 + Math.random() * 0.002,
        };
        cards.push(card);
        scene.add(card);
      }

      // Resize handler
      const handleResize = () => {
        camera.aspect = canvas.clientWidth / canvas.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
      };
      window.addEventListener("resize", handleResize);

      // Mouse interaction
      let mouseX = 0, mouseY = 0;
      const handleMouseMove = (e: MouseEvent) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      };
      canvas.addEventListener("mousemove", handleMouseMove);

      // Animation
      let lastTime = 0, targetX = 0, targetY = 0;
      const animate = (time: number) => {
        requestAnimationFrame(animate);
        if (!preferReduced) {
          targetX += (mouseX - targetX) * 0.03;
          targetY += (mouseY - targetY) * 0.03;
          camera.position.x += (targetX * 0.4 - camera.position.x) * 0.05;
          camera.position.y += (targetY * 0.4 - camera.position.y) * 0.05;
          camera.lookAt(0, 0, 0);
          documentMesh.rotation.y += 0.001;
          documentMesh.rotation.x += 0.0005;
          titleMesh.rotation.y += 0.002;
          cards.forEach((card: any, i: number) => {
            card.position.y = card.userData.baseY + Math.sin(time * 0.001 * card.userData.driftSpeed + i) * 0.1;
            card.position.x = card.userData.baseX + Math.cos(time * 0.001 * (i + 1)) * 0.08;
          });
        }
        renderer.render(scene, camera);
      };
      requestAnimationFrame(animate);
      setSceneReady(true);

      return () => {
        window.removeEventListener("resize", handleResize);
        canvas.removeEventListener("mousemove", handleMouseMove);
        if (documentMesh.geometry) documentMesh.geometry.dispose();
        if (documentMesh.material) documentMesh.material.dispose();
        if (titleMesh.geometry) titleMesh.geometry.dispose();
        if (titleMesh.material) titleMesh.material.dispose();
        cards.forEach((c) => {
          if (c.geometry) c.geometry.dispose();
          if (c.material) c.material.dispose();
        });
        renderer.dispose();
      };
    });
  }, [showCanvas]);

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
          background: "var(--accent)",
        }}
        aria-hidden="true"
      >
        <div style={{ textAlign: "center", color: "white" }}>
          <h2 style={{ fontSize: 24, fontWeight: 600, margin: "0 0 8px" }}>EduCafe Hub</h2>
          <p style={{ fontSize: 14, opacity: 0.8, margin: "0" }}>Educational tools and resources</p>
        </div>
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