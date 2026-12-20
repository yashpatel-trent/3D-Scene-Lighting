// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)

import { cross, normalize, sub, vec2, vec3 } from 'mv-redux';
import type { Vec2, Vec3 } from 'mv-redux';

// one corner of a triangle: position, tex coord and normal (tangent get added later)
type Corner = [Vec3, Vec2, Vec3];

// each vertex have 11 floats: position 3 + texcoord 2 + normal 3 + tangent 3
const VERTEX_SIZE = 11;

// mesh class hold the buffer and vao, many objects can use the same mesh so data is only on gpu once
export class Mesh {
    private gl: WebGL2RenderingContext;
    private vao: WebGLVertexArrayObject;
    private count: number;

    public constructor(gl: WebGL2RenderingContext, data: Float32Array) {
        this.gl = gl;
        this.count = data.length / VERTEX_SIZE;

        this.vao = gl.createVertexArray()!;
        gl.bindVertexArray(this.vao);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

        const FSIZE = Float32Array.BYTES_PER_ELEMENT;
        const stride = FSIZE * VERTEX_SIZE;

        // position at location 0
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(0);

        // tex coord at location 1
        gl.vertexAttribPointer(1, 2, gl.FLOAT, false, stride, FSIZE * 3);
        gl.enableVertexAttribArray(1);

        // normal at location 2
        gl.vertexAttribPointer(2, 3, gl.FLOAT, false, stride, FSIZE * 5);
        gl.enableVertexAttribArray(2);

        // tangent at location 3 (for normal mapping)
        gl.vertexAttribPointer(3, 3, gl.FLOAT, false, stride, FSIZE * 8);
        gl.enableVertexAttribArray(3);

        gl.bindVertexArray(null);
    }

    public draw(): void {
        this.gl.bindVertexArray(this.vao);
        this.gl.drawArrays(this.gl.TRIANGLES, 0, this.count);
    }
}


// work out the tangent for each triangle and put everything in one Float32Array (formula from learnopengl normal mapping)
function makeVertexData(tris: Corner[][]): Float32Array {
    const data: number[] = [];

    for (const tri of tris) {
        const a = tri[0];
        const b = tri[1];
        const c = tri[2];

        // edges of the triangle and the difference in uv
        const e1 = sub(b[0], a[0]);
        const e2 = sub(c[0], a[0]);
        const uv1 = sub(b[1], a[1]);
        const uv2 = sub(c[1], a[1]);

        const f = 1 / (uv1.x * uv2.y - uv2.x * uv1.y);
        const tx = f * (uv2.y * e1.x - uv1.y * e2.x);
        const ty = f * (uv2.y * e1.y - uv1.y * e2.y);
        const tz = f * (uv2.y * e1.z - uv1.y * e2.z);
        const tangent = normalize(vec3(tx, ty, tz));

        // all 3 corner use same tangent
        for (const corner of tri) {
            data.push(...corner[0], ...corner[1], ...corner[2], ...tangent);
        }
    }

    return new Float32Array(data);
}

// split a square into 2 triangles (same trick like assignment 2)
function quad(tl: Corner, bl: Corner, tr: Corner, br: Corner): Corner[][] {
    return [[tl, bl, tr], [br, tr, bl]];
}


// cube with size 1 in the middle, each side show the full texture
export function cubeVertices(): Float32Array {
    // for each side: the normal, the right direction and the up direction
    const sides = [
        [vec3( 0,  0, +1), vec3(+1, 0,  0), vec3(0, +1,  0)], // front
        [vec3(+1,  0,  0), vec3( 0, 0, -1), vec3(0, +1,  0)], // right
        [vec3(-1,  0,  0), vec3( 0, 0, +1), vec3(0, +1,  0)], // left
        [vec3( 0,  0, -1), vec3(-1, 0,  0), vec3(0, +1,  0)], // back
        [vec3( 0, +1,  0), vec3(+1, 0,  0), vec3(0,  0, -1)], // top
        [vec3( 0, -1,  0), vec3(+1, 0,  0), vec3(0,  0, +1)], // bottom
    ];

    const tris: Corner[][] = [];

    for (const side of sides) {
        const n = side[0];
        const right = side[1];
        const up = side[2];

        // corner position = 0.5 * (normal + sx * right + sy * up)
        function makeCorner(sx: number, sy: number, uv: Vec2): Corner {
            const x = 0.5 * (n.x + sx * right.x + sy * up.x);
            const y = 0.5 * (n.y + sx * right.y + sy * up.y);
            const z = 0.5 * (n.z + sx * right.z + sy * up.z);
            return [vec3(x, y, z), uv, n];
        }

        const tl = makeCorner(-1, +1, vec2(0, 1));
        const bl = makeCorner(-1, -1, vec2(0, 0));
        const tr = makeCorner(+1, +1, vec2(1, 1));
        const br = makeCorner(+1, -1, vec2(1, 0));
        tris.push(...quad(tl, bl, tr, br));
    }

    return makeVertexData(tris);
}


// pyramid with square bottom, bottom is at y = -0.5 and the top point at y = 0.5
export function pyramidVertices(): Float32Array {
    const top = vec3(0, 0.5, 0);
    const bottom = [
        vec3(-0.5, -0.5, +0.5), // front left
        vec3(+0.5, -0.5, +0.5), // front right
        vec3(+0.5, -0.5, -0.5), // back right
        vec3(-0.5, -0.5, -0.5), // back left
    ];

    const tris: Corner[][] = [];

    // the 4 sides, each side have one flat normal
    for (let i = 0; i < 4; i++) {
        const p1 = bottom[i];
        const p2 = bottom[(i + 1) % 4];
        const n = normalize(cross(sub(p2, p1), sub(top, p1)));

        tris.push([
            [p1, vec2(0, 0), n],
            [p2, vec2(1, 0), n],
            [top, vec2(0.5, 1), n],
        ]);
    }

    // the bottom square, normal point down
    const down = vec3(0, -1, 0);
    tris.push(...quad(
        [bottom[0], vec2(0, 1), down],
        [bottom[3], vec2(0, 0), down],
        [bottom[1], vec2(1, 1), down],
        [bottom[2], vec2(1, 0), down],
    ));

    return makeVertexData(tris);
}


// flat floor facing up, size is how wide it is and repeat is how many time the texture repeat
export function planeVertices(size: number, repeat: number): Float32Array {
    const half = size / 2;
    const up = vec3(0, 1, 0);

    const tl: Corner = [vec3(-half, 0, -half), vec2(0, repeat), up];
    const bl: Corner = [vec3(-half, 0, +half), vec2(0, 0), up];
    const tr: Corner = [vec3(+half, 0, -half), vec2(repeat, repeat), up];
    const br: Corner = [vec3(+half, 0, +half), vec2(repeat, 0), up];

    return makeVertexData(quad(tl, bl, tr, br));
}