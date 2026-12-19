import * as THREE from 'three';

const RW_STRUCT = 0x0001;
const RW_STRING = 0x0002;
const RW_EXTENSION = 0x0003;
const RW_TEXTURE = 0x0006;
const RW_MATERIAL = 0x0007;
const RW_MATERIAL_LIST = 0x0008;
const RW_FRAME_LIST = 0x000e;
const RW_GEOMETRY = 0x000f;
const RW_CLUMP = 0x0010;
const RW_ATOMIC = 0x0014;
const RW_TEXTURE_NATIVE = 0x0015;
const RW_TEX_DICT = 0x0016;
const RW_GEOMETRY_LIST = 0x001a;
const RW_FRAME_NAME = 0x0253f2fe;

function readChunkHeader(view, offset) {
    if (offset + 12 > view.byteLength) return null;
    const size = view.getUint32(offset + 4, true);
    if (offset + 12 + size > view.byteLength) return null;
    return {
        type: view.getUint32(offset, true),
        size,
        version: view.getUint32(offset + 8, true),
        dataStart: offset + 12,
        nextOffset: offset + 12 + size,
    };
}

function readNullTermString(bytes, start, maxLen) {
    let end = start;
    const limit = Math.min(bytes.length, start + maxLen);
    while (end < limit && bytes[end] !== 0) {
        end += 1;
    }
    return new TextDecoder('ascii').decode(bytes.subarray(start, end));
}

function unpackRgb565(c) {
    return [
        (((c >> 11) & 0x1f) * 255) / 31,
        (((c >> 5) & 0x3f) * 255) / 63,
        ((c & 0x1f) * 255) / 31,
    ];
}

function decodeDXT1(src, width, height) {
    const out = new Uint8Array(width * height * 4);
    const blocksX = Math.max(1, Math.ceil(width / 4));
    const blocksY = Math.max(1, Math.ceil(height / 4));
    let ptr = 0;

    for (let by = 0; by < blocksY; by += 1) {
        for (let bx = 0; bx < blocksX; bx += 1) {
            if (ptr + 8 > src.length) return out;
            const c0 = src[ptr] | (src[ptr + 1] << 8);
            const c1 = src[ptr + 2] | (src[ptr + 3] << 8);
            const bits =
                src[ptr + 4] |
                (src[ptr + 5] << 8) |
                (src[ptr + 6] << 16) |
                (src[ptr + 7] << 24);
            ptr += 8;

            const [r0, g0, b0] = unpackRgb565(c0);
            const [r1, g1, b1] = unpackRgb565(c1);
            const palette = [
                [r0, g0, b0, 255],
                [r1, g1, b1, 255],
                c0 > c1
                    ? [(2 * r0 + r1) / 3, (2 * g0 + g1) / 3, (2 * b0 + b1) / 3, 255]
                    : [(r0 + r1) / 2, (g0 + g1) / 2, (b0 + b1) / 2, 255],
                c0 > c1
                    ? [(r0 + 2 * r1) / 3, (g0 + 2 * g1) / 3, (b0 + 2 * b1) / 3, 255]
                    : [0, 0, 0, 0],
            ];

            for (let py = 0; py < 4; py += 1) {
                for (let px = 0; px < 4; px += 1) {
                    const x = bx * 4 + px;
                    const y = by * 4 + py;
                    if (x >= width || y >= height) continue;
                    const code = (bits >>> ((py * 4 + px) * 2)) & 0x3;
                    const dst = (y * width + x) * 4;
                    out[dst] = palette[code][0];
                    out[dst + 1] = palette[code][1];
                    out[dst + 2] = palette[code][2];
                    out[dst + 3] = palette[code][3];
                }
            }
        }
    }
    return out;
}

