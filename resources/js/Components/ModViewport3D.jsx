import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const LIGHT_MODES = [
    { id: 'studio', label: 'Studio Rim' },
    { id: 'amber', label: 'Amber Forge' },
    { id: 'wireframe', label: 'Wireframe' },
];

export default function ModViewport3D() {
    const mountRef = useRef(null);
    const [lightMode, setLightMode] = useState('studio');
    const [autoRotate, setAutoRotate] = useState(true);
    const [hasInteracted, setHasInteracted] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);

    const controlsRef = useRef(null);
    const logoPivotRef = useRef(null);
    const materialsRef = useRef([]);
    const keyLightRef = useRef(null);
    const rimLightRef = useRef(null);
    const spinBoostRef = useRef(0);
    const pointerTargetRef = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const container = mountRef.current;
        if (!container) return undefined;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        } catch {
            setLoadError(true);
            setIsLoading(false);
            return undefined;
        }

        const width = container.clientWidth || 520;
        const height = container.clientHeight || 400;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.25;
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
        camera.position.set(0.4, 0.35, 4.3);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.06;
        controls.enableZoom = false;
        controls.enablePan = false;
        controls.target.set(0, 0, 0);
        controls.autoRotate = true;
        controls.autoRotateSpeed = 2.0;
        controlsRef.current = controls;

        const ambient = new THREE.AmbientLight(0xffffff, 1.1);
        const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.4);
        keyLight.position.set(4, 5, 5);
        keyLightRef.current = keyLight;

        const rimLight = new THREE.DirectionalLight(0x94a3b8, 2.0);
        rimLight.position.set(-4, 2, -4);
        rimLightRef.current = rimLight;

        const fillLight = new THREE.PointLight(0xe87a24, 1.6, 10);
        fillLight.position.set(2.2, -1.2, 2.5);
        scene.add(ambient, keyLight, rimLight, fillLight);

        const orbitRing = new THREE.Mesh(
            new THREE.TorusGeometry(1.75, 0.012, 12, 80),
            new THREE.MeshBasicMaterial({ color: 0x323642, transparent: true, opacity: 0.7 })
        );
        orbitRing.rotation.x = Math.PI / 2.35;
        orbitRing.rotation.y = -0.22;
        scene.add(orbitRing);

        const particleCount = 48;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i += 1) {
            const angle = (i / particleCount) * Math.PI * 2;
            const radius = 1.85 + (i % 5) * 0.16;
            positions[i * 3] = Math.cos(angle) * radius;
            positions[i * 3 + 1] = ((i % 7) - 3) * 0.24;
            positions[i * 3 + 2] = Math.sin(angle) * radius;
        }
        const particleGeo = new THREE.BufferGeometry();
        particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const particleMat = new THREE.PointsMaterial({
            color: 0xe87a24,
            size: 0.035,
            transparent: true,
            opacity: 0.65,
        });
        const particles = new THREE.Points(particleGeo, particleMat);
        scene.add(particles);

        const logoPivot = new THREE.Group();
        logoPivotRef.current = logoPivot;
        scene.add(logoPivot);

        const loader = new GLTFLoader();
        loader.load(
            '/models/maitri-logo.glb',
            (gltf) => {
                const model = gltf.scene;
                const collectedMaterials = [];
                model.traverse((node) => {
                    if (node.isMesh && node.material) {
                        node.material.color.setHex(0x64748b);
                        node.material.metalness = 0.88;
                        node.material.roughness = 0.22;
                        node.material.needsUpdate = true;
                        collectedMaterials.push(node.material);
                    }
                });
                materialsRef.current = collectedMaterials;
                logoPivot.add(model);
                setIsLoading(false);
            },
            undefined,
            () => {
                setLoadError(true);
                setIsLoading(false);
            }
        );

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let frameId = 0;
        const clock = new THREE.Clock();

        const animate = () => {
            frameId = window.requestAnimationFrame(animate);
            const elapsed = clock.getElapsedTime();

            if (!reducedMotion) {
                logoPivot.position.y = Math.sin(elapsed * 1.4) * 0.05;
                particles.rotation.y = elapsed * 0.08;
            }

            if (spinBoostRef.current > 0.002) {
                logoPivot.rotation.y += spinBoostRef.current;
                spinBoostRef.current *= 0.92;
            } else {
                spinBoostRef.current = 0;
            }

            logoPivot.rotation.x += (pointerTargetRef.current.y * 0.16 - logoPivot.rotation.x) * 0.06;
            logoPivot.rotation.z += (-pointerTargetRef.current.x * 0.08 - logoPivot.rotation.z) * 0.06;

            controls.update();
            renderer.render(scene, camera);
        };
        animate();

        const handleResize = () => {
            if (!container) return;
            const nextW = container.clientWidth || 520;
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
            particleGeo.dispose();
            particleMat.dispose();
            orbitRing.geometry.dispose();
            orbitRing.material.dispose();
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
        const isWireframe = lightMode === 'wireframe';
        materialsRef.current.forEach((mat) => {
            mat.wireframe = isWireframe;
            if (lightMode === 'amber') {
                mat.color.setHex(0xe87a24);
            } else if (lightMode === 'wireframe') {
                mat.color.setHex(0xf3f2ee);
            } else {
                mat.color.setHex(0x8a99ad);
            }
            mat.needsUpdate = true;
        });

        if (keyLightRef.current && rimLightRef.current) {
            if (lightMode === 'amber') {
                keyLightRef.current.color.setHex(0xffb36b);
                rimLightRef.current.color.setHex(0xe87a24);
            } else {
                keyLightRef.current.color.setHex(0xfff4e6);
                rimLightRef.current.color.setHex(0x94a3b8);
            }
        }
    }, [lightMode]);

    const handlePointerMove = (event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        pointerTargetRef.current = { x: nx, y: ny };
    };

    const handlePointerLeave = () => {
        pointerTargetRef.current = { x: 0, y: 0 };
    };

    const triggerSpinBoost = () => {
        spinBoostRef.current = 0.32;
    };

    return (
        <div
            id="viewer"
            className="rounded-xl border border-[#2d313a] bg-[#181a1f] p-4 shadow-2xl"
            aria-label="Preview 3D interaktif logo MaitriProject"
        >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#252830]">
                <div className="flex flex-wrap gap-2" role="group" aria-label="Mode tampilan 3D">
                    {LIGHT_MODES.map((mode) => {
                        const active = lightMode === mode.id;
                        return (
                            <button
                                key={mode.id}
                                type="button"
                                onClick={() => setLightMode(mode.id)}
                                aria-pressed={active}
                                className={`min-h-[44px] px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                                    active
                                        ? 'bg-[#e87a24] text-[#111214]'
                                        : 'bg-[#22252c] text-[#f3f2ee] hover:bg-[#2c303a]'
                                }`}
                            >
                                {mode.label}
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        type="button"
                        onClick={triggerSpinBoost}
                        className="min-h-[44px] px-3 py-2 rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee] bg-[#181a1f] hover:bg-[#22252c] active:scale-[0.98] transition-all"
                    >
                        Putar Cepat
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

            <div
                className="relative w-full h-[320px] sm:h-[400px]"
                onPointerMove={handlePointerMove}
                onPointerLeave={handlePointerLeave}
                onPointerDown={() => setHasInteracted(true)}
            >
                {isLoading && !loadError && (
                    <div
                        role="status"
                        aria-live="polite"
                        className="absolute inset-0 flex items-center justify-center text-sm text-[#b8b5ad]"
                    >
                        Memuat model 3D MaitriProject...
                    </div>
                )}

                {loadError ? (
                    <div className="h-full flex items-center justify-center text-center p-6 text-sm text-[#b8b5ad]">
                        Model 3D tidak dapat dimuat pada perangkat ini. Pastikan WebGL aktif di browser.
                    </div>
                ) : (
                    <>
                        <div
                            ref={mountRef}
                            className="w-full h-full touch-pan-y select-none cursor-grab active:cursor-grabbing"
                            aria-label="Kanvas 3D logo MaitriProject, seret untuk memutar"
                        />
                        {!isLoading && !hasInteracted && (
                            <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-[#323642] bg-[#111214]/90 px-3.5 py-1.5 text-xs font-medium text-[#f3f2ee] flex items-center gap-2 shadow-md">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e87a24" strokeWidth="2" aria-hidden="true">
                                    <path d="M21 12a9 9 0 1 1-9-9" strokeLinecap="round" />
                                    <path d="M21 3v6h-6" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <span>360° Interaktif, seret untuk memutar</span>
                            </div>
                        )}
                    </>
                )}
            </div>

            <p className="mt-2 text-xs text-[#b8b5ad]">
                Model 3D diekspor langsung dari Blender (.glb). Seret kanvas untuk memutar atau tekan Putar Cepat.
            </p>
        </div>
    );
}
