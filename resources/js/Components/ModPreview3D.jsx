import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { parseDffBuffer } from '../lib/rwParser';

function buildPresetModel(preset, wireframe) {
    const group = new THREE.Group();
    const accentMat = new THREE.MeshStandardMaterial({
        color: 0xe87a24,
        roughness: 0.38,
        metalness: 0.45,
        wireframe,
    });
    const bodyMat = new THREE.MeshStandardMaterial({
        color: 0x8a99ad,
        roughness: 0.35,
        metalness: 0.6,
        wireframe,
    });
    const darkMat = new THREE.MeshStandardMaterial({
        color: 0x22252c,
        roughness: 0.72,
        metalness: 0.2,
        wireframe,
    });
    const glassMat = new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.18,
        metalness: 0.7,
        wireframe,
    });

    if (preset === 'benson') {
        const cab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.05, 1.56), accentMat);
        cab.position.set(1.15, 0.85, 0);
        const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.46, 1.38), glassMat);
        windshield.position.set(1.72, 1.05, 0);
        const cargoBox = new THREE.Mesh(new THREE.BoxGeometry(2.45, 1.45, 1.66), bodyMat);
        cargoBox.position.set(-0.72, 1.12, 0);
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.22, 1.3), darkMat);
        chassis.position.set(0.05, 0.34, 0);
        group.add(cab, windshield, cargoBox, chassis);

        const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.26, 16);
        wheelGeo.rotateX(Math.PI / 2);
        [
            [1.15, 0.34, 0.82],
            [1.15, 0.34, -0.82],
            [-1.18, 0.34, 0.82],
            [-1.18, 0.34, -0.82],
        ].forEach(([x, y, z]) => {
            const w = new THREE.Mesh(wheelGeo, darkMat);
            w.position.set(x, y, z);
            group.add(w);
        });
        return group;
    }

    if (preset === 'crate') {
        const core = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 1.5), accentMat);
        core.position.y = 0.85;
        const braceGeo = new THREE.BoxGeometry(1.62, 0.16, 1.62);
        const topBrace = new THREE.Mesh(braceGeo, darkMat);
        topBrace.position.y = 1.55;
        const botBrace = new THREE.Mesh(braceGeo, darkMat);
        botBrace.position.y = 0.15;
        group.add(core, topBrace, botBrace);
        return group;
    }

    if (preset === 'wheel') {
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.26, 14, 28), darkMat);
        tire.position.y = 1.05;
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.42, 24, 1, true), accentMat);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.y = 1.05;
        group.add(tire, barrel);
        for (let i = 0; i < 5; i += 1) {
            const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.1), accentMat);
            const ang = (i * Math.PI * 2) / 5;
            spoke.position.set(Math.cos(ang) * 0.28, 1.05 + Math.sin(ang) * 0.28, 0);
            spoke.rotation.z = ang - Math.PI / 2;
            group.add(spoke);
        }
        return group;
    }

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.56, 1.54), accentMat);
    chassis.position.y = 0.55;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.46, 1.32), glassMat);
    cabin.position.set(-0.15, 1.04, 0);
    const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 16);
    wheelGeo.rotateX(Math.PI / 2);
    group.add(chassis, cabin);
    [
        [1.05, 0.34, 0.8],
        [1.05, 0.34, -0.8],
        [-1.05, 0.34, 0.8],
        [-1.05, 0.34, -0.8],
    ].forEach(([x, y, z]) => {
        const w = new THREE.Mesh(wheelGeo, darkMat);
        w.position.set(x, y, z);
        group.add(w);
    });
    return group;
}

const PAINT_SWATCHES = [
    { label: 'Oranye', hex: '#e87a24' },
    { label: 'Putih', hex: '#e2e8f0' },
    { label: 'Merah', hex: '#dc2626' },
    { label: 'Biru', hex: '#2563eb' },
    { label: 'Kuning', hex: '#eab308' },
    { label: 'Hitam', hex: '#1e2229' },
];