function decodeDXT3(src, width, height) {
    const out = new Uint8Array(width * height * 4);
    const blocksX = Math.max(1, Math.ceil(width / 4));
    const blocksY = Math.max(1, Math.ceil(height / 4));
    let ptr = 0;

    for (let by = 0; by < blocksY; by += 1) {
        for (let bx = 0; bx < blocksX; bx += 1) {
            if (ptr + 16 > src.length) return out;
            const alphaPtr = ptr;
            ptr += 8;

            const c0 = src[ptr] | (src[ptr + 1] << 8);
            const c1 = src[ptr + 2] | (src[ptr + 3] << 8);
            const bits =
                src[ptr + 4] |
                (src[ptr + 5] << 8) |
                (src[ptr + 6] << 16) |
                (src[ptr + 7] << 24);
            ptr += 8;

            const [r0, g0, b0] = unpackRgb565(c0);
            const [r1, g1, b1] = unpackRgb565(c1);
            const palette = [
                [r0, g0, b0],
                [r1, g1, b1],
                [(2 * r0 + r1) / 3, (2 * g0 + g1) / 3, (2 * b0 + b1) / 3],
                [(r0 + 2 * r1) / 3, (g0 + 2 * g1) / 3, (b0 + 2 * b1) / 3],
            ];

            for (let py = 0; py < 4; py += 1) {
                const alphaRow = src[alphaPtr + py * 2] | (src[alphaPtr + py * 2 + 1] << 8);
                for (let px = 0; px < 4; px += 1) {
                    const x = bx * 4 + px;
                    const y = by * 4 + py;
                    if (x >= width || y >= height) continue;
                    const code = (bits >>> ((py * 4 + px) * 2)) & 0x3;
                    const a4 = (alphaRow >>> (px * 4)) & 0xf;
                    const dst = (y * width + x) * 4;
                    out[dst] = palette[code][0];
                    out[dst + 1] = palette[code][1];
                    out[dst + 2] = palette[code][2];
                    out[dst + 3] = a4 * 17;
                }
            }
        }
    }
    return out;
}

function decodeDXT5(src, width, height) {
    const out = new Uint8Array(width * height * 4);
    const blocksX = Math.max(1, Math.ceil(width / 4));
    const blocksY = Math.max(1, Math.ceil(height / 4));
    let ptr = 0;

    for (let by = 0; by < blocksY; by += 1) {
        for (let bx = 0; bx < blocksX; bx += 1) {
            if (ptr + 16 > src.length) return out;
            const a0 = src[ptr];
            const a1 = src[ptr + 1];
            const aBitsLow = src[ptr + 2] | (src[ptr + 3] << 8) | (src[ptr + 4] << 16);
            const aBitsHigh = src[ptr + 5] | (src[ptr + 6] << 8) | (src[ptr + 7] << 16);
            ptr += 8;

            const alphas = [a0, a1, 0, 0, 0, 0, 0, 0];
            if (a0 > a1) {
                for (let i = 1; i <= 6; i += 1) {
                    alphas[i + 1] = ((7 - i) * a0 + i * a1) / 7;
                }
            } else {
                for (let i = 1; i <= 4; i += 1) {
                    alphas[i + 1] = ((5 - i) * a0 + i * a1) / 5;
                }
                alphas[6] = 0;
                alphas[7] = 255;
            }

            const c0 = src[ptr] | (src[ptr + 1] << 8);
            const c1 = src[ptr + 2] | (src[ptr + 3] << 8);
            const bits =
                src[ptr + 4] |
                (src[ptr + 5] << 8) |
                (src[ptr + 6] << 16) |
                (src[ptr + 7] << 24);
            ptr += 8;

            const [r0, g0, b0] = unpackRgb565(c0);
            const [r1, g1, b1] = unpackRgb565(c1);
            const palette = [
                [r0, g0, b0],
                [r1, g1, b1],
                [(2 * r0 + r1) / 3, (2 * g0 + g1) / 3, (2 * b0 + b1) / 3],
                [(r0 + 2 * r1) / 3, (g0 + 2 * g1) / 3, (b0 + 2 * b1) / 3],
            ];

            for (let py = 0; py < 4; py += 1) {
                for (let px = 0; px < 4; px += 1) {
                    const x = bx * 4 + px;
                    const y = by * 4 + py;
                    if (x >= width || y >= height) continue;
                    const pixIdx = py * 4 + px;
                    const aCode =
                        pixIdx < 8
                            ? (aBitsLow >>> (pixIdx * 3)) & 0x7
                            : (aBitsHigh >>> ((pixIdx - 8) * 3)) & 0x7;
                    const cCode = (bits >>> (pixIdx * 2)) & 0x3;
                    const dst = (y * width + x) * 4;
                    out[dst] = palette[cCode][0];
                    out[dst + 1] = palette[cCode][1];
                    out[dst + 2] = palette[cCode][2];
                    out[dst + 3] = alphas[aCode];
                }
            }
        }
    }
    return out;
}

