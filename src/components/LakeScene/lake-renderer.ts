import {
    Camera, DataTexture, LinearFilter, Mesh, PlaneGeometry, Scene,
    ShaderMaterial, SRGBColorSpace, Vector2, Vector4, WebGLRenderer,
} from 'three';
import { artMask, cropArt, sunPosition } from './lake-art';
import fragmentShader from './lake-shader.glsl?raw';

export function createLake(canvas: HTMLCanvasElement, poster: HTMLImageElement) {
    const width = poster.naturalWidth;
    const height = poster.naturalHeight;
    const bitmap = document.createElement('canvas');
    bitmap.width = width;
    bitmap.height = height;
    const context = bitmap.getContext('2d');
    if (!context || !width || !height) throw new Error('Lake illustration unavailable');
    context.drawImage(poster, 0, 0);
    const pixels = context.getImageData(0, 0, width, height).data;

    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
    renderer.setClearColor(0x000000, 0);
    const camera = new Camera();
    const scene = new Scene();
    const artAspect = width / height;

    // Upload stable pixel data instead of relying on the lifetime of the decoded DOM image.
    const texture = new DataTexture(new Uint8Array(pixels.buffer), width, height);
    texture.colorSpace = SRGBColorSpace;
    texture.minFilter = LinearFilter;
    texture.magFilter = LinearFilter;
    texture.needsUpdate = true;

    const mask = new DataTexture(artMask(320, 180), 320, 180);
    mask.minFilter = LinearFilter;
    mask.magFilter = LinearFilter;
    mask.needsUpdate = true;

    const ripples = Array.from({ length: 5 }, () => new Vector4(0, 0, -10, 0));
    const uniforms = {
        uArt: { value: texture },
        uMask: { value: mask },
        uCrop: { value: new Vector4(0, 0, 1, 1) },
        uSun: { value: new Vector2(sunPosition.x, sunPosition.y) },
        uAspect: { value: artAspect },
        uTime: { value: 0 },
        uGlow: { value: 0 },
        uRipples: { value: ripples },
    };
    const material = new ShaderMaterial({
        uniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader,
    });
    const plane = new Mesh(new PlaneGeometry(2, 2), material);
    plane.frustumCulled = false;
    scene.add(plane);
    let nextRipple = 0;

    return {
        resize(width: number, height: number) {
            const crop = cropArt(width / height, artAspect);
            uniforms.uCrop.value.set(crop.x, crop.y, crop.width, crop.height);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25, Math.sqrt(840000 / (width * height))));
            renderer.setSize(width, height, false);
            return crop;
        },
        draw(time: number, glow: number) {
            uniforms.uTime.value = time;
            uniforms.uGlow.value = glow;
            renderer.render(scene, camera);
        },
        hasPaintedArt() {
            const gl = renderer.getContext();
            if (gl.isContextLost()) return false;

            // The center of the upper sky always contains opaque artwork in the supported crops.
            const sample = new Uint8Array(4);
            const x = Math.floor(gl.drawingBufferWidth * 0.5);
            const y = Math.floor(gl.drawingBufferHeight * 0.75);
            gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, sample);
            return sample[3] >= 240 && Math.max(sample[0], sample[1], sample[2]) > 24;
        },
        ripple(x: number, y: number, time: number) {
            ripples[nextRipple].set(x, y, time, 1);
            nextRipple = (nextRipple + 1) % ripples.length;
        },
        dispose() {
            plane.geometry.dispose();
            material.dispose();
            texture.dispose();
            mask.dispose();
            renderer.dispose();
        },
    };
}