export default function ModPreview3D({ previewPreset = 'benson', dffUrl = null, txdUrl = null }) {
    const mountRef = useRef(null);
    const rootRef = useRef(null);
    const controlsRef = useRef(null);

    const [wireframe, setWireframe] = useState(false);
    const [autoRotate, setAutoRotate] = useState(true);
    const [showWorkshop, setShowWorkshop] = useState(true);
    const [hasInteracted, setHasInteracted] = useState(false);
    const [paintColor, setPaintColor] = useState('#e87a24');
    const [hasCarcolPaint, setHasCarcolPaint] = useState(false);
    const [statusText, setStatusText] = useState('Preview 3D Mod');

    const showWorkshopRef = useRef(true);
    useEffect(() => {
        showWorkshopRef.current = showWorkshop;
    }, [showWorkshop]);
    const [errorText, setErrorText] = useState(null);

    useEffect(() => {
        const container = mountRef.current;
        if (!container) return undefined;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        } catch {
            setErrorText('WebGL tidak tersedia pada browser ini.');
            return undefined;
        }

        const width = container.clientWidth || 560;
        const height = container.clientHeight || 400;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x161a20);
        scene.fog = new THREE.Fog(0x161a20, 12, 24);

        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
        camera.position.set(3.8, 2.05, 4.5);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.enableZoom = true;
        controls.minDistance = 1.8;
        controls.maxDistance = 7.8;
        controls.maxPolarAngle = Math.PI;
        controls.enablePan = false;
        controls.target.set(0, 0.72, 0);
        controls.autoRotate = true;
        controls.autoRotateSpeed = 1.6;
        controlsRef.current = controls;

        const ambient = new THREE.AmbientLight(0xffffff, 1.05);
        const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
        keyLight.position.set(3, 6, 4);
        const rimLight = new THREE.DirectionalLight(0x94a3b8, 1.1);
        rimLight.position.set(-4, 4, -3);
        const benchLight = new THREE.PointLight(0xfff1d6, 2.4, 12);
        benchLight.position.set(0, 3.2, 1.5);
        scene.add(ambient, keyLight, rimLight, benchLight);

        const workshopGroup = new THREE.Group();
        workshopGroup.scale.setScalar(1.28);
        scene.add(workshopGroup);

        const wallRefs = { back: [], left: [], right: [] };
        const gltfLoader = new GLTFLoader();
        gltfLoader.load('/models/workshop.glb', (gltf) => {
            gltf.scene.traverse((node) => {
                if (node.name.startsWith('BackWall')) wallRefs.back.push(node);
                else if (node.name.startsWith('LeftWall')) wallRefs.left.push(node);
                else if (node.name.startsWith('RightWall')) wallRefs.right.push(node);
            });
            workshopGroup.add(gltf.scene);
        });

        const root = new THREE.Group();
        rootRef.current = root;
        scene.add(root);

        let frameId = 0;
        const animate = () => {
            frameId = window.requestAnimationFrame(animate);
            controls.update();

            const aboveFloor = camera.position.y >= 0.05;
            workshopGroup.visible = showWorkshopRef.current && aboveFloor;

            if (workshopGroup.visible) {
                const showBack = camera.position.z > -3.5;
                const showLeft = camera.position.x > -4.6;
                const showRight = camera.position.x < 4.6;
                wallRefs.back.forEach((n) => { n.visible = showBack; });
                wallRefs.left.forEach((n) => { n.visible = showLeft; });
                wallRefs.right.forEach((n) => { n.visible = showRight; });
            }

            renderer.render(scene, camera);
        };
        animate();

        const handleResize = () => {
            if (!container) return;
            const nextW = container.clientWidth || 560;
            const nextH = container.clientHeight || 400;
            camera.aspect = nextW / nextH;
            camera.updateProjectionMatrix();
            renderer.setSize(nextW, nextH);
        };

        window.addEventListener('resize', handleResize);
        return () => {
            window.cancelAnimationFrame(frameId);
            window.removeEventListener('resize', handleResize);
            controls.dispose();
            workshopGroup.traverse((node) => {
                if (node.geometry) node.geometry.dispose();
                if (node.material) {
                    if (Array.isArray(node.material)) {
                        node.material.forEach((m) => m.dispose());
                    } else {
                        node.material.dispose();
                    }
                }
            });
            renderer.dispose();
            if (renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
        };
    }, []);

    useEffect(() => {
        if (controlsRef.current) {
            controlsRef.current.autoRotate = autoRotate;
        }
    }, [autoRotate]);

    useEffect(() => {
        const root = rootRef.current;
        if (!root) return undefined;

        let cancelled = false;

        const clearRoot = () => {
            while (root.children.length > 0) {
                const child = root.children[0];
                child.traverse((node) => {
                    if (node.geometry) node.geometry.dispose();
                    if (node.material) {
                        if (Array.isArray(node.material)) {
                            node.material.forEach((m) => m.dispose());
                        } else {
                            if (node.material.map) node.material.map.dispose();
                            node.material.dispose();
                        }
                    }
                });
                root.remove(child);
            }
        };

        const loadModel = async () => {
            setErrorText(null);
            clearRoot();

            if (dffUrl) {
                setStatusText('Memuat model 3D dari server...');
                try {
                    const [dffRes, txdRes] = await Promise.all([
                        fetch(dffUrl),
                        txdUrl ? fetch(txdUrl) : Promise.resolve(null),
                    ]);
                    if (!dffRes.ok) throw new Error('Gagal mengunduh file model 3D.');
                    const dffBuf = await dffRes.arrayBuffer();
                    const txdBuf = txdRes && txdRes.ok ? await txdRes.arrayBuffer() : null;
                    if (cancelled) return;
                    const parsed = parseDffBuffer(dffBuf, txdBuf);
                    let foundCarcol = false;
                    parsed.traverse((node) => {
                        if (node.isMesh && node.material) {
                            const mats = Array.isArray(node.material) ? node.material : [node.material];
                            mats.forEach((m) => {
                                m.wireframe = wireframe;
                                if (m.userData?.carcol === 'primary') {
                                    m.color.set(paintColor);
                                    foundCarcol = true;
                                }
                            });
                        }
                    });
                    setHasCarcolPaint(foundCarcol);
                    root.add(parsed);
                    setStatusText('Preview 3D Mod');
                } catch (err) {
                    if (!cancelled) {
                        setErrorText(err.message || 'Gagal memuat model dari server.');
                        root.add(buildPresetModel(previewPreset, wireframe));
                    }
                }
                return;
            }

            root.add(buildPresetModel(previewPreset, wireframe));
            setStatusText('Preview 3D Contoh');
        };

        loadModel();
        return () => {
            cancelled = true;
        };
    }, [previewPreset, dffUrl, txdUrl, wireframe]);

    useEffect(() => {
        if (!rootRef.current) return;
        rootRef.current.traverse((node) => {
            if (node.isMesh && node.material) {
                const mats = Array.isArray(node.material) ? node.material : [node.material];
                mats.forEach((m) => {
                    if (m.userData?.carcol === 'primary') {
                        m.color.set(paintColor);
                    }
                });
            }
        });
    }, [paintColor]);

    return (
        <div className="bg-[#111214]">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#252830]">
                <span className="text-xs font-medium text-[#b8b5ad]">{statusText}</span>

                <div className="flex flex-wrap items-center gap-2">
                    {hasCarcolPaint && (
                        <div className="flex items-center gap-1.5 mr-1" role="group" aria-label="Pilih warna cat kendaraan">
                            {PAINT_SWATCHES.map((swatch) => (
                                <button
                                    key={swatch.hex}
                                    type="button"
                                    title={`Cat ${swatch.label}`}
                                    aria-label={`Cat ${swatch.label}`}
                                    aria-pressed={paintColor.toLowerCase() === swatch.hex}
                                    onClick={() => setPaintColor(swatch.hex)}
                                    className={`h-7 w-7 rounded-full border transition-transform ${
                                        paintColor.toLowerCase() === swatch.hex
                                            ? 'border-white scale-110 ring-2 ring-[#e87a24]'
                                            : 'border-[#323642] hover:scale-105'
                                    }`}
                                    style={{ backgroundColor: swatch.hex }}
                                />
                            ))}
                            <input
                                type="color"
                                aria-label="Pilih warna cat kustom"
                                value={paintColor}
                                onChange={(e) => setPaintColor(e.target.value)}
                                className="h-7 w-7 rounded cursor-pointer bg-transparent border-0 p-0"
                            />
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={() => setShowWorkshop((prev) => !prev)}
                        aria-pressed={showWorkshop}
                        className={`min-h-[44px] px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
                            showWorkshop
                                ? 'border-[#e87a24] text-[#e87a24] bg-[#22252c]'
                                : 'border-[#323642] text-[#f3f2ee] bg-[#181a1f] hover:bg-[#22252c]'
                        }`}
                    >
                        {showWorkshop ? 'Latar: Workshop' : 'Latar: Studio 360°'}
                    </button>

                    <button
                        type="button"
                        onClick={() => setWireframe((prev) => !prev)}
                        aria-pressed={wireframe}
                        className={`min-h-[44px] px-3 py-2 rounded-md text-xs font-medium border transition-colors ${
                            wireframe
                                ? 'border-[#e87a24] text-[#e87a24] bg-[#22252c]'
                                : 'border-[#323642] text-[#f3f2ee] bg-[#181a1f] hover:bg-[#22252c]'
                        }`}
                    >
                        {wireframe ? 'Mode: Wireframe' : 'Mode: Shaded'}
                    </button>

                    <button
                        type="button"
                        onClick={() => setAutoRotate((prev) => !prev)}
                        aria-pressed={!autoRotate}
                        className="min-h-[44px] px-3 py-2 rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee] bg-[#181a1f] hover:bg-[#22252c] transition-colors"
                    >
                        {autoRotate ? 'Jeda Putar' : 'Putar Otomatis'}
                    </button>
                </div>
            </div>

            {errorText && (
                <div role="alert" className="m-4 rounded-lg border border-[#5c2b29] bg-[#1f1617] px-4 py-2.5 text-xs text-[#f3f2ee]">
                    {errorText}
                </div>
            )}

            <div className="relative" onPointerDown={() => setHasInteracted(true)}>
                <div
                    ref={mountRef}
                    className="w-full aspect-video max-h-[440px] touch-pan-y select-none cursor-grab active:cursor-grabbing"
                    aria-label="Kanvas preview 3D mod, seret untuk memutar"
                />
                {!hasInteracted && !errorText && (
                    <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[#323642] bg-[#111214]/90 px-3.5 py-1.5 text-xs font-medium text-[#f3f2ee] flex items-center gap-2 shadow-md">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e87a24" strokeWidth="2" aria-hidden="true">
                            <path d="M21 12a9 9 0 1 1-9-9" strokeLinecap="round" />
                            <path d="M21 3v6h-6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>360° Interaktif, seret untuk memutar</span>
                    </div>
                )}
            </div>
        </div>
    );
}
