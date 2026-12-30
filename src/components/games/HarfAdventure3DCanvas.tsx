import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  AdventureCollectibleItem,
  AdventureLevelConfig,
  AdventureTheme,
} from '../../data/harfAdventureLevels';

export type PowerUpType = 'heart' | 'knowledge_stone' | 'qalam' | 'shield';

export interface WorldEntity {
  uid: number;
  kind: 'item' | 'powerup' | 'obstacle';
  item?: AdventureCollectibleItem;
  powerUp?: PowerUpType;
  obstacleTheme?: AdventureTheme;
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
  lives: number;
  maxLives: number;
  onCollectItem: (item: AdventureCollectibleItem) => void;
  onCollectPowerUp: (powerUp: PowerUpType) => void;
  onHitObstacle: (theme: AdventureTheme) => void;
}

const LANE_X = [-2.2, 0, 2.2] as const;

function createTextCardTexture(
  text: string,
  isCorrectGreen: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  if (isCorrectGreen) {
    grad.addColorStop(0, '#ecfdf5');
    grad.addColorStop(1, '#a7f3d0');
  } else {
    grad.addColorStop(0, '#fef2f2');
    grad.addColorStop(1, '#fecaca');
  }
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.roundRect(14, 14, 228, 228, 42);
  ctx.fill();

  ctx.lineWidth = 18;
  ctx.strokeStyle = isCorrectGreen ? '#10b981' : '#ef4444';
  ctx.stroke();

  ctx.fillStyle = isCorrectGreen ? '#065f46' : '#7f1d1d';
  ctx.font = 'bold 124px "Noto Naskh Arabic", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 136);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.25);
  shape.bezierCurveTo(0, 0.55, -0.45, 0.55, -0.45, 0.2);
  shape.bezierCurveTo(-0.45, -0.1, 0, -0.35, 0, -0.5);
  shape.bezierCurveTo(0, -0.35, 0.45, -0.1, 0.45, 0.2);
  shape.bezierCurveTo(0.45, 0.55, 0, 0.55, 0, 0.25);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.05,
    bevelThickness: 0.05,
  });
  geom.center();
  return geom;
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
  lives,
  maxLives,
  onCollectItem,
  onCollectPowerUp,
  onHitObstacle,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const laneRef = useRef<0 | 1 | 2>(1);
  const jumpVelRef = useRef(0);
  const jumpYRef = useRef(0);
  const wasInAirRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(null);

  const targetRef = useRef(currentTarget);
  const pausedRef = useRef(paused);
  const sfxEnabledRef = useRef(sfxEnabled);
  const sfxVolumeRef = useRef(sfxVolume);
  const hasShieldRef = useRef(hasShield);
  const livesRef = useRef(lives);
  const maxLivesRef = useRef(maxLives);
  const onCollectItemRef = useRef(onCollectItem);
  const onCollectPowerUpRef = useRef(onCollectPowerUp);
  const onHitObstacleRef = useRef(onHitObstacle);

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
    livesRef.current = lives;
  }, [lives]);
  useEffect(() => {
    maxLivesRef.current = maxLives;
  }, [maxLives]);
  useEffect(() => {
    onCollectItemRef.current = onCollectItem;
  }, [onCollectItem]);
  useEffect(() => {
    onCollectPowerUpRef.current = onCollectPowerUp;
  }, [onCollectPowerUp]);
  useEffect(() => {
    onHitObstacleRef.current = onHitObstacle;
  }, [onHitObstacle]);

  const moveLeft = () => {
    laneRef.current = laneRef.current > 0 ? ((laneRef.current - 1) as 0 | 1 | 2) : 0;
  };
  const moveRight = () => {
    laneRef.current = laneRef.current < 2 ? ((laneRef.current + 1) as 0 | 1 | 2) : 2;
  };
  const triggerJump = (big = false) => {
    if (jumpYRef.current <= 0.05 && !pausedRef.current) {
      jumpVelRef.current = big ? 11.2 : 8.8;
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
    const skyColors: Record<AdventureTheme, number> = {
      jungle: 0xdcfce7,
      train: 0xe0f2fe,
      desert: 0xfef3c7,
      road: 0xdbeafe,
    };
    const skyHex = skyColors[levelConfig.theme];
    scene.background = new THREE.Color(skyHex);
    scene.fog = new THREE.Fog(skyHex, 24, 72);

    const updateCameraForAspect = (aspect: number) => {
      camera.aspect = aspect;
      if (aspect < 0.85) {
        const clampedAspect = Math.max(0.38, aspect);
        const targetV = (2 * Math.atan(0.44 / clampedAspect) * 180) / Math.PI;
        camera.fov = Math.min(88, Math.max(58, targetV));
        camera.position.set(0, 4.1, 7.6);
      } else {
        camera.fov = 56;
        camera.position.set(0, 3.3, 5.8);
      }
      camera.updateProjectionMatrix();
    };

    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 100);
    updateCameraForAspect(width / height);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x6ee7b7, 1.15);
    scene.add(hemi);
    const dirLight = new THREE.DirectionalLight(0xfffbeb, 0.85);
    dirLight.position.set(6, 12, 8);
    scene.add(dirLight);

    // 4-Theme Ground & Path (Jungle / Train / Desert / Road)
    const worldFloorGroup = new THREE.Group();
    const themeGroundColors: Record<AdventureTheme, number> = {
      jungle: 0x22c55e,
      train: 0x64748b,
      desert: 0xfcd34d,
      road: 0x86efac,
    };
    const themePathColors: Record<AdventureTheme, number> = {
      jungle: 0xe7d3a7,
      train: 0x94a3b8,
      desert: 0xfde68a,
      road: 0x334155,
    };
    const grassMat = new THREE.MeshLambertMaterial({ color: themeGroundColors[levelConfig.theme] });
    const grassPlane = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), grassMat);
    grassPlane.rotation.x = -Math.PI / 2;
    grassPlane.position.y = -0.02;
    worldFloorGroup.add(grassPlane);

    const pathMat = new THREE.MeshLambertMaterial({ color: themePathColors[levelConfig.theme] });
    const pathMesh = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.08, 140), pathMat);
    pathMesh.position.y = 0;
    worldFloorGroup.add(pathMesh);

    const borderMat = new THREE.MeshLambertMaterial({
      color: levelConfig.theme === 'road' ? 0xf8fafc : levelConfig.theme === 'train' ? 0x475569 : 0xd6ad55,
    });
    const leftBorder = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 140), borderMat);
    leftBorder.position.set(-3.85, 0.04, 0);
    const rightBorder = leftBorder.clone();
    rightBorder.position.x = 3.85;
    worldFloorGroup.add(leftBorder, rightBorder);

    if (levelConfig.theme === 'train') {
      // Steel rails along the 3 lanes + wooden sleepers
      const railMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
      const sleeperMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
      for (const lx of LANE_X) {
        const railL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 140), railMat);
        railL.position.set(lx - 0.55, 0.06, 0);
        const railR = railL.clone();
        railR.position.x = lx + 0.55;
        worldFloorGroup.add(railL, railR);
      }
      for (let z = -65; z <= 65; z += 2.2) {
        const sleeper = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.06, 0.28), sleeperMat);
        sleeper.position.set(0, 0.03, z);
        worldFloorGroup.add(sleeper);
      }
    } else {
      const laneLineMat = new THREE.MeshBasicMaterial({
        color: levelConfig.theme === 'road' ? 0xfef08a : 0xf59e0b,
        transparent: true,
        opacity: levelConfig.theme === 'road' ? 0.85 : 0.45,
      });
      const laneLineL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 140), laneLineMat);
      laneLineL.position.set(-1.1, 0.02, 0);
      const laneLineR = laneLineL.clone();
      laneLineR.position.x = 1.1;
      worldFloorGroup.add(laneLineL, laneLineR);
    }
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

    // Theme-Specific Side Scenery (Jungle Trees / Train Poles / Desert Dunes / Road Lamps)
    const sceneryGroup = new THREE.Group();
    const trunkMat = new THREE.MeshLambertMaterial({ color: 0x78350f });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x15803d });
    const duneMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b });
    const poleMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    for (let i = 0; i < 16; i++) {
      const zPos = -i * 12 - 8;
      const side = i % 2 === 0 ? -1 : 1;
      if (levelConfig.theme === 'jungle') {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 2.2, 8), trunkMat);
        trunk.position.set(side * (6.2 + (i % 3) * 1.4), 1.1, zPos);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.8, 8), leafMat);
        crown.position.set(trunk.position.x, 3.1, zPos);
        sceneryGroup.add(trunk, crown);
      } else if (levelConfig.theme === 'train') {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.4, 8), poleMat);
        pole.position.set(side * 5.2, 2.2, zPos);
        const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 0.14), poleMat);
        arm.position.set(side * 4.6, 4.2, zPos);
        const signal = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), lampMat);
        signal.position.set(side * 4.1, 4.0, zPos);
        sceneryGroup.add(pole, arm, signal);
      } else if (levelConfig.theme === 'desert') {
        const dune = new THREE.Mesh(new THREE.SphereGeometry(4.2, 10, 8), duneMat);
        dune.scale.set(1.6, 0.55, 1.3);
        dune.position.set(side * (10 + (i % 3) * 2.5), 0.1, zPos);
        sceneryGroup.add(dune);
      } else {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 4.0, 8), poleMat);
        pole.position.set(side * 5.0, 2.0, zPos);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), lampMat);
        lamp.position.set(side * 4.7, 4.0, zPos);
        sceneryGroup.add(pole, lamp);
      }
    }
    scene.add(sceneryGroup);

    // 3D Cartoon Muslim Boy Character (STRICTLY Rear/Behind View — Face NEVER Visible)
    const playerGroup = new THREE.Group();
    const jubbaMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const trimMat = new THREE.MeshLambertMaterial({ color: 0x145a42 });
    const skinMat = new THREE.MeshLambertMaterial({ color: 0xf6c79c });
    const hairMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const goldMat = new THREE.MeshLambertMaterial({ color: 0xd6ad55 });

    const jubbaSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.85, 14), jubbaMat);
    jubbaSkirt.position.y = 0.78;
    const jubbaTop = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.33, 0.52, 14), jubbaMat);
    jubbaTop.position.y = 1.38;
    const beltTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.09, 14), trimMat);
    beltTrim.position.y = 1.15;
    const collarTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.08, 12), trimMat);
    collarTrim.position.y = 1.65;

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

    const shieldAura = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 16, 14),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28, wireframe: true })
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

    // Shared Materials & Geometries for Collectibles
    const textureCache = new Map<string, THREE.CanvasTexture>();
    const getTexture = (key: string, builder: () => THREE.CanvasTexture) => {
      const existing = textureCache.get(key);
      if (existing) return existing;
      const created = builder();
      textureCache.set(key, created);
      return created;
    };

    const cardGeom = new THREE.BoxGeometry(1.48, 1.48, 0.2);
    const groundRingGeom = new THREE.RingGeometry(0.55, 0.88, 24);
    const greenMat = new THREE.MeshLambertMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.3 });
    const redMat = new THREE.MeshLambertMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.25 });
    const greenRingMat = new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide, transparent: true, opacity: 0.78 });
    const redRingMat = new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.65 });
    const goldRingMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.75 });
    const cyanRingMat = new THREE.MeshBasicMaterial({ color: 0x0ea5e9, side: THREE.DoubleSide, transparent: true, opacity: 0.75 });
    const pinkRingMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.75 });

    const heartGeom = createHeartGeometry();
    const heartMat = new THREE.MeshLambertMaterial({ color: 0xf43f5e, emissive: 0xbe123c, emissiveIntensity: 0.35 });
    const stoneGeom = new THREE.OctahedronGeometry(0.62, 0);
    const stoneMat = new THREE.MeshLambertMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.35 });
    const shieldGeom = new THREE.CylinderGeometry(0.65, 0.48, 0.18, 6);
    const shieldMat = new THREE.MeshLambertMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.3 });

    const entityGroups = new Map<number, THREE.Group>();
    const entities: WorldEntity[] = [];
    let uidCounter = 1;
    let nextRowWorldZ = -26;
    let playerZ = 0;
    let runPhase = 0;
    let stepAccum = 0;
    let lastTime = performance.now();
    let lastSyncedTargetId = targetRef.current.id;
    let rafId = 0;

    const buildLetterGroup = (item: AdventureCollectibleItem, isGreen: boolean): THREE.Group => {
      const grp = new THREE.Group();
      const tex = getTexture(`${isGreen ? 'g' : 'r'}_${item.id}`, () =>
        createTextCardTexture(item.arabic, isGreen)
      );
      const sideMat = isGreen ? greenMat : redMat;
      const faceMat = new THREE.MeshBasicMaterial({ map: tex });
      const tablet = new THREE.Mesh(cardGeom, [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat]);
      tablet.position.y = 1.15;
      tablet.name = 'tablet';

      const ring = new THREE.Mesh(groundRingGeom, isGreen ? greenRingMat : redRingMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.07;
      ring.name = 'ring';

      grp.add(tablet, ring);
      return grp;
    };

    const buildPowerUpGroup = (pType: PowerUpType): THREE.Group => {
      const grp = new THREE.Group();
      if (pType === 'heart') {
        const mesh = new THREE.Mesh(heartGeom, heartMat);
        mesh.position.y = 1.25;
        mesh.scale.set(1.15, 1.15, 1.15);
        const ring = new THREE.Mesh(groundRingGeom, pinkRingMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.07;
        grp.add(mesh, ring);
      } else if (pType === 'knowledge_stone') {
        const mesh = new THREE.Mesh(stoneGeom, stoneMat);
        mesh.position.y = 1.2;
        const ring = new THREE.Mesh(groundRingGeom, goldRingMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.07;
        grp.add(mesh, ring);
      } else if (pType === 'shield') {
        const mesh = new THREE.Mesh(shieldGeom, shieldMat);
        mesh.position.y = 1.2;
        mesh.rotation.x = Math.PI / 2;
        const ring = new THREE.Mesh(groundRingGeom, cyanRingMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.07;
        grp.add(mesh, ring);
      } else {
        // Qalam / Golden Pen 3D model
        const barrel = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.11, 1.05, 10),
          new THREE.MeshLambertMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.25 })
        );
        const nib = new THREE.Mesh(
          new THREE.ConeGeometry(0.11, 0.34, 10),
          new THREE.MeshLambertMaterial({ color: 0x10b981 })
        );
        nib.position.y = -0.68;
        nib.rotation.x = Math.PI;
        const qalamPivot = new THREE.Group();
        qalamPivot.add(barrel, nib);
        qalamPivot.position.y = 1.25;
        qalamPivot.rotation.z = -0.45;
        const ring = new THREE.Mesh(groundRingGeom, goldRingMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.07;
        grp.add(qalamPivot, ring);
      }
      return grp;
    };

    const buildObstacleGroup = (theme: AdventureTheme): THREE.Group => {
      const grp = new THREE.Group();
      const ring = new THREE.Mesh(groundRingGeom, redRingMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.07;
      grp.add(ring);

      if (theme === 'jungle') {
        // Dense thorny bush / shrub (Jhaad)
        const bushMat = new THREE.MeshLambertMaterial({ color: 0x166534 });
        const thornMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });
        const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.58, 10, 8), bushMat);
        b1.position.set(0, 0.58, 0);
        const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.44, 10, 8), bushMat);
        b2.position.set(-0.38, 0.45, 0.1);
        const b3 = b2.clone();
        b3.position.set(0.38, 0.45, -0.08);
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.45, 6), thornMat);
        spike.position.set(0, 1.15, 0);
        grp.add(b1, b2, b3, spike);
      } else if (theme === 'train') {
        // Red-yellow railway barrier / bogie obstacle
        const barMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
        const stripeMat = new THREE.MeshLambertMaterial({ color: 0xfacc15 });
        const postL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 0.16), stripeMat);
        postL.position.set(-0.65, 0.5, 0);
        const postR = postL.clone();
        postR.position.x = 0.65;
        const beam = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.34, 0.24), barMat);
        beam.position.set(0, 0.78, 0);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.36, 0.26), stripeMat);
        stripe.position.set(0, 0.78, 0);
        grp.add(postL, postR, beam, stripe);
      } else if (theme === 'desert') {
        // Thorny desert cactus / spikes (Kaante)
        const cactusMat = new THREE.MeshLambertMaterial({ color: 0x15803d });
        const spineMat = new THREE.MeshLambertMaterial({ color: 0xfef08a });
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.25, 10), cactusMat);
        stem.position.y = 0.62;
        const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.55, 8), cactusMat);
        armL.position.set(-0.34, 0.72, 0);
        armL.rotation.z = 0.6;
        const armR = armL.clone();
        armR.position.set(0.34, 0.85, 0);
        armR.rotation.z = -0.6;
        const topSpike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.36, 6), spineMat);
        topSpike.position.y = 1.38;
        grp.add(stem, armL, armR, topSpike);
      } else {
        // Road pothole / pit (Gaddhe)
        const pitMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
        const rimMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });
        const pit = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.65, 0.12, 14), pitMat);
        pit.position.y = 0.06;
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 10), rimMat);
        cone.position.set(0.58, 0.32, 0.2);
        grp.add(pit, cone);
      }
      return grp;
    };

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
          const grp = buildLetterGroup(tgt, true);
          grp.position.set(LANE_X[lane], 0, worldZ);
          scene.add(grp);
          entityGroups.set(uid, grp);
          entities.push({ uid, kind: 'item', item: tgt, lane, worldZ, collected: false });
          return;
        }

        // Spawn distinct Heart / Knowledge Stone / Shield / Qalam in non-target lanes
        if (Math.random() < powerUpChance) {
          const pTypes: PowerUpType[] =
            livesRef.current < maxLivesRef.current
              ? ['heart', 'knowledge_stone', 'shield', 'qalam']
              : ['knowledge_stone', 'shield', 'qalam'];
          const pType = pTypes[Math.floor(Math.random() * pTypes.length)];
          const uid = uidCounter++;
          const grp = buildPowerUpGroup(pType);
          grp.position.set(LANE_X[lane], 0, worldZ);
          scene.add(grp);
          entityGroups.set(uid, grp);
          entities.push({ uid, kind: 'powerup', powerUp: pType, lane, worldZ, collected: false });
          return;
        }

        // Spawn theme obstacle (Jhaad / Train Barrier / Kaante / Gaddhe) to dodge or jump
        if (Math.random() < 0.42) {
          const uid = uidCounter++;
          const grp = buildObstacleGroup(levelConfig.theme);
          grp.position.set(LANE_X[lane], 0, worldZ);
          scene.add(grp);
          entityGroups.set(uid, grp);
          entities.push({
            uid,
            kind: 'obstacle',
            obstacleTheme: levelConfig.theme,
            lane,
            worldZ,
            collected: false,
          });
          return;
        }

        if (otherPool.length > 0 && Math.random() < distractorChance) {
          const dist = otherPool[Math.floor(Math.random() * otherPool.length)];
          const uid = uidCounter++;
          const grp = buildLetterGroup(dist, false);
          grp.position.set(LANE_X[lane], 0, worldZ);
          scene.add(grp);
          entityGroups.set(uid, grp);
          entities.push({ uid, kind: 'item', item: dist, lane, worldZ, collected: false });
        }
      });
    };

    for (let r = 0; r < 4; r++) {
      spawnStationaryRow(nextRowWorldZ);
      nextRowWorldZ -= rowSpacing;
    }

    const syncUpcomingLetterColors = (newTarget: AdventureCollectibleItem) => {
      for (const ent of entities) {
        if (ent.kind !== 'item' || !ent.item || ent.collected) continue;
        const grp = entityGroups.get(ent.uid);
        if (!grp) continue;
        const isGreen = ent.item.id === newTarget.id;
        const tablet = grp.getObjectByName('tablet') as THREE.Mesh | undefined;
        const ring = grp.getObjectByName('ring') as THREE.Mesh | undefined;
        if (tablet) {
          const tex = getTexture(`${isGreen ? 'g' : 'r'}_${ent.item.id}`, () =>
            createTextCardTexture(ent.item!.arabic, isGreen)
          );
          const sideMat = isGreen ? greenMat : redMat;
          const faceMat = new THREE.MeshBasicMaterial({ map: tex });
          tablet.material = [sideMat, sideMat, sideMat, sideMat, faceMat, faceMat];
        }
        if (ring) {
          ring.material = isGreen ? greenRingMat : redRingMat;
        }
      }
    };

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (pausedRef.current || document.hidden) {
        renderer.render(scene, camera);
        return;
      }

      if (targetRef.current.id !== lastSyncedTargetId) {
        lastSyncedTargetId = targetRef.current.id;
        syncUpcomingLetterColors(targetRef.current);
      }

      playerZ -= speedUnitsPerSec * dt;
      playerGroup.position.z = playerZ;

      const desiredX = LANE_X[laneRef.current];
      const dx = desiredX - playerGroup.position.x;
      playerGroup.position.x += dx * Math.min(1, dt * 12);
      playerGroup.rotation.z = -dx * 0.14;
      playerGroup.rotation.y = dx * 0.12;

      if (jumpYRef.current > 0 || jumpVelRef.current > 0) {
        wasInAirRef.current = true;
        jumpYRef.current += jumpVelRef.current * dt;
        jumpVelRef.current -= 24 * dt;
        if (jumpYRef.current <= 0) {
          jumpYRef.current = 0;
          jumpVelRef.current = 0;
          if (wasInAirRef.current) {
            wasInAirRef.current = false;
          }
        }
      }
      playerGroup.position.y = jumpYRef.current;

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

      worldFloorGroup.position.z = playerZ - 38;
      if (playerZ < sceneryGroup.position.z - 24) {
        sceneryGroup.position.z -= 24;
      }

      // Strictly behind child (face NEVER visible)
      camera.position.x = playerGroup.position.x * 0.45;
      camera.position.y = 3.25 + jumpYRef.current * 0.35;
      camera.position.z = playerZ + 5.8;
      camera.lookAt(playerGroup.position.x * 0.6, 1.35, playerZ - 12);

      for (let i = entities.length - 1; i >= 0; i--) {
        const ent = entities[i];
        const grp = entityGroups.get(ent.uid);
        if (!grp) continue;

        if (ent.kind === 'powerup' && grp.children[0]) {
          grp.children[0].rotation.y += dt * 2.4;
          grp.children[0].position.y = 1.22 + Math.sin(now * 0.004 + ent.uid) * 0.12;
        } else if (ent.kind === 'item' && grp.children[0]) {
          grp.children[0].position.y = 1.15 + Math.sin(now * 0.003 + ent.uid) * 0.07;
        }

        const dz = Math.abs(ent.worldZ - playerZ);
        const dLane = Math.abs(LANE_X[ent.lane] - playerGroup.position.x);

        if (!ent.collected && dz <= 0.95 && dLane <= 0.95 && jumpYRef.current < 1.05) {
          ent.collected = true;
          scene.remove(grp);
          entityGroups.delete(ent.uid);
          entities.splice(i, 1);

          if (ent.kind === 'item' && ent.item) {
            onCollectItemRef.current(ent.item);
          } else if (ent.kind === 'powerup' && ent.powerUp) {
            onCollectPowerUpRef.current(ent.powerUp);
          } else if (ent.kind === 'obstacle' && ent.obstacleTheme) {
            onHitObstacleRef.current(ent.obstacleTheme);
          }
          continue;
        }

        if (ent.worldZ > playerZ + 8) {
          scene.remove(grp);
          entityGroups.delete(ent.uid);
          entities.splice(i, 1);
        }
      }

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
      const h = container.clientHeight || 675;
      updateCameraForAspect(w / h);
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => onResize()) : null;
    if (resizeObserver) resizeObserver.observe(container);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      if (resizeObserver) resizeObserver.disconnect();
      textureCache.forEach((t) => t.dispose());
      cardGeom.dispose();
      groundRingGeom.dispose();
      heartGeom.dispose();
      stoneGeom.dispose();
      shieldGeom.dispose();
      renderer.dispose();
    };
  }, [levelConfig, speedUnitsPerSec, rowSpacing, distractorChance, powerUpChance]);

  if (webglFailed) {
    return (
      <div className="w-full h-full bg-gradient-to-b from-sky-100 to-emerald-100 flex flex-col items-center justify-center p-4 text-center text-[#103B2E]">
        <p className="text-sm font-extrabold">3D Mode Fallback Active</p>
        <p className="text-xs text-slate-600 mt-1">
          Aapka device WebGL 3D support nahi kar raha. Green Harf pakdein: <strong>{currentTarget.arabic}</strong>
        </p>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="relative w-full h-full overflow-hidden select-none"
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
