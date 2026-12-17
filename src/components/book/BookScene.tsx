"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  createCoverTexture,
  createSpineTexture,
  createBackCoverTexture,
  createPageEdgesTexture,
} from "./bookTextures";
import { createLeftPageTexture, createRightPageTexture } from "./pageTextures";
import { useBook } from "@/context/BookContext";

export default function BookScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const {
    isBookOpen,
    openBook,
    currentSpread,
    setCoverReady,
    setSpreadBounds,
  } = useBook();

  const isBookOpenRef = useRef(isBookOpen);
  isBookOpenRef.current = isBookOpen;

  const currentSpreadRef = useRef(currentSpread);
  currentSpreadRef.current = currentSpread;

  const openBookRef = useRef(openBook);
  openBookRef.current = openBook;

  const setCoverReadyRef = useRef(setCoverReady);
  setCoverReadyRef.current = setCoverReady;

  const setSpreadBoundsRef = useRef(setSpreadBounds);
  setSpreadBoundsRef.current = setSpreadBounds;

  const onBookOpenChangeRef = useRef<((open: boolean) => void) | null>(null);

  useEffect(() => {
    onBookOpenChangeRef.current?.(isBookOpen);
  }, [isBookOpen]);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const isMobile =
      typeof window !== "undefined" &&
      (window.innerWidth < 768 ||
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        ));

    // 1. Scene, Camera, Renderer, Clock
    const clock = new THREE.Clock();
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#111112");

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    const FOV_DEG = 34;
    const camera = new THREE.PerspectiveCamera(FOV_DEG, width / height, 0.1, 60);
    camera.position.set(0, 0.35, isMobile ? 8.6 : 7.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: false,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.LinearToneMapping;
    renderer.toneMappingExposure = 1.0;

    container.appendChild(renderer.domElement);

    // 2. Studio Lighting
    const ambientLight = new THREE.AmbientLight("#FFFDF7", 0.95);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight("#FFF9F0", 1.5);
    keyLight.position.set(4.2, 7.5, 5.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = isMobile ? 1024 : 2048;
    keyLight.shadow.mapSize.height = isMobile ? 1024 : 2048;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 24;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -6;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight("#EAE5DA", 0.55);
    fillLight.position.set(-4.5, 3.2, 3.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight("#FAF6EE", 0.35);
    rimLight.position.set(0, 6, -3.5);
    scene.add(rimLight);

    // 3. 3D Architectural Checkered Wall & Floor (Black & Off-White Beveled Tiles)
    const wallGroup = new THREE.Group();
    scene.add(wallGroup);

    const tilePitch = 1.225; // Matches 2x2 tile unit = 2.45
    const tileFace = tilePitch - 0.032; // Subtle architectural grout seam
    const wallZ = -3.0;
    const floorY = -2.6;

    // Dark recessed grout backing planes behind wall & floor
    const groutMat = new THREE.MeshStandardMaterial({
      color: "#0A0A0C",
      roughness: 0.95,
      metalness: 0.02,
    });
    const wallBackingGeom = new THREE.PlaneGeometry(42, 18);
    const wallBackingMesh = new THREE.Mesh(wallBackingGeom, groutMat);
    wallBackingMesh.position.set(0, floorY + 9, wallZ - 0.02);
    wallBackingMesh.receiveShadow = true;
    wallGroup.add(wallBackingMesh);

    const floorBackingGeom = new THREE.PlaneGeometry(42, 16);
    const floorBackingMesh = new THREE.Mesh(floorBackingGeom, groutMat);
    floorBackingMesh.rotation.x = -Math.PI / 2;
    floorBackingMesh.position.set(0, floorY - 0.02, wallZ + 8);
    floorBackingMesh.receiveShadow = true;
    wallGroup.add(floorBackingMesh);

    // Beveled 3D square tile geometry
    const halfFace = tileFace / 2 - 0.022;
    const tileShape = new THREE.Shape();
    tileShape.moveTo(-halfFace, -halfFace);
    tileShape.lineTo(halfFace, -halfFace);
    tileShape.lineTo(halfFace, halfFace);
    tileShape.lineTo(-halfFace, halfFace);
    tileShape.closePath();

    const tileGeom = new THREE.ExtrudeGeometry(tileShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.022,
      bevelSegments: 2,
    });

    const darkTileMat = new THREE.MeshStandardMaterial({
      color: "#141416",
      roughness: 0.78,
      metalness: 0.05,
    });

    const lightTileMat = new THREE.MeshStandardMaterial({
      color: "#ECE7DC",
      roughness: 0.82,
      metalness: 0.02,
    });

    const cols = 30; // Even count keeps centered grid symmetry
    const wallRows = 12;
    const floorRows = 11;
    const startX = -(cols / 2) * tilePitch + tilePitch / 2;

    const darkMatrices: THREE.Matrix4[] = [];
    const lightMatrices: THREE.Matrix4[] = [];
    const dummy = new THREE.Object3D();

    // Wall tiles (vertical 3D wall rising from floorY at wallZ)
    for (let r = 0; r < wallRows; r++) {
      const y = floorY + tilePitch / 2 + r * tilePitch;
      for (let c = 0; c < cols; c++) {
        const x = startX + c * tilePitch;
        const isLight = (r + c) % 2 === 1;
        // Subtle 3D relief: off-white tiles sit slightly proud of dark tiles
        const reliefZ = isLight ? 0.055 : 0.0;
        dummy.position.set(x, y, wallZ + reliefZ);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        if (isLight) {
          lightMatrices.push(dummy.matrix.clone());
        } else {
          darkMatrices.push(dummy.matrix.clone());
        }
      }
    }

    // Floor tiles (extending forward from wallZ at floorY, matching wall pattern seamlessly)
    for (let r = 0; r < floorRows; r++) {
      const z = wallZ + tilePitch / 2 + r * tilePitch;
      for (let c = 0; c < cols; c++) {
        const x = startX + c * tilePitch;
        const isLight = (r + c) % 2 === 0;
        const reliefY = isLight ? 0.04 : 0.0;
        dummy.position.set(x, floorY + reliefY, z);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        if (isLight) {
          lightMatrices.push(dummy.matrix.clone());
        } else {
          darkMatrices.push(dummy.matrix.clone());
        }
      }
    }

    const darkTilesMesh = new THREE.InstancedMesh(tileGeom, darkTileMat, darkMatrices.length);
    darkTilesMesh.castShadow = true;
    darkTilesMesh.receiveShadow = true;
    darkMatrices.forEach((m, idx) => darkTilesMesh.setMatrixAt(idx, m));
    darkTilesMesh.instanceMatrix.needsUpdate = true;
    wallGroup.add(darkTilesMesh);

    const lightTilesMesh = new THREE.InstancedMesh(tileGeom, lightTileMat, lightMatrices.length);
    lightTilesMesh.castShadow = true;
    lightTilesMesh.receiveShadow = true;
    lightMatrices.forEach((m, idx) => lightTilesMesh.setMatrixAt(idx, m));
    lightTilesMesh.instanceMatrix.needsUpdate = true;
    wallGroup.add(lightTilesMesh);

    // 4. 3D Hardcover Book (Burnt Orange with Realistic Overhang & Paper Edges)
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0, 0.38, 0);
    scene.add(bookGroup);

    const coverWidth = 2.12;
    const coverHeight = 3.12;
    const bookThickness = 0.44;
    const coverThickness = 0.038;

    const pageOverhang = 0.045;
    const pageWidth = coverWidth - pageOverhang;
    const pageHeight = coverHeight - pageOverhang * 2;
    const pagesThickness = bookThickness - coverThickness * 2;

    const coverTex = createCoverTexture();
    const spineTex = createSpineTexture();
    const backCoverTex = createBackCoverTexture();
    const pagesTex = createPageEdgesTexture();

    const neutralWhite = new THREE.Color("#FFFFFF");
    const paperWarm = new THREE.Color("#E5DDD0");
    const rimLeatherColor = new THREE.Color("#D64F14");

    const frontCoverMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      color: neutralWhite,
      roughness: 0.65,
      metalness: 0.02,
    });

    const endpaperMat = new THREE.MeshStandardMaterial({
      color: paperWarm,
      roughness: 0.85,
      metalness: 0.01,
    });

    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTex,
      color: neutralWhite,
      roughness: 0.68,
      metalness: 0.02,
    });

    const backCoverMat = new THREE.MeshStandardMaterial({
      map: backCoverTex,
      color: neutralWhite,
      roughness: 0.65,
      metalness: 0.02,
    });

    const pageEdgesMat = new THREE.MeshStandardMaterial({
      map: pagesTex,
      roughness: 0.88,
      metalness: 0.01,
    });

    const coverRimMat = new THREE.MeshStandardMaterial({
      color: rimLeatherColor,
      roughness: 0.68,
      metalness: 0.02,
    });

    // 4a. Back Cover Board
    const backCoverGeom = new THREE.BoxGeometry(coverWidth, coverHeight, coverThickness);
    const backCoverMesh = new THREE.Mesh(backCoverGeom, [
      coverRimMat,
      coverRimMat,
      coverRimMat,
      coverRimMat,
      endpaperMat,
      backCoverMat,
    ]);
    backCoverMesh.position.set(0, 0, -bookThickness / 2 + coverThickness / 2);
    backCoverMesh.castShadow = true;
    backCoverMesh.receiveShadow = true;
    bookGroup.add(backCoverMesh);

    // 4b. Spine
    const spineGeom = new THREE.BoxGeometry(coverThickness * 1.15, coverHeight, bookThickness);
    const spineMesh = new THREE.Mesh(spineGeom, [
      coverRimMat,
      spineMat,
      coverRimMat,
      coverRimMat,
      coverRimMat,
      coverRimMat,
    ]);
    spineMesh.position.set(-coverWidth / 2 + coverThickness / 2, 0, 0);
    spineMesh.castShadow = true;
    spineMesh.receiveShadow = true;
    bookGroup.add(spineMesh);

    // 4c. Realistic Pages Block
    const pagesGeom = new THREE.BoxGeometry(pageWidth, pageHeight, pagesThickness);
    const pagesMesh = new THREE.Mesh(pagesGeom, [
      pageEdgesMat,
      coverRimMat,
      pageEdgesMat,
      pageEdgesMat,
      endpaperMat,
      endpaperMat,
    ]);
    pagesMesh.position.set(-coverWidth / 2 + pageWidth / 2, 0, 0);
    pagesMesh.castShadow = true;
    pagesMesh.receiveShadow = true;
    bookGroup.add(pagesMesh);

    // 4d. Front Cover Board (Hinged along left spine edge)
    const frontCoverPivot = new THREE.Group();
    frontCoverPivot.position.set(-coverWidth / 2, 0, bookThickness / 2 - coverThickness / 2);
    bookGroup.add(frontCoverPivot);

    const frontCoverGeom = new THREE.BoxGeometry(coverWidth, coverHeight, coverThickness);
    const frontCoverMesh = new THREE.Mesh(frontCoverGeom, [
      coverRimMat,
      coverRimMat,
      coverRimMat,
      coverRimMat,
      frontCoverMat,
      endpaperMat,
    ]);
    frontCoverMesh.position.set(coverWidth / 2, 0, 0);
    frontCoverMesh.castShadow = true;
    frontCoverMesh.receiveShadow = true;
    frontCoverPivot.add(frontCoverMesh);

    // 4e. Headband Detail
    const headbandMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#FFFFFF"),
      roughness: 0.9,
    });
    const headbandGeom = new THREE.CylinderGeometry(0.04, 0.04, pagesThickness * 0.9, 12);
    headbandGeom.rotateX(Math.PI / 2);
    const topHeadband = new THREE.Mesh(headbandGeom, headbandMat);
    topHeadband.position.set(-coverWidth / 2 + 0.12, pageHeight / 2, 0);
    bookGroup.add(topHeadband);

    // 4f. Initial Endpaper/Spread Surfaces visible while the 3D cover swings open
    const leftPageGeom = new THREE.PlaneGeometry(pageWidth, pageHeight);
    const rightPageGeom = new THREE.PlaneGeometry(pageWidth, pageHeight);

    let initialLeftTex = createLeftPageTexture(currentSpreadRef.current);
    let initialRightTex = createRightPageTexture(currentSpreadRef.current);

    const leftPageMat = new THREE.MeshBasicMaterial({
      map: initialLeftTex,
      side: THREE.DoubleSide,
      toneMapped: false,
    });

    const rightPageMat = new THREE.MeshBasicMaterial({
      map: initialRightTex,
      side: THREE.DoubleSide,
      toneMapped: false,
    });

    const rightPageMesh = new THREE.Mesh(rightPageGeom, rightPageMat);
    rightPageMesh.position.set(0, 0, pagesThickness / 2 + 0.003);
    pagesMesh.add(rightPageMesh);

    const leftPageMesh = new THREE.Mesh(leftPageGeom, leftPageMat);
    leftPageMesh.position.set(pageWidth / 2, 0, -coverThickness / 2 - 0.003);
    leftPageMesh.rotation.y = Math.PI;
    frontCoverPivot.add(leftPageMesh);

    // Re-render cover and initial reveal textures once web fonts finish downloading
    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(() => {
        const newCover = createCoverTexture();
        if (newCover) {
          frontCoverMat.map?.dispose();
          frontCoverMat.map = newCover;
          frontCoverMat.needsUpdate = true;
        }

        const newBack = createBackCoverTexture();
        if (newBack) {
          backCoverMat.map?.dispose();
          backCoverMat.map = newBack;
          backCoverMat.needsUpdate = true;
        }

        const refreshedL = createLeftPageTexture(currentSpreadRef.current);
        const refreshedR = createRightPageTexture(currentSpreadRef.current);
        if (refreshedL) {
          initialLeftTex?.dispose();
          initialLeftTex = refreshedL;
          leftPageMat.map = refreshedL;
          leftPageMat.needsUpdate = true;
        }
        if (refreshedR) {
          initialRightTex?.dispose();
          initialRightTex = refreshedR;
          rightPageMat.map = refreshedR;
          rightPageMat.needsUpdate = true;
        }
      });
    }

    // 4g. Soft Floor Contact Shadow
    const shadowGeom = new THREE.PlaneGeometry(2.8, 3.8);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: "#000000",
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const floorShadow = new THREE.Mesh(shadowGeom, shadowMat);
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.set(0, -2.43, 0.3);
    scene.add(floorShadow);

    // Screen-space projection for aligning the HTMLFlipBook interior inside the open 3D hardcover
    const openBookTargetY = 0.02;
    const openBookTargetZ = 0.35;
    const pageSurfaceZ = openBookTargetZ + pagesThickness / 2 + 0.004;
    const halfFovRad = THREE.MathUtils.degToRad(FOV_DEG / 2);

    const getOpenCameraDist = (aspect: number) => {
      const portrait = aspect < 0.85;
      return portrait
        ? Math.max(7.45, 3.88 / aspect + 0.54)
        : Math.max(6.95, 7.88 / aspect + 0.54);
    };

    const computeSpreadBounds = (w: number, h: number) => {
      const aspect = w / Math.max(1, h);
      const portrait = aspect < 0.85;
      const idealDist = getOpenCameraDist(aspect);
      const d = idealDist - pageSurfaceZ;
      const visibleWorldHeight = 2 * d * Math.tan(halfFovRad);
      const pxPerUnit = h / visibleWorldHeight;
      const pagePxW = pageWidth * pxPerUnit;
      const pagePxH = pageHeight * pxPerUnit;
      const totalW = portrait ? pagePxW : pagePxW * 2;
      return {
        left: (w - totalW) / 2,
        top: (h - pagePxH) / 2,
        width: totalW,
        height: pagePxH,
        isPortrait: portrait,
      };
    };

    // Push initial bounds
    setSpreadBoundsRef.current(computeSpreadBounds(width, height));

    // Cover-opening completion tracking
    let coverReadyEmitted = false;
    let coverReadyFallbackTimer: number | null = null;

    onBookOpenChangeRef.current = (open: boolean) => {
      if (coverReadyFallbackTimer !== null) {
        window.clearTimeout(coverReadyFallbackTimer);
        coverReadyFallbackTimer = null;
      }

      if (open) {
        coverReadyEmitted = false;
        isDragging = false;
        document.body.style.cursor = "default";

        // Update 3D inner pages to match whatever spread we are opening to
        const targetL = createLeftPageTexture(currentSpreadRef.current);
        const targetR = createRightPageTexture(currentSpreadRef.current);
        if (targetL) {
          initialLeftTex?.dispose();
          initialLeftTex = targetL;
          leftPageMat.map = targetL;
          leftPageMat.needsUpdate = true;
        }
        if (targetR) {
          initialRightTex?.dispose();
          initialRightTex = targetR;
          rightPageMat.map = targetR;
          rightPageMat.needsUpdate = true;
        }

        // Normalize drag rotation to shortest angle so cover settles cleanly
        dragRotY = Math.atan2(Math.sin(dragRotY), Math.cos(dragRotY));
        setSpreadBoundsRef.current(computeSpreadBounds(width, height));

        // Safety fallback so HTMLFlipBook always appears even on slow devices
        coverReadyFallbackTimer = window.setTimeout(() => {
          if (isBookOpenRef.current && !coverReadyEmitted) {
            coverReadyEmitted = true;
            setCoverReadyRef.current(true);
          }
        }, 520);
      } else {
        coverReadyEmitted = false;
        dragRotY = -0.15;
        dragRotX = 0.08;
      }
    };

    // 5. 360-Degree Interactive Drag & Orbit Rotation (Active ONLY when book is closed)
    let isDragging = false;
    let hasDragged = false;
    const previousPointer = { x: 0, y: 0 };
    const startPointer = { x: 0, y: 0 };

    let dragRotY = -0.15;
    let dragRotX = 0.08;
    let rotVelocityY = 0;
    let rotVelocityX = 0;

    const mouseParallax = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const interactiveMeshes = [frontCoverMesh, pagesMesh, backCoverMesh, spineMesh];

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      if (isBookOpenRef.current) return;
      isDragging = true;
      hasDragged = false;
      const clientX =
        "touches" in e && e.touches.length > 0 ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const clientY =
        "touches" in e && e.touches.length > 0 ? e.touches[0].clientY : (e as MouseEvent).clientY;

      previousPointer.x = clientX;
      previousPointer.y = clientY;
      startPointer.x = clientX;
      startPointer.y = clientY;
      rotVelocityY = 0;
      rotVelocityX = 0;
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      if (isBookOpenRef.current) return;
      const clientX =
        "touches" in e && e.touches.length > 0 ? e.touches[0].clientX : (e as MouseEvent).clientX;
      const clientY =
        "touches" in e && e.touches.length > 0 ? e.touches[0].clientY : (e as MouseEvent).clientY;

      if (isDragging) {
        const deltaX = clientX - previousPointer.x;
        const deltaY = clientY - previousPointer.y;

        if (Math.hypot(clientX - startPointer.x, clientY - startPointer.y) > 6) {
          hasDragged = true;
        }

        dragRotY += deltaX * 0.012;
        rotVelocityY = deltaX * 0.012;
        dragRotX = THREE.MathUtils.clamp(dragRotX + deltaY * 0.008, -0.65, 0.65);
        rotVelocityX = deltaY * 0.008;

        previousPointer.x = clientX;
        previousPointer.y = clientY;
      } else {
        mouseParallax.targetX = (clientX / window.innerWidth) * 2 - 1;
        mouseParallax.targetY = -(clientY / window.innerHeight) * 2 + 1;

        pointer.x = mouseParallax.targetX;
        pointer.y = mouseParallax.targetY;
        raycaster.setFromCamera(pointer, camera);

        const intersects = raycaster.intersectObjects(interactiveMeshes, true);
        document.body.style.cursor = intersects.length > 0 ? "grab" : "default";
      }
    };

    const onPointerUp = (e: MouseEvent | TouchEvent) => {
      if (isBookOpenRef.current) {
        isDragging = false;
        return;
      }
      if (!isDragging) return;
      isDragging = false;

      if (!hasDragged) {
        const clientX =
          "changedTouches" in e && e.changedTouches.length > 0
            ? e.changedTouches[0].clientX
            : (e as MouseEvent).clientX;
        const clientY =
          "changedTouches" in e && e.changedTouches.length > 0
            ? e.changedTouches[0].clientY
            : (e as MouseEvent).clientY;

        pointer.x = (clientX / window.innerWidth) * 2 - 1;
        pointer.y = -(clientY / window.innerHeight) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        const intersects = raycaster.intersectObjects(interactiveMeshes, true);
        if (intersects.length > 0) {
          openBookRef.current();
        }
      }
    };

    const onTouchCancel = () => {
      isDragging = false;
    };

    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("mousemove", onPointerMove, { passive: true });
    window.addEventListener("mouseup", onPointerUp);

    window.addEventListener("touchstart", onPointerDown, { passive: true });
    window.addEventListener("touchmove", onPointerMove, { passive: true });
    window.addEventListener("touchend", onPointerUp);
    window.addEventListener("touchcancel", onTouchCancel);

    // 6. Resize Handler
    const onResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      setSpreadBoundsRef.current(computeSpreadBounds(width, height));
    };

    window.addEventListener("resize", onResize);

    // 7. Animation Loop (Mounts once; outer hardcover stays open during interior page flips)
    let animationFrameId: number;
    let prevElapsed = 0;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const delta = Math.min(0.05, Math.max(0.001, elapsed - prevElapsed));
      prevElapsed = elapsed;
      const damp = (speed: number) => 1 - Math.exp(-speed * delta);
      const open = isBookOpenRef.current;

      if (!open) {
        if (!isDragging) {
          dragRotY += rotVelocityY;
          dragRotX = THREE.MathUtils.clamp(dragRotX + rotVelocityX, -0.65, 0.65);
          rotVelocityY *= 0.92;
          rotVelocityX *= 0.92;
        }

        mouseParallax.x = THREE.MathUtils.lerp(mouseParallax.x, mouseParallax.targetX, damp(4.0));
        mouseParallax.y = THREE.MathUtils.lerp(mouseParallax.y, mouseParallax.targetY, damp(4.0));

        const floatY = 0.38 + Math.sin(elapsed * 1.5) * 0.07;
        bookGroup.position.y = THREE.MathUtils.lerp(bookGroup.position.y, floatY, damp(5.2));
        bookGroup.position.x = THREE.MathUtils.lerp(bookGroup.position.x, 0, damp(5.2));
        bookGroup.position.z = THREE.MathUtils.lerp(bookGroup.position.z, 0, damp(5.2));

        const closedDist = camera.aspect < 1.0 ? Math.max(8.6, 4.3 / camera.aspect) : 7.8;
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, closedDist, damp(5.2));
        camera.position.y = THREE.MathUtils.lerp(
          camera.position.y,
          0.35 + (isDragging ? 0 : mouseParallax.y * 0.14),
          damp(5.2)
        );
        camera.position.x = THREE.MathUtils.lerp(
          camera.position.x,
          isDragging ? 0 : mouseParallax.x * 0.24,
          damp(5.2)
        );

        const finalRotY = dragRotY + (isDragging ? 0 : mouseParallax.x * 0.15);
        const finalRotX = dragRotX - (isDragging ? 0 : mouseParallax.y * 0.1);
        const finalRotZ = isDragging ? 0 : -mouseParallax.x * 0.04;

        bookGroup.rotation.y = THREE.MathUtils.lerp(bookGroup.rotation.y, finalRotY, damp(7.5));
        bookGroup.rotation.x = THREE.MathUtils.lerp(bookGroup.rotation.x, finalRotX, damp(7.5));
        bookGroup.rotation.z = THREE.MathUtils.lerp(bookGroup.rotation.z, finalRotZ, damp(7.5));

        frontCoverPivot.rotation.y = THREE.MathUtils.lerp(frontCoverPivot.rotation.y, 0, damp(6.8));

        floorShadow.position.x = bookGroup.position.x * 0.5;
        floorShadow.rotation.z = bookGroup.rotation.y * 0.2;
      } else {
        const isPortraitLayout = camera.aspect < 0.85;
        const targetBookX = isPortraitLayout ? pageOverhang / 2 : coverWidth / 2;
        const idealDist = getOpenCameraDist(camera.aspect);

        bookGroup.position.y = THREE.MathUtils.lerp(bookGroup.position.y, openBookTargetY, damp(8.2));
        bookGroup.position.x = THREE.MathUtils.lerp(bookGroup.position.x, targetBookX, damp(8.2));
        bookGroup.position.z = THREE.MathUtils.lerp(bookGroup.position.z, openBookTargetZ, damp(8.2));

        camera.position.z = THREE.MathUtils.lerp(camera.position.z, idealDist, damp(8.2));
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, openBookTargetY, damp(8.2));
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, damp(9.5));

        // Keep open hardcover straight-on to frame the interactive HTML pages cleanly
        bookGroup.rotation.y = THREE.MathUtils.lerp(bookGroup.rotation.y, 0, damp(9.5));
        bookGroup.rotation.x = THREE.MathUtils.lerp(bookGroup.rotation.x, 0, damp(9.5));
        bookGroup.rotation.z = THREE.MathUtils.lerp(bookGroup.rotation.z, 0, damp(9.5));

        // Swing front cover open once and remain open
        frontCoverPivot.rotation.y = THREE.MathUtils.lerp(
          frontCoverPivot.rotation.y,
          -Math.PI,
          damp(8.0)
        );

        floorShadow.position.x = THREE.MathUtils.lerp(floorShadow.position.x, 0, damp(6.5));
        floorShadow.rotation.z = THREE.MathUtils.lerp(floorShadow.rotation.z, 0, damp(6.5));

        if (
          !coverReadyEmitted &&
          frontCoverPivot.rotation.y <= -Math.PI * 0.90 &&
          Math.abs(camera.position.z - idealDist) < 0.28 &&
          Math.abs(camera.position.x) < 0.06 &&
          Math.abs(bookGroup.rotation.y) < 0.05
        ) {
          coverReadyEmitted = true;
          if (coverReadyFallbackTimer !== null) {
            window.clearTimeout(coverReadyFallbackTimer);
            coverReadyFallbackTimer = null;
          }
          setCoverReadyRef.current(true);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (coverReadyFallbackTimer !== null) {
        window.clearTimeout(coverReadyFallbackTimer);
      }
      onBookOpenChangeRef.current = null;
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("mouseup", onPointerUp);
      window.removeEventListener("touchstart", onPointerDown);
      window.removeEventListener("touchmove", onPointerMove);
      window.removeEventListener("touchend", onPointerUp);
      window.removeEventListener("touchcancel", onTouchCancel);
      window.removeEventListener("resize", onResize);
      document.body.style.cursor = "default";

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      wallBackingGeom.dispose();
      floorBackingGeom.dispose();
      groutMat.dispose();
      tileGeom.dispose();
      darkTileMat.dispose();
      lightTileMat.dispose();
      darkTilesMesh.dispose();
      lightTilesMesh.dispose();

      coverTex?.dispose();
      spineTex?.dispose();
      backCoverTex?.dispose();
      pagesTex?.dispose();

      frontCoverMat.dispose();
      endpaperMat.dispose();
      spineMat.dispose();
      backCoverMat.dispose();
      pageEdgesMat.dispose();
      coverRimMat.dispose();

      backCoverGeom.dispose();
      spineGeom.dispose();
      pagesGeom.dispose();
      frontCoverGeom.dispose();
      headbandGeom.dispose();
      headbandMat.dispose();
      leftPageGeom.dispose();
      leftPageMat.dispose();
      rightPageGeom.dispose();
      rightPageMat.dispose();
      shadowGeom.dispose();
      shadowMat.dispose();
      initialLeftTex?.dispose();
      initialRightTex?.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full pointer-events-auto touch-none"
    />
  );
}