export function parseTxdBuffer(buffer) {
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    const textures = new Map();

    const root = readChunkHeader(view, 0);
    if (!root || root.type !== RW_TEX_DICT) {
        return textures;
    }

    let cursor = root.dataStart;
    while (cursor < root.nextOffset) {
        const chunk = readChunkHeader(view, cursor);
        if (!chunk) break;

        if (chunk.type === RW_TEXTURE_NATIVE) {
            const structChunk = readChunkHeader(view, chunk.dataStart);
            if (structChunk && structChunk.type === RW_STRUCT && structChunk.size >= 88) {
                const s = structChunk.dataStart;
                const name = readNullTermString(bytes, s + 8, 32).toLowerCase();
                const rasterFormat = view.getUint32(s + 72, true);
                const d3dFormat = view.getUint32(s + 76, true);
                const width = view.getUint16(s + 80, true);
                const height = view.getUint16(s + 82, true);
                const depth = view.getUint8(s + 84);
                const isPal8 = (rasterFormat & 0x2000) !== 0;

                let rasterStart = s + 88;
                let palette = null;
                if (isPal8 && rasterStart + 1024 <= structChunk.nextOffset) {
                    palette = bytes.subarray(rasterStart, rasterStart + 1024);
                    rasterStart += 1024;
                }

                if (width > 0 && height > 0 && rasterStart + 4 <= structChunk.nextOffset) {
                    const dataSize = view.getUint32(rasterStart, true);
                    const pixelStart = rasterStart + 4;
                    if (pixelStart + dataSize <= structChunk.nextOffset) {
                        const raw = bytes.subarray(pixelStart, pixelStart + dataSize);
                        let rgba = null;

                        if (d3dFormat === 0x31545844) {
                            rgba = decodeDXT1(raw, width, height);
                        } else if (d3dFormat === 0x33545844) {
                            rgba = decodeDXT3(raw, width, height);
                        } else if (d3dFormat === 0x35545844) {
                            rgba = decodeDXT5(raw, width, height);
                        } else if (isPal8 && palette && raw.length >= width * height) {
                            rgba = new Uint8Array(width * height * 4);
                            for (let i = 0; i < width * height; i += 1) {
                                const pIdx = raw[i] * 4;
                                const dst = i * 4;
                                rgba[dst] = palette[pIdx];
                                rgba[dst + 1] = palette[pIdx + 1];
                                rgba[dst + 2] = palette[pIdx + 2];
                                rgba[dst + 3] = palette[pIdx + 3];
                            }
                        } else if (depth === 32 && raw.length >= width * height * 4) {
                            rgba = new Uint8Array(width * height * 4);
                            for (let i = 0; i < width * height; i += 1) {
                                const p = i * 4;
                                rgba[p] = raw[p + 2];
                                rgba[p + 1] = raw[p + 1];
                                rgba[p + 2] = raw[p];
                                rgba[p + 3] = raw[p + 3];
                            }
                        }

                        if (rgba && name) {
                            const tex = new THREE.DataTexture(rgba, width, height, THREE.RGBAFormat);
                            tex.colorSpace = THREE.SRGBColorSpace;
                            tex.wrapS = THREE.RepeatWrapping;
                            tex.wrapT = THREE.RepeatWrapping;
                            tex.flipY = false;
                            tex.needsUpdate = true;
                            textures.set(name, tex);
                        }
                    }
                }
            }
        }
        cursor = chunk.nextOffset;
    }

    return textures;
}

function mapGtaCarcolMarker(r, g, b) {
    const hex = (r << 16) | (g << 8) | b;
    // GTA SA uses special RGB markers for dynamic vehicle paint & lights
    if (hex === 0x3cff00) return { hex: 0xe87a24, carcol: 'primary' };
    if (hex === 0xff00af) return { hex: 0x242830, carcol: 'secondary' };
    if (hex === 0x00ffff || hex === 0xff00ff) return { hex: 0xe87a24, carcol: 'accent' };
    if (hex === 0xffaf00 || hex === 0xb9ff00 || hex === 0xc8ff00) return { hex: 0xfef3c7, carcol: null };
    if (hex === 0xff3c00 || hex === 0xff0000) return { hex: 0xef4444, carcol: null };
    return { hex, carcol: null };
}

