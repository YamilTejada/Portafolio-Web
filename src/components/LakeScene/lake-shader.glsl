varying vec2 vUv;
uniform sampler2D uArt;
uniform sampler2D uMask;
uniform vec4 uCrop;
uniform vec2 uSun;
uniform float uAspect;
uniform float uTime;
uniform float uGlow;
uniform vec4 uRipples[5];

// A short wave packet travels outwards after a gentle initial disturbance.
float ringProfile(float distanceFromTouch, float age, float delay) {
    float travel = max(age - delay, 0.0);
    float radius = 0.0025 + travel * 0.125;
    float width = 0.004 + travel * 0.008;
    float front = (distanceFromTouch - radius) / width;
    float onset = smoothstep(0.0, 0.10, age - delay);
    return sin(front * 2.3) * exp(-front * front * 0.9) * onset;
}

void main() {
    vec2 uv = uCrop.xy + vec2(vUv.x, 1.0 - vUv.y) * uCrop.zw;
    vec4 mask = texture2D(uMask, uv);
    vec2 metric = vec2(uAspect, 1.0);
    float sunDistance = length((uv - uSun) * metric);
    float water = mask.r;
    float sky = mask.g;
    float hat = mask.b;
    float plants = mask.a;
    float depth = max(uv.y - 0.353, 0.0);
    float perspective = 0.2 + smoothstep(0.0, 0.36, depth) * 0.8;

    // Advect the painted cloud banks at different speeds, leaving the disk steady.
    float cloudDrift = mix(sin(uTime * 0.12) * 0.038, sin(uTime * 0.15) * 0.053, smoothstep(0.11, 0.29, uv.y));
    float cloudWeight = sky * smoothstep(0.044, 0.105, sunDistance);
    vec2 displacement = vec2(cloudDrift * cloudWeight, 0.0);

    // Low-amplitude, perspective-compressed movement across the surface texture.
    float waveA = sin(uv.y * 118.0 + uv.x * 15.0 - uTime * 1.85);
    float waveB = sin(uv.y * 204.0 - uv.x * 37.0 + uTime * 1.3);
    vec2 surface = vec2(waveA * 0.0029 + waveB * 0.0014, waveB * 0.00135) * perspective;
    vec2 rippleOffset = vec2(0.0);
    float crest = 0.0;

    for (int i = 0; i < 5; i++) {
        vec4 impulse = uRipples[i];
        float age = max(uTime - impulse.z, 0.0);
        vec2 delta = (uv - impulse.xy) * metric;
        float distanceToTouch = length(delta);
        float rise = mix(0.19, 1.0, smoothstep(0.04, 0.33, age));
        float falloff = 1.0 - smoothstep(0.65, 1.95, age);
        float ring = (ringProfile(distanceToTouch, age, 0.0) +
                      0.38 * ringProfile(distanceToTouch, age, 0.18)) * rise * falloff * impulse.w;
        rippleOffset += delta / max(distanceToTouch, 0.008) * ring * 0.006 / metric;
        crest += max(0.0, ring);
    }

    displacement += (surface + clamp(rippleOffset, vec2(-0.007), vec2(0.007))) * water;

    // Keep the hat on its pivot and leave roots anchored while tips sway.
    vec2 brim = (uv - vec2(0.344, 0.439)) * metric;
    float breeze = sin(uTime * 0.92) * 0.023 + sin(uTime * 0.39) * 0.013;
    displacement += vec2(brim.y, -brim.x) * breeze * hat / metric;

    float root = uv.x < 0.2 ? 0.635 : uv.x > 0.8 ? 0.805 : 0.873;
    float tip = smoothstep(0.0, 0.13, root - uv.y);
    float sway = sin(uTime * 1.32 + uv.x * 12.0) * 0.0035 + sin(uTime * 0.63 + uv.y * 7.0) * 0.0016;
    displacement += vec2(sway, abs(sway) * 0.18) * tip * plants;

    vec4 illustration = texture2D(uArt, clamp(uv + displacement, vec2(0.001), vec2(0.999)));
    // Leave the HTML poster visible if the GPU stops supplying the texture.
    if (illustration.a < 0.5 || max(illustration.r, max(illustration.g, illustration.b)) < 0.004) discard;
    vec3 paint = illustration.rgb;

    float gold = exp(-abs((uv.x - uSun.x) * uAspect) / (0.05 + depth * 0.30));
    float shimmer = (0.38 + waveA * waveB * 0.30) * gold * water;
    paint += vec3(0.30, 0.135, 0.024) * shimmer * (0.18 + uGlow * 0.8);
    paint += mix(vec3(0.16, 0.29, 0.31), vec3(0.58, 0.35, 0.10), gold) * min(crest, 1.0) * water * 0.11;
    paint += vec3(0.64, 0.28, 0.047) * exp(-sunDistance * 15.0) * sky * (uGlow * 0.61 + (0.5 + 0.5 * sin(uTime * 0.17)) * 0.10);

    gl_FragColor = vec4(paint, 1.0);
    #include <colorspace_fragment>
}
