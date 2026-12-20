import * as THREE from 'three';

/**
 * Builds a lightweight 3D automotive workshop bay around the centered mod.
 * Returns a group and a dispose callback for clean GPU cleanup.
 */
export function createWorkshopEnvironment() {
    const group = new THREE.Group();
    const disposables = [];

    const track = (geo, mat) => {
        disposables.push(geo, mat);
        return new THREE.Mesh(geo, mat);
    };

    const floorMat = new THREE.MeshStandardMaterial({
        color: 0x1a1d24,
        roughness: 0.85,
        metalness: 0.12,
    });
    const floor = track(new THREE.CircleGeometry(14, 48), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.01;
    group.add(floor);

    const padMat = new THREE.MeshStandardMaterial({
        color: 0x222630,
        roughness: 0.65,
        metalness: 0.3,
    });
    const centerPad = track(new THREE.CylinderGeometry(2.35, 2.45, 0.03, 48), padMat);
    centerPad.position.y = -0.015;
    group.add(centerPad);

    const safetyRingMat = new THREE.MeshBasicMaterial({
        color: 0xe87a24,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
    });
    const safetyRing = track(new THREE.RingGeometry(2.42, 2.5, 48), safetyRingMat);
    safetyRing.rotation.x = -Math.PI / 2;
    safetyRing.position.y = 0.002;
    group.add(safetyRing);

    const wallMat = new THREE.MeshStandardMaterial({
        color: 0x15181f,
        roughness: 0.9,
        metalness: 0.1,
    });
    const backWall = track(new THREE.BoxGeometry(14, 5.2, 0.2), wallMat);
    backWall.position.set(0, 2.5, -5.8);
    const leftWall = track(new THREE.BoxGeometry(0.2, 5.2, 12), wallMat);
    leftWall.position.set(-6.8, 2.5, 0);
    const rightWall = track(new THREE.BoxGeometry(0.2, 5.2, 12), wallMat);
    rightWall.position.set(6.8, 2.5, 0);
    group.add(backWall, leftWall, rightWall);

    // Garage roller shutter door on back wall
    const shutterMat = new THREE.MeshStandardMaterial({
        color: 0x232833,
        roughness: 0.55,
        metalness: 0.45,
    });
    for (let i = 0; i < 8; i += 1) {
        const slat = track(new THREE.BoxGeometry(4.4, 0.34, 0.08), shutterMat);
        slat.position.set(0, 0.32 + i * 0.38, -5.66);
        group.add(slat);
    }

    // Steel structural pillars + 2-post lift columns framing the center bay
    const steelMat = new THREE.MeshStandardMaterial({
        color: 0x2e3442,
        roughness: 0.45,
        metalness: 0.65,
    });
    const accentMat = new THREE.MeshStandardMaterial({
        color: 0xe87a24,
        roughness: 0.4,
        metalness: 0.35,
    });

    [
        [-3.4, 1.5, -0.4],
        [3.4, 1.5, -0.4],
        [-5.2, 2.2, -5.55],
        [5.2, 2.2, -5.55],
    ].forEach(([x, y, z], idx) => {
        const col = track(new THREE.BoxGeometry(0.24, idx < 2 ? 3.0 : 4.4, 0.24), idx < 2 ? accentMat : steelMat);
        col.position.set(x, y, z);
        group.add(col);
    });

    // Overhead shop light bars
    const lightBarMat = new THREE.MeshBasicMaterial({ color: 0xfff3e0 });
    [-2.4, 2.4].forEach((x) => {
        const bar = track(new THREE.BoxGeometry(0.16, 0.06, 3.6), lightBarMat);
        bar.position.set(x, 4.3, -1.2);
        group.add(bar);
    });

    // Rolling tool cabinet on left side
    const cabinetMat = new THREE.MeshStandardMaterial({
        color: 0xb93822,
        roughness: 0.42,
        metalness: 0.35,
    });
    const cabinet = track(new THREE.BoxGeometry(1.15, 1.05, 0.56), cabinetMat);
    cabinet.position.set(-4.6, 0.52, -3.6);
    cabinet.rotation.y = 0.35;
    group.add(cabinet);

    // Workbench on back-right
    const benchTop = track(new THREE.BoxGeometry(1.8, 0.08, 0.72), steelMat);
    benchTop.position.set(4.5, 0.92, -4.6);
    const benchBase = track(new THREE.BoxGeometry(1.7, 0.88, 0.65), wallMat);
    benchBase.position.set(4.5, 0.44, -4.6);
    group.add(benchTop, benchBase);

    // Stacked spare tires in front-right corner
    const tireMat = new THREE.MeshStandardMaterial({
        color: 0x1e2026,
        roughness: 0.85,
        metalness: 0.1,
    });
    for (let i = 0; i < 3; i += 1) {
        const tire = track(new THREE.TorusGeometry(0.32, 0.11, 10, 22), tireMat);
        tire.rotation.x = Math.PI / 2;
        tire.position.set(4.85, 0.11 + i * 0.22, -2.5);
        group.add(tire);
    }

    const dispose = () => {
        disposables.forEach((item) => item.dispose());
    };

    return { group, dispose };
}