function parseMaterialList(view, bytes, matListChunk, textures) {
    const materials = [];
    let cursor = matListChunk.dataStart;
    while (cursor < matListChunk.nextOffset) {
        const sub = readChunkHeader(view, cursor);
        if (!sub) break;
        if (sub.type === RW_MATERIAL) {
            let colorHex = 0xffffff;
            let carcolType = null;
            let alpha = 255;
            let texName = '';
            let matCursor = sub.dataStart;
            while (matCursor < sub.nextOffset) {
                const matSub = readChunkHeader(view, matCursor);
                if (!matSub) break;
                if (matSub.type === RW_STRUCT && matSub.size >= 8) {
                    const r = bytes[matSub.dataStart + 4];
                    const g = bytes[matSub.dataStart + 5];
                    const b = bytes[matSub.dataStart + 6];
                    alpha = bytes[matSub.dataStart + 7];
                    const mapped = mapGtaCarcolMarker(r, g, b);
                    colorHex = mapped.hex;
                    carcolType = mapped.carcol;
                } else if (matSub.type === RW_TEXTURE) {
                    let texCursor = matSub.dataStart;
                    while (texCursor < matSub.nextOffset) {
                        const texSub = readChunkHeader(view, texCursor);
                        if (!texSub) break;
                        if (texSub.type === RW_STRING && !texName) {
                            texName = readNullTermString(bytes, texSub.dataStart, texSub.size).toLowerCase();
                        }
                        texCursor = texSub.nextOffset;
                    }
                }
                matCursor = matSub.nextOffset;
            }

            const matchedTex = texName ? textures.get(texName) || null : null;
            const isTransparent = alpha < 250;
            const mat = new THREE.MeshStandardMaterial({
                color: matchedTex ? 0xffffff : colorHex,
                map: matchedTex,
                roughness: isTransparent ? 0.15 : 0.42,
                metalness: isTransparent ? 0.1 : 0.25,
                transparent: isTransparent,
                opacity: isTransparent ? Math.max(0.25, alpha / 255) : 1.0,
                side: THREE.DoubleSide,
            });
            if (!matchedTex && carcolType) {
                mat.userData.carcol = carcolType;
            }
            materials.push(mat);
        }
        cursor = sub.nextOffset;
    }

    if (materials.length === 0) {
        materials.push(new THREE.MeshStandardMaterial({ color: 0x8a99ad, roughness: 0.45, metalness: 0.25 }));
    }

    return materials;
}

