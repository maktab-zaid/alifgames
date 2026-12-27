import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { AdventureCollectibleItem, AdventureLevelConfig } from '../../data/harfAdventureLevels';
import { playFootstepSfx, playJumpSfx, playLandSfx } from '../../services/sfxService';

export type PowerUpType = 'knowledge_stone' | 'qalam' | 'shield';

export interface WorldEntity {
  uid: number;
  kind: 'item' | 'powerup';
  item?: AdventureCollectibleItem;
  powerUp?: PowerUpType;
  lane: 0 | 1 | 2;
  worldZ: number; // negative Z forward in Three.js world space
  collected: boolean;
}

interface HarfAdventure3DCanvasProps {
  levelConfig: AdventureLevelConfig;
  currentTarget: AdventureCollectibleItem;
  speedUnitsPerSec: number;
  rowSpacing: number;
  distractorChance: number;
  powerUpChance: number;
  paused: boolean;
  sfxEnabled: boolean;
  sfxVolume: number;
  hasShield: boolean;
  onCollectItem: (item: AdventureCollectibleItem) => void;
  onCollectPowerUp: (powerUp: PowerUpType) => void;
}

const LANE_X = [-2.2, 0, 2.2] as const;

function createTextCardTexture(
  text: string,
  bgTop: string,
  bgBottom: string,
  borderColor: string,
  textColor: string,
  isHighlight = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.roundRect(14, 14, 228, 228, 42);
  ctx.fill();

  ctx.lineWidth = isHighlight ? 14 : 10;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.font = 'bold 124px "Noto Naskh Arabic", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 136);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export const HarfAdventure3DCanvas: React.FC<HarfAdventure3DCanvasProps> = ({
  levelConfig,
  currentTarget,
  speedUnitsPerSec,
  rowSpacing,
  distractorChance,
  powerUpChance,
  paused,
  sfxEnabled,
  sfxVolume,
  hasShield,
  onCollectItem,
  onCollectPowerUp,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const laneRef = useRef<0 | 1 | 2>(1);
  const jumpVelRef = useRef(0);
  const jumpYRef = useRef(0);
  const wasInAirRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  // Keep latest callbacks/props in refs so the 3D render loop never restarts unnecessarily
  const targetRef = useRef(currentTarget);
  const pausedRef = useRef(paused);
  const sfxEnabledRef = useRef(sfxEnabled);
  const sfxVolumeRef = useRef(sfxVolume);
  const hasShieldRef = useRef(hasShield);
  const onCollectItemRef = useRef(onCollectItem);
  const onCollectPowerUpRef = useRef(onCollectPowerUp);

  useEffect(() => {
    targetRef.current = currentTarget;
  }, [currentTarget]);
  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);
  useEffect(() => {
    sfxEnabledRef.current = sfxEnabled;
  }, [sfxEnabled]);
  useEffect(() => {
    sfxVolumeRef.current = sfxVolume;
  }, [sfxVolume]);
  useEffect(() => {
    hasShieldRef.current = hasShield;
  }, [hasShield]);
  useEffect(() => {
    onCollectItemRef.current = onCollectItem;
  }, [onCollectItem]);
  useEffect(() => {
    onCollectPowerUpRef.current = onCollectPowerUp;
  }, [onCollectPowerUp]);

  const moveLeft = () => {
    laneRef.current = laneRef.current > 0 ? ((laneRef.current - 1) as 0 | 1 | 2) : 0;
  };
  const moveRight = () => {
    laneRef.current = laneRef.current < 2 ? ((laneRef.current + 1) as 0 | 1 | 2) : 2;
  };
  const triggerJump = (big = false) => {
    if (jumpYRef.current <= 0.05 && !pausedRef.current) {
      jumpVelRef.current = big ? 11.2 : 8.8;
      playJumpSfx(sfxEnabledRef.current, sfxVolumeRef.current);
    }
  };

  // Desktop keyboard controls (Left, Right, Jump — NO Down control)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (pausedRef.current) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        moveLeft();
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        moveRight();
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        e.preventDefault();
        triggerJump(e.key === ' ');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 310;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = false;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyColors: Record<'book' | 'garden' | 'oasis', number> = {
      book: 0xdbeafe,
      garden: 0xd1fae5,
      oasis: 0xfef3c7,
    };
    const skyHex = skyColors[levelConfig.theme];
    scene.background = new THREE.Color(skyHex);
    scene.fog = new THREE.Fog(skyHex, 24, 72);

    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 100);
    camera.position.set(0, 3.3, 5.8);

    // Soft peaceful lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x6ee7b7, 1.15);
    scene.add(hemi);
    const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.85);
    dirLight.position.set(6, 12, 8);
    scene.add(dirLight);

    // Continuous Ground + Magical Learning Path (re-centered with playerZ)
    const worldFloorGroup = new THREE.Group();
    const grassMat = new THREE.MeshLambertMaterial({ color: 0x86efac });
    const grassPlane = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), grassMat);
    grassPlane.rotation.x = -Math.PI / 2;
    grassPlane.position.y = -0.02;
    worldFloorGroup.add(grassPlane);

    const pathMat = new THREE.MeshLambertMaterial({ color: 0xfef9e7 });
    const pathMesh = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.08, 140), pathMat);
    pathMesh.position.y = 0;
    worldFloorGroup.add(pathMesh);

    const borderMat = new THREE.MeshLambertMaterial({ color: 0xd6ad55 });
    const leftBorder = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 140), borderMat);
    leftBorder.position.set(-3.85, 0.04, 0);
    const rightBorder = leftBorder.clone();
    rightBorder.position.x = 3.85;
    worldFloorGroup.add(leftBorder, rightBorder);

    const laneLineMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.45 });
    const laneLineL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 140), laneLineMat);
    laneLineL.position.set(-1.1, 0.02, 0);
    const laneLineR = laneLineL.clone();
    laneLineR.position.x = 1.1;
    worldFloorGroup.add(laneLineL, laneLineR);
    scene.add(worldFloorGroup);

    // Starting Giant Open Book Archway (at z = -10)
    const bookGroup = new THREE.Group();
    const pageMat = new THREE.MeshLambertMaterial({ color: 0xfffdf5 });
    const coverMat = new THREE.MeshLambertMaterial({ color: 0x145a42 });
    const leftPage = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.6, 0.25), pageMat);
    leftPage.position.set(-4.6, 1.8, -10);
    leftPage.rotation.y = 0.22;
    const rightPage = leftPage.clone();
    rightPage.position.set(4.6, 1.8, -10);
    rightPage.rotation.y = -0.22;
    const archTop = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.22, 8, 28, Math.PI), borderMat);
    archTop.position.set(0, 3.4, -10);
    const spine = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.3, 0.4), coverMat);
    spine.position.set(0, 0.15, -10.1);
    bookGroup.add(leftPage, rightPage, archTop, spine);
    scene.add(bookGroup);

    // Distant Peaceful Islamic Scenery & Floating Glowing Pages
    const sceneryGroup = new THREE.Group();
    const hillMat = new THREE.MeshLambertMaterial({ color: 0x6ee7b7 });
    const domeMat = new THREE.MeshLambertMaterial({ color: 0x0f766e });
    const glowPageMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, side: THREE.DoubleSide });
    for (let i = 0; i < 16; i++) {
      const zPos = -i * 12 - 8;
      const side = i % 2 === 0 ? -1 : 1;
      const hill = new THREE.Mesh(new THREE.SphereGeometry(3.5, 10, 8), hillMat);
      hill.scale.set(1.5, 0.6, 1.2);
      hill.position.set(side * (11 + (i % 3) * 3), 0.2, zPos);
      sceneryGroup.add(hill);

      if (i % 3 === 0) {
        const minaret = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 5.5, 8), domeMat);
        minaret.position.set(-side * 12, 2.7, zPos - 4);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), borderMat);
        dome.position.set(-side * 12, 5.7, zPos - 4);
        sceneryGroup.add(minaret, dome);
      }

      const floatingPage = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95), glowPageMat);
      floatingPage.position.set(side * (5.2 + (i % 2)), 2.8 + (i % 3) * 0.5, zPos);
      floatingPage.rotation.set(0.3, side * 0.5, 0.2);
      sceneryGroup.add(floatingPage);
    }
    scene.add(sceneryGroup);

    // 3D Cartoon Muslim Boy Character (STRICTLY Rear/Behind View — Face NEVER Visible!)
    const playerGroup = new THREE.Group();
    const jubbaMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0x145a42 });
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xf6c79c });
    const hairMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const goldMat = new THREE.MeshLambertMaterial({ color: 0xd6ad55 });

    // Jubba Torso & Skirt
    const jubbaSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.85, 14), jubbaMat);
    jubbaSkirt.position.y = 0.78;
    const jubbaTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 0.52, 14), jubbaMat);
    jubbaTop.position.y = 1.38;
    const beltTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.09, 14), trimMat);
    beltTrim.position.y = 1.15;
    const collarTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.08, 12), trimMat);
    collarTrim.position.y = 1.65;

    // Head & Kufi Cap (viewed from behind; hair covers back of head, no facial meshes)
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.14, 10), skinMat);
    neck.position.y = 1.72;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), skinMat);
    head.position.y = 1.94;
    const backHair = new THREE.Mesh(
      new THREE.SphereGeometry(0.255, 14, 12, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.25, Math.PI * 0.55),
      hairMat
    );
    backHair.position.y = 1.94;
    backHair.rotation.y = Math.PI;
    const kufiCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.18, 14), jubbaMat);
    kufiCap.position.y = 2.13;
    const kufiBand = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 0.04, 14), goldMat);
    kufiBand.position.y = 2.06;

    // Articulated Arms
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.36, 1.52, 0);
    const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.45, 10), jubbaMat);
    lSleeve.position.y = -0.2;
    const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), skinMat);
    lHand.position.y = -0.45;
    leftArm.add(lSleeve, lHand);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.36, 1.52, 0);
    const rSleeve = lSleeve.clone();
    const rHand = lHand.clone();
    rightArm.add(rSleeve, rHand);

    // Articulated Legs
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.15, 0.42, 0);
    const lLegMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.36, 10), hairMat);
    lLegMesh.position.y = -0.18;
    const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.09, 0.24), trimMat);
    lShoe.position.set(0, -0.37, -0.04);
    leftLeg.add(lLegMesh, lShoe);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.15, 0.42, 0);
    const rLegMesh = lLegMesh.clone();
    const rShoe = lShoe.clone();
    rightLeg.add(rLegMesh, rShoe);

    // Shield Aura Mesh (visible when Protection Shield power-up active)
    const shieldAura = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 16, 14),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24, wireframe: true })
    );
    shieldAura.position.y = 1.2;
    shieldAura.visible = false;

    playerGroup.add(
      jubbaSkirt,
      jubbaTop,
      beltTrim,
      collarTrim,
      neck,
      head,
      backHair,
      kufiCap,
      kufiBand,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      shieldAura
    );
    scene.add(playerGroup);

    // Texture cache for Arabic letters & power-ups
    const textureCache = new Map<string, THREE.CanvasTexture>();
    const getTexture = (key: string, builder: () => THREE.CanvasTexture) => {
      const existing = textureCache.get(key);
      if (existing) return existing;
      const created = builder();
      textureCache.set(key, created);
      return created;
    };

    const entityMeshes = new Map<number, THREE.Mesh>();
    const entities: WorldEntity[] = [];
    let uidCounter = 1;
    let nextRowWorldZ = -22;
    let playerZ = 0; // moves negative along Z
    let runPhase = 0;
    let stepAccum = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const cardGeom = new THREE.BoxGeometry(1.42, 1.42, 0.18);
    const powerGeom = new THREE.OctahedronGeometry(0.62, 0);

    const spawnStationaryRow = (worldZ: number) => {
      const tgt = targetRef.current;
      const targetLane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
      const otherPool = [
        ...levelConfig.items.filter((it) => it.id !== tgt.id),
        ...levelConfig.distractors.filter((it) => it.id !== tgt.id),
      ];

      ([0, 1, 2] as const).forEach((lane) => {
        if (lane === targetLane) {
          const uid = uidCounter++;
          const tex = getTexture(`tgt_${tgt.id}`, () =>
            createTextCardTexture(tgt.arabic, '#ffffff', '#ecfdf5', '#10b981', '#103b2e', true)
          );
          const mesh = new THREE.Mesh(cardGeom, [
            borderMat,
            borderMat,
            borderMat,
            borderMat,
            new THREE.MeshBasicMaterial({ map: tex }),
            new THREE.MeshBasicMaterial({ map: tex }),
          ]);
          mesh.position.set(LANE_X[lane], 1.15, worldZ);
          scene.add(mesh);
          entityMeshes.set(uid, mesh);
          entities.push({ uid, kind: 'item', item: tgt, lane, worldZ, collected: false });
          return;
        }

        if (Math.random() < powerUpChance) {
          const pTypes: PowerUpType[] = ['knowledge_stone', 'qalam', 'shield'];
          const pType = pTypes[Math.floor(Math.random() * pTypes.length)];
          const pColor =
            pType === 'knowledge_stone' ? 0xa855f7 : pType === 'qalam' ? 0xf59e0b : 0x38bdf8;
          const uid = uidCounter++;
          const mesh = new THREE.Mesh(
            powerGeom,
            new THREE.MeshLambertMaterial({ color: pColor, emissive: pColor, emissiveIntensity: 0.25 })
          );
          mesh.position.set(LANE_X[lane], 1.15, worldZ);
          scene.add(mesh);
          entityMeshes.set(uid, mesh);
          entities.push({ uid, kind: 'powerup', powerUp: pType, lane, worldZ, collected: false });
          return;
        }

        if (otherPool.length > 0 && Math.random() < distractorChance) {
          const dist = otherPool[Math.floor(Math.random() * otherPool.length)];
          const uid = uidCounter++;
          const tex = getTexture(`dist_${dist.id}`, () =>
            createTextCardTexture(dist.arabic, '#fffdf7', '#fef3c7', '#d6ad55', '#103b2e', false)
          );
          const mesh = new THREE.Mesh(cardGeom, [
            borderMat,
            borderMat,
            borderMat,
            borderMat,
            new THREE.MeshBasicMaterial({ map: tex }),
            new THREE.MeshBasicMaterial({ map: tex }),
          ]);
          mesh.position.set(LANE_X[lane], 1.15, worldZ);
          scene.add(mesh);
          entityMeshes.set(uid, mesh);
          entities.push({ uid, kind: 'item', item: dist, lane, worldZ, collected: false });
        }
      });
    };

    // Pre-populate 4 stationary rows ahead in the 3D world
    for (let r = 0; r < 4; r++) {
      spawnStationaryRow(nextRowWorldZ);
      nextRowWorldZ -= rowSpacing;
    }

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (pausedRef.current || document.hidden) {
        renderer.render(scene, camera);
        return;
      }

      // Advance player forward (negative Z)
      playerZ -= speedUnitsPerSec * dt;
      playerGroup.position.z = playerZ;

      // Smooth X lane interpolation & turning lean (facing strictly forward, away from camera)
      const desiredX = LANE_X[laneRef.current];
      const dx = desiredX - playerGroup.position.x;
      playerGroup.position.x += dx * Math.min(1, dt * 12);
      playerGroup.rotation.z = -dx * 0.14;
      playerGroup.rotation.y = dx * 0.12;

      // Jump physics
      if (jumpYRef.current > 0 || jumpVelRef.current > 0) {
        wasInAirRef.current = true;
        jumpYRef.current += jumpVelRef.current * dt;
        jumpVelRef.current -= 24 * dt;
        if (jumpYRef.current <= 0) {
          jumpYRef.current = 0;
          jumpVelRef.current = 0;
          if (wasInAirRef.current) {
            wasInAirRef.current = false;
            playLandSfx(sfxEnabledRef.current, sfxVolumeRef.current);
          }
        }
      }
      playerGroup.position.y = jumpYRef.current;

      // Running limb animation & footsteps
      if (jumpYRef.current <= 0.02) {
        runPhase += dt * speedUnitsPerSec * 1.45;
        const swing = Math.sin(runPhase) * 0.65;
        leftLeg.rotation.x = swing;
        rightLeg.rotation.x = -swing;
        leftArm.rotation.x = -swing * 0.8;
        rightArm.rotation.x = swing * 0.8;
        stepAccum += dt;
        if (stepAccum >= 0.34) {
          stepAccum = 0;
          playFootstepSfx(sfxEnabledRef.current, sfxVolumeRef.current);
        }
      } else {
        leftLeg.rotation.x = -0.35;
        rightLeg.rotation.x = 0.35;
        leftArm.rotation.x = -0.65;
        rightArm.rotation.x = -0.65;
      }

      shieldAura.visible = hasShieldRef.current;
      if (shieldAura.visible) {
        shieldAura.rotation.y += dt * 2.2;
      }

      // Keep road & scenery aligned ahead of player
      worldFloorGroup.position.z = playerZ - 38;
      if (playerZ < sceneryGroup.position.z - 24) {
        sceneryGroup.position.z -= 24;
      }

      // Camera stays strictly behind child (face NEVER visible)
      camera.position.x = playerGroup.position.x * 0.45;
      camera.position.y = 3.25 + jumpYRef.current * 0.35;
      camera.position.z = playerZ + 5.8;
      camera.lookAt(playerGroup.position.x * 0.6, 1.35, playerZ - 12);

      // Update stationary entities (gentle idle spin/hover only; worldZ stays FIXED) + collision check
      for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities[i];
        const mesh = entityMeshes.get(ent.uid);
        if (!mesh) continue;

        if (ent.kind === 'powerup') {
          mesh.rotation.y += dt * 2.4;
          mesh.position.y = 1.15 + Math.sin(now * 0.004 + ent.uid) * 0.14;
        } else {
          mesh.position.y = 1.15 + Math.sin(now * 0.003 + ent.uid) * 0.08;
        }

        const dz = Math.abs(ent.worldZ - playerZ);
        const dLane = Math.abs(LANE_X[ent.lane] - playerGroup.position.x);

        // Physical collision when player reaches stationary object & is not jumping high over it
        if (!ent.collected && dz <= 0.95 && dLane <= 0.95 && jumpYRef.current < 1.05) {
          ent.collected = true;
          scene.remove(mesh);
          entityMeshes.delete(ent.uid);
          entities.splice(i, 1);

          if (ent.kind === 'item' && ent.item) {
            onCollectItemRef.current(ent.item);
          } else if (ent.kind === 'powerup' && ent.powerUp) {
            onCollectPowerUpRef.current(ent.powerUp);
          }
          continue;
        }

        // Remove entities behind camera
        if (ent.worldZ > playerZ + 8) {
          scene.remove(mesh);
          entityMeshes.delete(ent.uid);
          entities.splice(i, 1);
        }
      }

      // Spawn new stationary rows ahead
      while (nextRowWorldZ > playerZ - 58) {
        spawnStationaryRow(nextRowWorldZ);
        nextRowWorldZ -= rowSpacing;
      }

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 380;
      const h = container.clientHeight || 310;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      textureCache.forEach((t) => t.dispose());
      cardGeom.dispose();
      powerGeom.dispose();
      renderer.dispose();
    };
  }, [levelConfig, speedUnitsPerSec, rowSpacing, distractorChance, powerUpChance]);

  if (webglFailed) {
    return (
      <div className="h-[280px] sm:h-[320px] w-full rounded-2xl bg-gradient-to-b from-sky-100 to-emerald-100 border-2 border-[#D6AD55] flex flex-col items-center justify-center p-4 text-center text-[#103B2E]">
        <p className="text-sm font-extrabold">3D Mode Fallback Active</p>
        <p className="text-xs text-slate-600 mt-1">
          Aapka device WebGL 3D support nahi kar raha. Target Harf: <strong>{currentTarget.arabic}</strong>
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="relative h-[280px] sm:h-[320px] w-full rounded-2xl overflow-hidden border-2 border-[#D6AD55] shadow-inner select-none"
      style={{ touchAction: 'none' }}
      onPointerDown={(e) => {
        touchStartRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
      }}
      onPointerUp={(e) => {
        if (!touchStartRef.current) return;
        const dx = e.clientX - touchStartRef.current.x;
        const dy = e.clientY - touchStartRef.current.y;
        const dt = performance.now() - touchStartRef.current.time;
        touchStartRef.current = null;
        if (Math.abs(dy) > Math.abs(dx) && dy < -20) {
          triggerJump(dy < -75 || dt > 220);
        } else if (dx < -20) {
          moveLeft();
        } else if (dx > 20) {
          moveRight();
        }
      }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        if (t) touchStartRef.current = { x: t.clientX, y: t.clientY, time: performance.now() };
      }}
      onTouchEnd={(e) => {
        if (!touchStartRef.current) return;
        const t = e.changedTouches[0];
        if (!t) return;
        const dx = t.clientX - touchStartRef.current.x;
        const dy = t.clientY - touchStartRef.current.y;
        const dt = performance.now() - touchStartRef.current.time;
        touchStartRef.current = null;
        if (Math.abs(dy) > Math.abs(dx) && dy < -20) {
          triggerJump(dy < -75 || dt > 220);
        } else if (dx < -20) {
          moveLeft();
        } else if (dx > 20) {
          moveRight();
        }
      }}
    />
  );
};
