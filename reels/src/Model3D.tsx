import {ThreeCanvas} from '@remotion/three';
import {useEffect, useState} from 'react';
import * as THREE from 'three';
import {GLTFLoader, type GLTF} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {cancelRender, continueRender, delayRender, staticFile, useVideoConfig} from 'remotion';

export type LoadedModel = {gltf: GLTF; norm: number};

// Load the GLB before the 3D canvas mounts, so the canvas's first rendered frame already contains the model.
// Any Sculta model is centered and scaled so its largest side is 2 units.
export const useGltf = (file: string | null): LoadedModel | null => {
  const [model, setModel] = useState<LoadedModel | null>(null);
  const [handle] = useState(() => (file ? delayRender(file) : null));
  useEffect(() => {
    if (!file) return;
    new GLTFLoader().load(
      staticFile(file),
      (g) => {
        g.scene.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
          if (m && 'envMapIntensity' in m) m.envMapIntensity = 1.2;
        });
        const box = new THREE.Box3().setFromObject(g.scene);
        const size = box.getSize(new THREE.Vector3());
        g.scene.position.sub(box.getCenter(new THREE.Vector3()));
        setModel({gltf: g, norm: 2 / Math.max(size.x, size.y, size.z, 1e-6)});
      },
      undefined,
      (e) => cancelRender(e),
    );
  }, [file]);
  // Runs after the canvas child has mounted and registered its own render wait.
  useEffect(() => {
    if (model && handle !== null) continueRender(handle);
  }, [model, handle]);
  return model;
};

const DEG = Math.PI / 180;

export const Model3D: React.FC<{model: LoadedModel; x: number; y: number; scale: number; spin: number; tilt: number; rotate: [number, number, number]}> = ({model, x, y, scale, spin, tilt, rotate}) => {
  const {width, height} = useVideoConfig();
  return (
    <ThreeCanvas width={width} height={height} style={{position: 'absolute', inset: 0}} camera={{fov: 30, position: [0, 0, 8]}} gl={{antialias: true, alpha: true}}
      onCreated={({gl, scene}) => {
        // Studio reflections so metallic materials read as metal (generated in-scene, no network).
        const pmrem = new THREE.PMREMGenerator(gl);
        scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environmentIntensity = 1.1;
        pmrem.dispose();
      }}>
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 4, 5]} intensity={2.4} color="#fff1d6" />
      <directionalLight position={[-4, 2, -3]} intensity={3} color="#9db7ff" />
      <directionalLight position={[0, -4, 3]} intensity={0.8} color="#ffb347" />
      <group position={[x, y, 0]} scale={scale}>
        <group rotation={[tilt, spin, 0]}>
          <group rotation={[rotate[0] * DEG, rotate[1] * DEG, rotate[2] * DEG]}>
            <group scale={model.norm}>
              <primitive object={model.gltf.scene} />
            </group>
          </group>
        </group>
      </group>
    </ThreeCanvas>
  );
};