function parseGeometryChunk(view, bytes, geomChunk, textures) {
    const structChunk = readChunkHeader(view, geomChunk.dataStart);
    if (!structChunk || structChunk.type !== RW_STRUCT) return null;

    let pos = structChunk.dataStart;
    const flags = view.getUint32(pos, true);
    const numTriangles = view.getUint32(pos + 4, true);
    const numVertices = view.getUint32(pos + 8, true);
    pos += 16;

    const isNative = (flags & 0x01000000) !== 0;
    if (isNative || numVertices === 0 || numTriangles === 0) return null;

    if (structChunk.version < 0x34000) {
        pos += 12;
    }

    const hasPrelight = (flags & 0x00000008) !== 0;
    const hasTexCoords = (flags & 0x00000004) !== 0 || (flags & 0x00000080) !== 0;
    const hasNormals = (flags & 0x00000010) !== 0;

    if (hasPrelight) {
        pos += numVertices * 4;
    }

    let uvs = null;
    if (hasTexCoords) {
        uvs = new Float32Array(numVertices * 2);
        for (let i = 0; i < numVertices; i += 1) {
            uvs[i * 2] = view.getFloat32(pos, true);
            uvs[i * 2 + 1] = view.getFloat32(pos + 4, true);
            pos += 8;
        }
        const texCount = (flags >>> 16) & 0xff;
        if (texCount > 1) {
            pos += (texCount - 1) * numVertices * 8;
        }
    }

    const buckets = new Map();
    for (let i = 0; i < numTriangles; i += 1) {
        const v0 = view.getUint16(pos, true);
        const v1 = view.getUint16(pos + 2, true);
        const matId = view.getUint16(pos + 4, true);
        const v2 = view.getUint16(pos + 6, true);
        pos += 8;

        if (!buckets.has(matId)) buckets.set(matId, []);
        buckets.get(matId).push(v0, v1, v2);
    }

    pos += 24;

    const vertices = new Float32Array(numVertices * 3);
    for (let i = 0; i < numVertices; i += 1) {
        const x = view.getFloat32(pos, true);
        const y = view.getFloat32(pos + 4, true);
        const z = view.getFloat32(pos + 8, true);
        vertices[i * 3] = x;
        vertices[i * 3 + 1] = z;
        vertices[i * 3 + 2] = -y;
        pos += 12;
    }

    let normals = null;
    if (hasNormals && pos + numVertices * 12 <= structChunk.nextOffset) {
        normals = new Float32Array(numVertices * 3);
        for (let i = 0; i < numVertices; i += 1) {
            const nx = view.getFloat32(pos, true);
            const ny = view.getFloat32(pos + 4, true);
            const nz = view.getFloat32(pos + 8, true);
            normals[i * 3] = nx;
            normals[i * 3 + 1] = nz;
            normals[i * 3 + 2] = -ny;
            pos += 12;
        }
    }

    let materials = [new THREE.MeshStandardMaterial({ color: 0x8a99ad, roughness: 0.45, metalness: 0.25 })];
    let subCursor = structChunk.nextOffset;
    while (subCursor < geomChunk.nextOffset) {
        const sub = readChunkHeader(view, subCursor);
        if (!sub) break;
        if (sub.type === RW_MATERIAL_LIST) {
            materials = parseMaterialList(view, bytes, sub, textures);
        }
        subCursor = sub.nextOffset;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    if (uvs) geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    if (normals) {
        geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    } else {
        geometry.computeVertexNormals();
    }

    const orderedIndices = new Uint32Array(numTriangles * 3);
    let offset = 0;
    buckets.forEach((tris, matId) => {
        const matIndex = matId < materials.length ? matId : 0;
        geometry.addGroup(offset, tris.length, matIndex);
        for (let i = 0; i < tris.length; i += 1) {
            orderedIndices[offset + i] = tris[i];
        }
        offset += tris.length;
    });
    geometry.setIndex(new THREE.BufferAttribute(orderedIndices, 1));

    return new THREE.Mesh(geometry, materials.length === 1 ? materials[0] : materials);
}

function parseFrameList(view, bytes, frameListChunk) {
    const structChunk = readChunkHeader(view, frameListChunk.dataStart);
    if (!structChunk || structChunk.type !== RW_STRUCT) return [];

    let pos = structChunk.dataStart;
    const count = view.getUint32(pos, true);
    pos += 4;

    const frames = [];
    for (let i = 0; i < count; i += 1) {
        if (pos + 56 > structChunk.nextOffset) break;
        const rx0 = view.getFloat32(pos, true);
        const rx1 = view.getFloat32(pos + 4, true);
        const rx2 = view.getFloat32(pos + 8, true);
        const ry0 = view.getFloat32(pos + 12, true);
        const ry1 = view.getFloat32(pos + 16, true);
        const ry2 = view.getFloat32(pos + 20, true);
        const rz0 = view.getFloat32(pos + 24, true);
        const rz1 = view.getFloat32(pos + 28, true);
        const rz2 = view.getFloat32(pos + 32, true);
        const px = view.getFloat32(pos + 36, true);
        const py = view.getFloat32(pos + 40, true);
        const pz = view.getFloat32(pos + 44, true);
        const parent = view.getInt32(pos + 48, true);
        pos += 56;

        const m = new THREE.Matrix4().set(
            rx0, rz0, -ry0, px,
            rx2, rz2, -ry2, pz,
            -rx1, -rz1, ry1, -py,
            0, 0, 0, 1
        );

        frames.push({ localMatrix: m, parent, name: '' });
    }

    let frameIdx = 0;
    let cursor = structChunk.nextOffset;
    while (cursor < frameListChunk.nextOffset && frameIdx < frames.length) {
        const sub = readChunkHeader(view, cursor);
        if (!sub) break;
        if (sub.type === RW_EXTENSION) {
            let extCursor = sub.dataStart;
            while (extCursor < sub.nextOffset) {
                const ext = readChunkHeader(view, extCursor);
                if (!ext) break;
                if (ext.type === RW_FRAME_NAME) {
                    frames[frameIdx].name = readNullTermString(bytes, ext.dataStart, ext.size).toLowerCase();
                }
                extCursor = ext.nextOffset;
            }
            frameIdx += 1;
        }
        cursor = sub.nextOffset;
    }

    return frames.map((f, idx) => {
        const world = f.localMatrix.clone();
        let p = f.parent;
        const visited = new Set([idx]);
        while (p >= 0 && p < frames.length && !visited.has(p)) {
            visited.add(p);
            world.premultiply(frames[p].localMatrix);
            p = frames[p].parent;
        }
        return { name: f.name, matrix: world };
    });
}

export function parseDffBuffer(dffBuffer, txdBuffer = null) {
    const view = new DataView(dffBuffer);
    const bytes = new Uint8Array(dffBuffer);
    const textures = txdBuffer ? parseTxdBuffer(txdBuffer) : new Map();

    const root = readChunkHeader(view, 0);
    if (!root || root.type !== RW_CLUMP) {
        throw new Error('File bukan format RenderWare .dff Clump yang valid.');
    }

    const meshes = [];
    let frames = [];
    const atomics = [];

    let cursor = root.dataStart;
    while (cursor < root.nextOffset) {
        const chunk = readChunkHeader(view, cursor);
        if (!chunk) break;

        if (chunk.type === RW_FRAME_LIST) {
            frames = parseFrameList(view, bytes, chunk);
        } else if (chunk.type === RW_GEOMETRY_LIST) {
            let gCursor = chunk.dataStart;
            while (gCursor < chunk.nextOffset) {
                const gSub = readChunkHeader(view, gCursor);
                if (!gSub) break;
                if (gSub.type === RW_GEOMETRY) {
                    meshes.push(parseGeometryChunk(view, bytes, gSub, textures));
                }
                gCursor = gSub.nextOffset;
            }
        } else if (chunk.type === RW_ATOMIC) {
            const s = readChunkHeader(view, chunk.dataStart);
            if (s && s.type === RW_STRUCT && s.size >= 8) {
                atomics.push({
                    frameIndex: view.getUint32(s.dataStart, true),
                    geometryIndex: view.getUint32(s.dataStart + 4, true),
                });
            }
        }
        cursor = chunk.nextOffset;
    }

    const wheelDummies = frames.filter((f) =>
        ['wheel_rf_dummy', 'wheel_lf_dummy', 'wheel_rb_dummy', 'wheel_lb_dummy'].includes(f.name)
    );

    const group = new THREE.Group();
    if (atomics.length > 0) {
        atomics.forEach(({ frameIndex, geometryIndex }) => {
            const mesh = meshes[geometryIndex];
            if (!mesh) return;
            const frame = frames[frameIndex];
            const frameName = frame?.name || '';

            // Skip GTA SA damage and very-low-LOD hull meshes
            if (frameName.endsWith('_dam') || frameName.endsWith('_vlo')) {
                return;
            }

            if (frameName === 'wheel' && wheelDummies.length > 0) {
                wheelDummies.forEach((dummy) => {
                    const wheelClone = mesh.clone();
                    wheelClone.applyMatrix4(dummy.matrix);
                    if (dummy.name.includes('_l')) {
                        wheelClone.rotateY(Math.PI);
                    }
                    group.add(wheelClone);
                });
                return;
            }

            const instance = mesh.clone();
            if (frame?.matrix) {
                instance.applyMatrix4(frame.matrix);
            }
            group.add(instance);
        });
    } else {
        meshes.forEach((m) => {
            if (m) group.add(m);
        });
    }

    if (group.children.length === 0) {
        throw new Error('Tidak ada mesh yang dapat dirender dari file .dff ini.');
    }

    group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(group);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = 3.4 / maxDim;
    group.scale.setScalar(scale);
    group.position.set(
        -center.x * scale,
        -box.min.y * scale,
        -center.z * scale
    );

    return group;
}
