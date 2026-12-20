import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, Focus } from 'lucide-react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  MODEL_SPECS,
  computeOccludedFOVPoints,
  getDetectingCameras
} from '../data/housePlanData';
import { createTextureSet, disposeObjectTree } from './house3d/texturesAndGeometry';
import { buildHouseModel } from './house3d/buildHouseModel';

export default function House3DScene({
  cameras = [],
  meshNodes = [],
  people = [],
  selectedCamId = null,
  povMode = false,
  isActive = true,
  showRoof = true,
  showFOV = true,
  showMesh = true,
  showConduits = true,
  showPower = true,
  showPeople = true,
  heightClass = 'h-[360px] sm:h-[500px]'
}) {
  const dialogRef = useRef(null);
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const camera3DRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const roofRef = useRef(null);
  const roofTranslucentMatsRef = useRef([]);
  const emissiveLightsRef = useRef([]);
  const wallsGroupRef = useRef(null);
  const dynamicGroupRef = useRef(null);
  const lightsRef = useRef(null);
  const skyRef = useRef(null);
  const texturesRef = useRef(null);
  const rafRef = useRef(null);
  const lastActivityRef = useRef(0);
  const requestRenderRef = useRef(() => {});
  const isActiveRef = useRef(isActive);
  const contextLostRef = useRef(false);
  const usedNativeFsRef = useRef(false);
  const isFullscreenRef = useRef(false);
  const prevLandscapeRef = useRef(
    typeof window !== 'undefined' ? window.innerWidth > window.innerHeight : true
  );

  const [roofOverride, setRoofOverride] = useState(null);
  const localShowRoof = roofOverride ?? showRoof;
  const [showWalls, setShowWalls] = useState(true);
  const [mood, setMood] = useState('day'); // 'day' | 'golden'
  const [dragMode, setDragMode] = useState('orbit'); // 'orbit' | 'pan'
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [sceneKey, setSceneKey] = useState(0);

  const povRef = useRef(povMode);
  useEffect(() => {
    povRef.current = povMode;
    requestRenderRef.current();
  }, [povMode]);

  useEffect(() => {
    isActiveRef.current = isActive;
    if (isActive) {
      requestRenderRef.current();
    } else if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, [isActive]);

  const fitCameraToViewport = useCallback((cw, ch) => {
    const cam3D = camera3DRef.current;
    const controls = controlsRef.current;
    if (!cam3D || !controls || cw <= 0 || ch <= 0) return;

    const R = 9.8;
    const vFovRad = THREE.MathUtils.degToRad(44);
    const aspect = Math.max(0.35, cw / ch);
    const dV = R / Math.sin(vFovRad / 2);
    const hFovHalf = Math.atan(Math.tan(vFovRad / 2) * aspect);
    const dH = R / Math.sin(hFovHalf);
    const fitDist = THREE.MathUtils.clamp(Math.max(dV, dH) * 1.04, 18, 56);

    const viewDir = new THREE.Vector3(0.457, 0.49, -0.742).normalize();
    controls.target.set(10.5, 1.0, 7.0);
    cam3D.aspect = cw / ch;
    cam3D.updateProjectionMatrix();
    cam3D.position.copy(controls.target).addScaledVector(viewDir, fitDist);
    controls.update();
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xcce3f6);
    scene.fog = new THREE.FogExp2(0xdcebf7, 0.0045);
    sceneRef.current = scene;

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;
    const cam3D = new THREE.PerspectiveCamera(44, w / h, 0.1, 220);
    camera3DRef.current = cam3D;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Image-Based Lighting (PMREM RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.62;

    const maxAniso = renderer.capabilities.getMaxAnisotropy?.() || 8;
    const textures = createTextureSet(maxAniso);
    texturesRef.current = textures;

    // Inverted Sky Dome for smooth atmospheric gradient
    const skyMat = new THREE.MeshBasicMaterial({
      map: textures.skyDay,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(95, 32, 20), skyMat);
    skyDome.position.set(12, 0, 7);
    scene.add(skyDome);
    skyRef.current = skyMat;

    // Architectural Daylight / Golden Hour Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xf0f7ff, 0xc7bea9, 0.92);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff6e5, 1.95);
    sunLight.position.set(24, 30, -16);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 4;
    sunLight.shadow.camera.far = 85;
    sunLight.shadow.camera.left = -20;
    sunLight.shadow.camera.right = 20;
    sunLight.shadow.camera.top = 20;
    sunLight.shadow.camera.bottom = -20;
    sunLight.shadow.bias = -0.0003;
    sunLight.shadow.normalBias = 0.028;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.62);
    fillLight.position.set(-18, 18, 22);
    scene.add(fillLight);

    const livingLight = new THREE.PointLight(0xffdf9e, 1.8, 12, 1.5);
    livingLight.position.set(8.0, 2.85, 6.2);
    scene.add(livingLight);

    const masterLight = new THREE.PointLight(0xffdf9e, 1.4, 10, 1.5);
    masterLight.position.set(12.2, 2.85, 10.0);
    scene.add(masterLight);

    const porchLight = new THREE.PointLight(0xffd78a, 1.2, 9, 1.6);
    porchLight.position.set(8.0, 3.0, 2.65);
    scene.add(porchLight);

    const garageLight = new THREE.PointLight(0xffd78a, 1.0, 11, 1.6);
    garageLight.position.set(13.0, 3.0, 4.85);
    scene.add(garageLight);

    lightsRef.current = { hemiLight, sunLight, fillLight, livingLight, masterLight, porchLight, garageLight, renderer };

    // Build Realistic House Model (walls, floors, roof + porch/garage ceilings, furniture, cars, garden)
    const { wallsGroup, roofGroup, roofTranslucentMats, emissiveLights } = buildHouseModel(scene, textures);
    wallsGroupRef.current = wallsGroup;
    roofRef.current = roofGroup;
    roofTranslucentMatsRef.current = roofTranslucentMats;
    emissiveLightsRef.current = emissiveLights;

    // Dynamic Overlays Group (CCTV, FOV, Mesh, Conduits, People)
    const dynGroup = new THREE.Group();
    scene.add(dynGroup);
    dynamicGroupRef.current = dynGroup;

    // Camera & OrbitControls
    const dom = renderer.domElement;
    dom.style.touchAction = 'none';

    const controls = new OrbitControls(cam3D, dom);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.screenSpacePanning = false;
    controls.enablePan = true;
    controls.panSpeed = 1.15;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 1.1;
    controls.minDistance = 2.0;
    controls.maxDistance = 68;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
    controlsRef.current = controls;
    fitCameraToViewport(w, h);
    prevLandscapeRef.current = w > h;

    const renderLoop = () => {
      if (!isActiveRef.current || document.hidden || contextLostRef.current) {
        rafRef.current = null;
        return;
      }
      if (!povRef.current && controlsRef.current) {
        controlsRef.current.update();
      }
      if (rendererRef.current && sceneRef.current && camera3DRef.current) {
        rendererRef.current.render(sceneRef.current, camera3DRef.current);
      }
      if (performance.now() - lastActivityRef.current < 1500) {
        rafRef.current = requestAnimationFrame(renderLoop);
      } else {
        rafRef.current = null;
      }
    };

    const requestRender = () => {
      lastActivityRef.current = performance.now();
      if (rafRef.current === null && isActiveRef.current && !document.hidden && !contextLostRef.current) {
        rafRef.current = requestAnimationFrame(renderLoop);
      }
    };
    requestRenderRef.current = requestRender;

    const onControlsStart = () => {
      requestRender();
    };

    const onControlsChange = () => {
      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -6, 32);
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0, 8);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -10, 24);
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    const onDomInteract = () => {
      requestRender();
    };
    dom.addEventListener('pointerdown', onDomInteract, { passive: true });
    dom.addEventListener('wheel', onDomInteract, { passive: true });
    dom.addEventListener('touchstart', onDomInteract, { passive: true });

    const onContextLost = (e) => {
      e.preventDefault();
      contextLostRef.current = true;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setContextLost(true);
    };

    const onContextRestored = () => {
      contextLostRef.current = false;
      setContextLost(false);
      requestRender();
    };

    dom.addEventListener('webglcontextlost', onContextLost);
    dom.addEventListener('webglcontextrestored', onContextRestored);

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      } else if (isActiveRef.current) {
        requestRender();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || !rendererRef.current || !camera3DRef.current) return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw > 0 && ch > 0) {
        camera3DRef.current.aspect = cw / ch;
        camera3DRef.current.updateProjectionMatrix();
        rendererRef.current.setSize(cw, ch);
        const isLandscapeNow = cw > ch;
        if (isFullscreenRef.current && isLandscapeNow !== prevLandscapeRef.current) {
          fitCameraToViewport(cw, ch);
        }
        prevLandscapeRef.current = isLandscapeNow;
        requestRender();
      }
    });
    resizeObserver.observe(container);

    // Render initial frame immediately (even before first interaction)
    contextLostRef.current = false;
    setContextLost(false);
    renderer.render(scene, cam3D);
    requestRender();

    return () => {
      requestRenderRef.current = () => {};
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      dom.removeEventListener('pointerdown', onDomInteract);
      dom.removeEventListener('wheel', onDomInteract);
      dom.removeEventListener('touchstart', onDomInteract);
      dom.removeEventListener('webglcontextlost', onContextLost);
      dom.removeEventListener('webglcontextrestored', onContextRestored);
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      controlsRef.current = null;
      disposeObjectTree(scene);
      textures.dispose();
      texturesRef.current = null;
      envTex.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      sceneRef.current = null;
    };
  }, [fitCameraToViewport, sceneKey]);

  // Sync Day / Golden Hour Lighting Mood
  useEffect(() => {
    const scene = sceneRef.current;
    const lights = lightsRef.current;
    const skyMat = skyRef.current;
    const textures = texturesRef.current;
    if (!scene || !lights || !skyMat || !textures) return;

    const isGolden = mood === 'golden';
    skyMat.map = isGolden ? textures.skyGolden : textures.skyDay;
    skyMat.needsUpdate = true;

    scene.background.setHex(isGolden ? 0xf2cfb0 : 0xcce3f6);
    if (scene.fog) {
      scene.fog.color.setHex(isGolden ? 0xeac6aa : 0xdcebf7);
      scene.fog.density = isGolden ? 0.0055 : 0.0045;
    }

    lights.hemiLight.color.setHex(isGolden ? 0xffd2a6 : 0xf0f7ff);
    lights.hemiLight.groundColor.setHex(isGolden ? 0x8f745c : 0xc7bea9);
    lights.hemiLight.intensity = isGolden ? 0.62 : 0.92;

    lights.sunLight.color.setHex(isGolden ? 0xffb36b : 0xfff6e5);
    lights.sunLight.intensity = isGolden ? 1.75 : 1.95;
    if (isGolden) {
      lights.sunLight.position.set(-22, 11, -18);
    } else {
      lights.sunLight.position.set(24, 30, -16);
    }

    lights.fillLight.color.setHex(isGolden ? 0x9fa8c8 : 0xdbeafe);
    lights.fillLight.intensity = isGolden ? 0.42 : 0.62;

    const warmBoost = isGolden ? 3.2 : 1.4;
    lights.livingLight.intensity = warmBoost * 1.15;
    lights.masterLight.intensity = warmBoost * 0.9;
    lights.porchLight.intensity = isGolden ? 3.8 : 0.85;
    lights.garageLight.intensity = isGolden ? 3.2 : 0.7;

    lights.renderer.toneMappingExposure = isGolden ? 1.06 : 1.12;
    scene.environmentIntensity = isGolden ? 0.42 : 0.62;

    emissiveLightsRef.current.forEach((m) => {
      m.emissiveIntensity = isGolden ? 2.1 : 0.85;
    });
    requestRenderRef.current();
  }, [mood]);

  // Sync native Fullscreen API exit back to <dialog>
  useEffect(() => {
    const onFsChange = () => {
      if (usedNativeFsRef.current && !document.fullscreenElement) {
        usedNativeFsRef.current = false;
        if (dialogRef.current?.open) {
          dialogRef.current.close();
        }
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Sync OrbitControls Drag Mode (Rotate vs Pan) & POV Mode
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.enabled = !povMode;
    if (dragMode === 'pan') {
      controls.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
      controls.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE };
    } else {
      controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN };
      controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
    }
  }, [dragMode, povMode]);

  // Sync Dynamic Props (Roof+Ceilings, Walls, Mesh, Conduits, Cameras, FOV, People, POV)
  useEffect(() => {
    const dyn = dynamicGroupRef.current;
    const cam3D = camera3DRef.current;
    if (!dyn || !cam3D) return;

    // Hiding roofGroup hides: hip roof, ridges, fascia, eaves, porch ceiling, garage ceiling, downlights & pendants!
    if (roofRef.current) roofRef.current.visible = localShowRoof;
    if (wallsGroupRef.current) wallsGroupRef.current.visible = showWalls;

    // Synchronize porch/garage point lights so hiding the roof/ceilings feels clean
    if (lightsRef.current) {
      const isGolden = mood === 'golden';
      lightsRef.current.porchLight.visible = localShowRoof;
      lightsRef.current.garageLight.visible = localShowRoof;
      lightsRef.current.porchLight.intensity = isGolden ? 3.8 : 0.85;
      lightsRef.current.garageLight.intensity = isGolden ? 3.2 : 0.7;
    }

    const wantsTranslucent = cameras.length > 0 && showFOV && !povMode;
    roofTranslucentMatsRef.current.forEach((mat) => {
      mat.transparent = wantsTranslucent;
      mat.opacity = wantsTranslucent ? 0.32 : 1.0;
      mat.depthWrite = !wantsTranslucent;
      mat.needsUpdate = true;
    });

    // Dispose old dynamic overlay meshes before rebuilding
    while (dyn.children.length > 0) {
      const child = dyn.children[0];
      dyn.remove(child);
      disposeObjectTree(child);
    }

    // 1. Router & Mesh Nodes + CAT6 Conduit
    meshNodes.forEach((node) => {
      const nodeColor = node.role === 'main' ? 0x4f46e5 : 0x7c3aed;
      const g = new THREE.Group();
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.16, 0.34, 24),
        new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: nodeColor, emissiveIntensity: 0.45 })
      );
      cyl.position.y = node.role === 'main' ? 1.25 : 1.48;
      g.add(cyl);

      if (showMesh) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(5.8, 6.2, 64),
          new THREE.MeshBasicMaterial({
            color: nodeColor,
            transparent: true,
            opacity: 0.24,
            side: THREE.DoubleSide,
            depthWrite: false
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.53;
        g.add(ring);
      }
      g.position.set(node.x, 0, node.y);
      dyn.add(g);
    });

    if (showConduits && meshNodes.length >= 2) {
      const pts = [
        new THREE.Vector3(meshNodes[0].x, 1.25, meshNodes[0].y),
        new THREE.Vector3(meshNodes[0].x, 3.15, meshNodes[0].y),
        new THREE.Vector3(6.2, 3.15, 7.55),
        new THREE.Vector3(meshNodes[1].x, 3.15, meshNodes[1].y),
        new THREE.Vector3(meshNodes[1].x, 1.48, meshNodes[1].y)
      ];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x2563eb }));
      dyn.add(line);
    }

    // 2. Cameras, WP Boxes & Occluded FOV Cones
    cameras.forEach((cam) => {
      const spec = MODEL_SPECS[cam.model] || MODEL_SPECS.C320WS;
      const mountY = spec.zone === 'interior' ? 3.25 : 3.20;
      const colHex = parseInt(spec.color.replace('#', '0x'), 16);

      const g = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 20, 20),
        new THREE.MeshStandardMaterial({ color: colHex })
      );
      g.add(body);

      if (showPower) {
        const wpBox = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, 0.14, 0.1),
          new THREE.MeshStandardMaterial({ color: 0xeab308 })
        );
        wpBox.position.set(0.25, 0.04, 0);
        g.add(wpBox);
      }

      if (showFOV && !povMode) {
        const cones = [{ ang: cam.angle, fov: spec.fov, op: cam.id === selectedCamId ? 0.28 : 0.17 }];
        if (cam.model === 'C545D' && spec.ptzFov) {
          cones.push({ ang: cam.ptzAngle ?? 320, fov: spec.ptzFov, op: cam.id === selectedCamId ? 0.24 : 0.15 });
        }
        cones.forEach((cone) => {
          const hitPts = computeOccludedFOVPoints(cam, cone.ang, cone.fov);
          const vertices = [];
          const floorLocalY = -(mountY - 0.53);
          for (let i = 0; i < hitPts.length - 1; i++) {
            const p1 = hitPts[i];
            const p2 = hitPts[i + 1];
            vertices.push(
              0, 0, 0,
              p1.x - cam.x, floorLocalY, p1.y - cam.y,
              p2.x - cam.x, floorLocalY, p2.y - cam.y
            );
          }
          const fovGeo = new THREE.BufferGeometry();
          fovGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
          const fovMesh = new THREE.Mesh(
            fovGeo,
            new THREE.MeshBasicMaterial({
              color: colHex,
              transparent: true,
              opacity: cone.op,
              side: THREE.DoubleSide,
              depthWrite: false
            })
          );
          g.add(fovMesh);
        });
      }

      g.position.set(cam.x, mountY, cam.y);
      dyn.add(g);
    });

    // 3. Simulated People
    if (showPeople) {
      people.forEach((p) => {
        const detected = getDetectingCameras(p, cameras).length > 0;
        const pg = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.CylinderGeometry(0.21, 0.21, 1.32, 20),
          new THREE.MeshStandardMaterial({ color: detected ? 0x10b981 : 0xef4444 })
        );
        body.position.y = 0.74;
        const head = new THREE.Mesh(
          new THREE.SphereGeometry(0.17, 20, 20),
          new THREE.MeshStandardMaterial({ color: 0xfde68a })
        );
        head.position.y = 1.58;
        pg.add(body, head);
        pg.position.set(p.x, 0, p.y);
        dyn.add(pg);
      });
    }

    // 4. Camera POV Mode vs Orbit Camera
    if (povMode && cameras.length > 0) {
      const cam = cameras.find((c) => c.id === selectedCamId) || cameras[0];
      const spec = MODEL_SPECS[cam.model] || MODEL_SPECS.C320WS;
      const mountY = spec.zone === 'interior' ? 3.15 : 3.10;
      const rad = (cam.angle * Math.PI) / 180;
      cam3D.fov = Math.min(95, spec.fov * 0.78);
      cam3D.updateProjectionMatrix();
      cam3D.position.set(cam.x, mountY, cam.y);
      cam3D.lookAt(cam.x + 10 * Math.cos(rad), 1.15, cam.y + 10 * Math.sin(rad));
    } else if (controlsRef.current) {
      cam3D.fov = 44;
      cam3D.updateProjectionMatrix();
      controlsRef.current.update();
    }
    requestRenderRef.current();
  }, [
    cameras,
    meshNodes,
    people,
    selectedCamId,
    povMode,
    localShowRoof,
    showWalls,
    showFOV,
    showMesh,
    showConduits,
    showPower,
    showPeople,
    mood
  ]);

  const handleZoom = (scaleFactor) => {
    const cam3D = camera3DRef.current;
    const controls = controlsRef.current;
    if (povMode || !cam3D || !controls) return;
    const offset = cam3D.position.clone().sub(controls.target);
    const nextDist = THREE.MathUtils.clamp(offset.length() * scaleFactor, 2.0, 68);
    offset.setLength(nextDist);
    cam3D.position.copy(controls.target).add(offset);
    controls.update();
    requestRenderRef.current();
  };

  const handleResetOrbit = () => {
    const container = containerRef.current;
    if (!container) return;
    setDragMode('orbit');
    fitCameraToViewport(container.clientWidth || 640, container.clientHeight || 420);
    requestRenderRef.current();
  };

  const syncSizeAndFit = useCallback(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const container = containerRef.current;
        if (!container || !rendererRef.current) return;
        const cw = container.clientWidth;
        const ch = container.clientHeight;
        if (cw > 0 && ch > 0) {
          rendererRef.current.setSize(cw, ch);
          prevLandscapeRef.current = cw > ch;
          fitCameraToViewport(cw, ch);
          requestRenderRef.current();
        }
      });
    });
  }, [fitCameraToViewport]);

  const enterFullscreen = () => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (!dlg.open) {
      dlg.showModal();
    }
    setIsFullscreen(true);
    isFullscreenRef.current = true;
    const req = dlg.requestFullscreen?.();
    if (req && typeof req.then === 'function') {
      req
        .then(() => {
          usedNativeFsRef.current = true;
        })
        .catch(() => {});
    }
    syncSizeAndFit();
  };

  const exitFullscreen = () => {
    if (document.fullscreenElement === dialogRef.current) {
      document.exitFullscreen?.().catch(() => {});
    }
    usedNativeFsRef.current = false;
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  };

  const handleDialogClose = () => {
    setIsFullscreen(false);
    isFullscreenRef.current = false;
    if (document.fullscreenElement === dialogRef.current) {
      document.exitFullscreen?.().catch(() => {});
    }
    usedNativeFsRef.current = false;
    syncSizeAndFit();
  };

  return (
    <dialog
      ref={dialogRef}
      className="fs-dialog"
      onClose={handleDialogClose}
      aria-label="โมเดลบ้าน 3D"
    >
      <div
        className={`relative w-full ${
          isFullscreen ? 'flex-1 h-full bg-[#DCEBF7] flex flex-col' : ''
        }`}
        data-no-tab-swipe="true"
      >
        <div
          ref={containerRef}
          className={`w-full ${
            isFullscreen ? 'flex-1 h-full rounded-none' : `${heightClass} rounded-2xl`
          } overflow-hidden bg-[#DCEBF7] ${
            dragMode === 'pan' ? 'cursor-move' : 'cursor-grab active:cursor-grabbing'
          }`}
        />

        {contextLost && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-stone-900/75 backdrop-blur-xs text-white rounded-2xl p-4 text-center">
            <p className="text-xs font-bold">
              การแสดงผลโมเดล 3D หยุดชั่วคราว (หน่วยความจำกราฟิกถูกรีเซ็ต)
            </p>
            <button
              type="button"
              onClick={() => {
                contextLostRef.current = false;
                setContextLost(false);
                setSceneKey((k) => k + 1);
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-stone-950 text-xs font-bold shadow-md cursor-pointer"
            >
              โหลดโมเดล 3D ใหม่
            </button>
          </div>
        )}

        {/* Top Fullscreen Bar / Inline Fullscreen Trigger */}
        {isFullscreen ? (
          <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between gap-2 pt-[max(0.75rem,env(safe-area-inset-top))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pointer-events-none">
            <span className="px-3 py-1.5 rounded-xl bg-stone-900/75 text-white text-xs font-bold backdrop-blur-xs shadow-sm pointer-events-auto">
              Model 3D • 1 นิ้วหมุน • 2 นิ้วซูม/เลื่อน
            </span>
            <button
              type="button"
              onClick={exitFullscreen}
              className="px-3 py-1.5 rounded-xl bg-stone-900/85 hover:bg-stone-900 text-white text-xs font-bold backdrop-blur-xs shadow-md flex items-center gap-1.5 cursor-pointer pointer-events-auto"
              aria-label="ปิดเต็มจอ"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              <span>ปิดเต็มจอ</span>
            </button>
          </div>
        ) : (
          !povMode && (
            <button
              type="button"
              onClick={enterFullscreen}
              className="absolute top-2.5 right-2.5 z-10 px-2.5 py-1.5 rounded-xl bg-stone-900/75 hover:bg-stone-900 text-white text-[11px] font-bold backdrop-blur-xs shadow-sm flex items-center gap-1 cursor-pointer transition-colors"
              aria-label="เปิดเต็มจอ"
              title="ดูโมเดล 3D เต็มจอ"
            >
              <Maximize2 className="w-3.5 h-3.5" />
              <span>เต็มจอ</span>
            </button>
          )
        )}

        {!povMode && (
          <div
            className={`absolute right-2.5 left-2.5 sm:left-auto flex flex-wrap items-center justify-end gap-1 bg-stone-900/75 text-white px-2 py-1.5 rounded-xl backdrop-blur-xs text-[11px] font-bold ${
              isFullscreen
                ? 'bottom-[max(0.75rem,env(safe-area-inset-bottom))] mr-[env(safe-area-inset-right,0px)] ml-[env(safe-area-inset-left,0px)]'
                : 'bottom-2.5'
            }`}
          >
            <button
              type="button"
              onClick={() => setDragMode((prev) => (prev === 'orbit' ? 'pan' : 'orbit'))}
              className={`px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                dragMode === 'pan' ? 'bg-amber-500 text-stone-950' : 'hover:bg-white/20 text-white'
              }`}
              title={
                dragMode === 'orbit'
                  ? 'สลับเป็นโหมดเลื่อนฉากด้วย 1 นิ้ว (หรือคลิกขวา/2 นิ้วเพื่อเลื่อน)'
                  : 'สลับกลับเป็นโหมดหมุนกล้อง'
              }
            >
              {dragMode === 'orbit' ? '🔄 หมุน' : '✋ เลื่อน'}
            </button>
            <button
              type="button"
              onClick={() => setRoofOverride((prev) => !(prev ?? showRoof))}
              className={`px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                localShowRoof ? 'hover:bg-white/20 text-white' : 'bg-amber-500 text-stone-950'
              }`}
              title={localShowRoof ? 'ซ่อนหลังคาและฝ้าเฉลียง/โรงรถเพื่อดูผังภายใน' : 'แสดงหลังคาและฝ้า'}
            >
              {localShowRoof ? '🏠 หลังคา/ฝ้า' : '🏠 เปิดหลังคา/ฝ้า'}
            </button>
            <button
              type="button"
              onClick={() => setShowWalls((prev) => !prev)}
              className={`px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                showWalls ? 'hover:bg-white/20 text-white' : 'bg-amber-500 text-stone-950'
              }`}
              title={showWalls ? 'ซ่อนผนังทั้งหมดเพื่อดูเฟอร์นิเจอร์และผังพื้น' : 'แสดงผนัง'}
            >
              {showWalls ? '🧱 ผนัง' : '🧱 แสดงผนัง'}
            </button>
            <button
              type="button"
              onClick={() => setMood((prev) => (prev === 'day' ? 'golden' : 'day'))}
              className={`px-2 py-0.5 rounded-lg transition-colors cursor-pointer ${
                mood === 'golden' ? 'bg-amber-500 text-stone-950' : 'hover:bg-white/20 text-white'
              }`}
              title={mood === 'day' ? 'สลับเป็นแสงเย็น Golden Hour พร้อมเปิดไฟอบอุ่น' : 'สลับกลับเป็นแสงกลางวัน'}
            >
              {mood === 'day' ? '☀️ กลางวัน' : '🌅 แสงเย็น'}
            </button>
            <span className="opacity-30 hidden sm:inline">|</span>
            <button
              type="button"
              onClick={() => handleZoom(0.82)}
              className="px-2 py-0.5 rounded-lg hover:bg-white/20 cursor-pointer"
              title="ซูมเข้า"
              aria-label="ซูมเข้า"
            >
              ＋
            </button>
            <button
              type="button"
              onClick={() => handleZoom(1.22)}
              className="px-2 py-0.5 rounded-lg hover:bg-white/20 cursor-pointer"
              title="ซูมออก"
              aria-label="ซูมออก"
            >
              －
            </button>
            <button
              type="button"
              onClick={handleResetOrbit}
              className="px-2 py-0.5 rounded-lg hover:bg-white/20 text-amber-300 inline-flex items-center gap-1 cursor-pointer"
              title="ปรับมุมกล้องให้พอดีหน้าจอ"
            >
              <Focus className="w-3 h-3" />
              <span>พอดีจอ</span>
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
}
