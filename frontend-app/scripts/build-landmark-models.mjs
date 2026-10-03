/**
 * Builds one small GLB per landmark from the "World Famous Landmarks" Sketchfab pack.
 *
 *   node scripts/build-landmark-models.mjs [--dry]
 *
 * Source: assets-src/landmarks.glb (534 MB, not in git). Output: public/models/landmarks/<slug>.glb.
 * Each model is cut out of the pack, stood on y=0, centred on x/z, scaled to the monument's real
 * height in metres (the map places models in metres), simplified if heavy, textures resized to
 * WebP and the geometry meshopt-compressed. Prints each model's footprint radius for
 * src/config/landmarkModels.ts. --dry only prints the raw bounds.
 */
import { mkdirSync, statSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, getBounds, meshopt, prune, simplify, textureCompress, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const SRC = 'assets-src/landmarks.glb';
const OUT = 'public/models/landmarks';

/** Pack node → output slug and real height (m, ground to tip). */
const TARGETS = [
    { node: 'Eiffel_Tower', slug: 'eiffel-tower', height: 330 },
    { node: 'Big_Ben', slug: 'big-ben', height: 96 },
    { node: 'Pyramid', slug: 'great-pyramid', height: 139 },
    { node: 'Taj_Mahal', slug: 'taj-mahal', height: 73 },
    { node: 'Colosseum', slug: 'colosseum', height: 48 },
    { node: 'Sydney_Opera_House', slug: 'sydney-opera-house', height: 65 },
    { node: 'Mesoamerican_pyramid', slug: 'chichen-itza', height: 30 },
    { node: 'The_Statue_of_Liberty', slug: 'statue-of-liberty', height: 93 },
    { node: 'Cristo_Redentor', slug: 'christ-the-redeemer', height: 38 },
    { node: 'Burj_Khalifa_Bubai_Tower', slug: 'burj-khalifa', height: 828 },
    { node: 'CN_Tower', slug: 'cn-tower', height: 553 },
];

/** Meshes above this many triangles get simplified towards it. */
const MAX_TRIANGLES = 60000;

const dry = process.argv.includes('--dry');
await MeshoptDecoder.ready;
await MeshoptEncoder.ready;
await MeshoptSimplifier.ready;
const io = new NodeIO()
    .registerExtensions(ALL_EXTENSIONS)
    .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
mkdirSync(OUT, { recursive: true });

function triangles(doc) {
    let n = 0;
    for (const mesh of doc.getRoot().listMeshes())
        for (const prim of mesh.listPrimitives()) n += (prim.getIndices() ?? prim.getAttribute('POSITION')).getCount() / 3;
    return n;
}

for (const t of TARGETS) {
    const doc = await io.read(SRC);
    const root = doc.getRoot();
    const node = root.listNodes().find((n) => n.getName() === t.node);
    if (!node) throw new Error(`node not found: ${t.node}`);
    // The pack's root carries Sketchfab's viewer tilt (~69°); replace it with the plain Z-up -> Y-up turn.
    root.listNodes().find((n) => n.getName() === 'Sketchfab_model')?.setRotation([-Math.SQRT1_2, 0, 0, Math.SQRT1_2]).setTranslation([0, 0, 0]);

    // Keep only this landmark: re-parent it to a fresh scene with its world transform baked in.
    const world = node.getWorldMatrix();
    const keep = new Set();
    node.traverse((n) => keep.add(n));
    for (const scene of root.listScenes()) scene.dispose();
    node.detach();
    for (const n of root.listNodes()) if (!keep.has(n)) n.dispose();
    node.setMatrix(world);
    const pivot = doc.createNode('landmark').addChild(node);
    const scene = doc.createScene(t.slug).addChild(pivot);
    root.setDefaultScene(scene);
    await doc.transform(prune());

    const { min, max } = getBounds(scene);
    const size = max.map((v, i) => v - min[i]);
    if (dry) {
        console.log(t.node.padEnd(26), 'size', size.map((v) => v.toFixed(1)).join(' x '), 'tris', triangles(doc));
        continue;
    }

    // Stand on y=0, centre x/z, scale to real height.
    const s = t.height / size[1];
    pivot.setScale([s, s, s]);
    pivot.setTranslation([-((min[0] + max[0]) / 2) * s, -min[1] * s, -((min[2] + max[2]) / 2) * s]);

    const tris = triangles(doc);
    await doc.transform(
        dedup(),
        weld(),
        ...(tris > MAX_TRIANGLES ? [simplify({ simplifier: MeshoptSimplifier, ratio: MAX_TRIANGLES / tris, error: 0.002 })] : []),
        prune(),
        textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024], quality: 82 }),
        meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
    );

    const b = getBounds(doc.getRoot().getDefaultScene());
    const footprint = Math.max(Math.abs(b.min[0]), b.max[0], Math.abs(b.min[2]), b.max[2]);
    const file = `${OUT}/${t.slug}.glb`;
    await io.write(file, doc);
    console.log(
        t.slug.padEnd(22),
        `${(statSync(file).size / 1e6).toFixed(2)} MB`.padStart(9),
        `tris ${tris} -> ${triangles(doc)}`.padEnd(24),
        `size ${(b.max[0] - b.min[0]).toFixed(0)}x${(b.max[1] - b.min[1]).toFixed(0)}x${(b.max[2] - b.min[2]).toFixed(0)} m`,
        `footprint ${footprint.toFixed(0)} m`,
    );
}
