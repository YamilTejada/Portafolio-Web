type Point = readonly [x: number, y: number];

// Coordinates are normalized to the painting, with the origin at its top left.
const water: Point[] = [
    [0, .367], [.16, .365], [.29, .36], [.56, .357], [.78, .359], [1, .362],
    [1, .66], [.94, .70], [.90, .73], [.84, .76], [.80, .799],
    [.69, .797], [.60, .785], [.52, .758], [.44, .738], [.34, .710],
    [.25, .682], [.17, .659], [.095, .62], [0, .607],
];
const sky: Point[] = [
    [0, 0], [1, 0], [1, .237], [.90, .244], [.84, .231], [.78, .244],
    [.73, .251], [.68, .266], [.62, .272], [.56, .263], [.50, .254],
    [.45, .248], [.40, .244], [.34, .234], [.29, .233], [.25, .222],
    [.19, .213], [.14, .212], [.10, .198], [.05, .189], [0, .182],
];
const traveler: Point[] = [
    [.307, .366], [.323, .343], [.345, .337], [.359, .347], [.375, .348],
    [.388, .369], [.386, .391], [.371, .424], [.366, .453], [.357, .471],
    [.377, .482], [.394, .503], [.417, .516], [.428, .545], [.425, .568],
    [.426, .663], [.413, .704], [.405, .753], [.380, .749], [.378, .707],
    [.329, .713], [.282, .709], [.258, .688], [.255, .667], [.264, .637],
    [.275, .592], [.278, .535], [.286, .504], [.301, .476], [.312, .461],
    [.317, .454], [.295, .451], [.290, .435], [.296, .409],
];

const hat: Point[] = [
    [.304, .391], [.307, .37], [.319, .349], [.334, .341], [.35, .34],
    [.363, .349], [.376, .351], [.386, .37], [.385, .392], [.373, .418],
    [.356, .437], [.326, .458], [.3, .459], [.292, .448], [.293, .425],
];
const grassesLeft: Point[] = [
    [0, .49], [.026, .471], [.048, .448], [.065, .447], [.069, .471],
    [.059, .5], [.099, .502], [.139, .506], [.147, .526], [.118, .549],
    [.101, .579], [.095, .618], [.058, .645], [0, .636],
];
const grassesRight: Point[] = [
    [.928, .665], [.944, .621], [.951, .579], [.961, .57], [.977, .59],
    [.989, .615], [1, .625], [1, .807], [.96, .805], [.928, .784],
];

const grassesCenter: Point[] = [
    [.428, .802], [.438, .759], [.447, .747], [.455, .755], [.453, .781],
    [.468, .768], [.474, .776], [.471, .807], [.490, .799], [.500, .816],
    [.495, .864], [.470, .879], [.439, .871], [.427, .849],
];

export const sunPosition = { x: .622, y: .263 };

function signedDistance(polygon: Point[], x: number, y: number) {
    let inside = false;
    let nearest = Infinity;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const [ax, ay] = polygon[j];
        const [bx, by] = polygon[i];
        if ((ay > y) !== (by > y) && x < ax + (bx - ax) * (y - ay) / (by - ay)) inside = !inside;
        const dx = bx - ax;
        const dy = by - ay;
        const t = Math.min(1, Math.max(0, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
        nearest = Math.min(nearest, (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2);
    }
    return Math.sqrt(nearest) * (inside ? 1 : -1);
}

function grassDistance(x: number, y: number) {
    const polygon = x < 0.2 ? grassesLeft : x > 0.8 ? grassesRight : grassesCenter;
    return signedDistance(polygon, x, y);
}

export function isWater(x: number, y: number) {
    return signedDistance(water, x, y) > 0
        && signedDistance(traveler, x, y) < 0
        && grassDistance(x, y) < 0;
}

export function artMask(width: number, height: number) {
    const data = new Uint8Array(width * height * 4);
    const strength = (distance: number, feather: number) => Math.round(255 * Math.min(1, Math.max(0, distance / feather)));

    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            const x = (col + .5) / width;
            const y = (row + .5) / height;
            const i = 4 * (row * width + col);
            const figure = signedDistance(traveler, x, y);
            const grasses = grassDistance(x, y);
            data[i] = strength(Math.min(signedDistance(water, x, y), -figure, -grasses), .014);
            data[i + 1] = strength(signedDistance(sky, x, y), .025);
            data[i + 2] = strength(signedDistance(hat, x, y) + .002, .009);
            data[i + 3] = strength(grasses, .009);
        }
    }
    return data;
}

export function cropArt(viewAspect: number, artAspect: number) {
    const width = Math.min(1, viewAspect / artAspect);
    const height = Math.min(1, artAspect / viewAspect);
    return { width, height, x: (1 - width) * .43, y: (1 - height) * .36 };
}
