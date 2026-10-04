import type { CustomLayerInterface, Map as MlMap } from 'maplibre-gl';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

import type { LandmarkModel } from '../../config/landmarkModels';

/**
 * MapLibre custom layer that draws one glTF landmark model with three.js, sharing the map's WebGL
 * context and depth buffer (so it hides behind/in front of building extrusions correctly). The
 * model is in metres, Y-up, standing on its origin; getMatrixForModel places it at `lngLat`.
 */
export function createLandmarkModelLayer(id: string, model: LandmarkModel, lngLat: [number, number]): CustomLayerInterface {
    let map: MlMap | null = null;
    let renderer: THREE.WebGLRenderer | null = null;
    let disposed = false;
    const scene = new THREE.Scene();
    const camera = new THREE.Camera();

    // Soft sky light plus a warm sun from the south-west so every face reads.
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f99, 2.4));
    const sun = new THREE.DirectionalLight(0xfff4e0, 2.2);
    sun.position.set(-300, 600, 400);
    scene.add(sun);

    return {
        id,
        type: 'custom',
        renderingMode: '3d',
        onAdd(m, gl) {
            map = m;
            renderer = new THREE.WebGLRenderer({ canvas: m.getCanvas(), context: gl, antialias: true });
            renderer.autoClear = false;
            new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(model.url, (gltf) => {
                if (disposed) return;
                gltf.scene.rotation.y = -THREE.MathUtils.degToRad(model.yaw ?? 0);
                scene.add(gltf.scene);
                m.triggerRepaint();
            });
        },
        render(_gl, args) {
            if (!map || !renderer) return;
            const place = new THREE.Matrix4().fromArray(map.transform.getMatrixForModel(lngLat, 0));
            camera.projectionMatrix = new THREE.Matrix4().fromArray(args.defaultProjectionData.mainMatrix).multiply(place);
            renderer.resetState();
            renderer.render(scene, camera);
        },
        onRemove() {
            disposed = true;
            scene.traverse((obj) => {
                if (!(obj instanceof THREE.Mesh)) return;
                obj.geometry.dispose();
                for (const mat of [obj.material].flat() as THREE.MeshStandardMaterial[]) {
                    for (const value of Object.values(mat)) if (value instanceof THREE.Texture) value.dispose();
                    mat.dispose();
                }
            });
            renderer = null;
            map = null;
        },
    };
}
