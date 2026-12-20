// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)

import { mult, normalMatrix, rotationMatrix, scaleMatrix, translationMatrix, vec3, vec4 } from 'mv-redux';
import type { Mat4, Vec3, Vec4 } from 'mv-redux';

import type { Mesh } from './mesh';
import type { Material } from './material';
import type { Program } from './program';

// position, rotation and scale for a object (rotation is in radians)
export interface TransformOptions {
    position?: Vec3,
    rotation?: Vec3,
    scale?: Vec3,
}

// same as SceneObject from assignment 2, it have position, rotation and scale
export class SceneObject {
    public position: Vec3;
    public rotation: Vec3;
    public scale: Vec3;

    public constructor(opts: TransformOptions = {}) {
        // default values if nothing is given
        this.position = vec3(0, 0, 0);
        this.rotation = vec3(0, 0, 0);
        this.scale = vec3(1, 1, 1);

        if (opts.position) this.position = opts.position;
        if (opts.rotation) this.rotation = opts.rotation;
        if (opts.scale) this.scale = opts.scale;
    }

    // model matrix is T * R * S, and rotation is Z * Y * X (same order like assignment 2)
    public getModelMatrix(): Mat4 {
        const rotX = rotationMatrix('x', this.rotation.x);
        const rotY = rotationMatrix('y', this.rotation.y);
        const rotZ = rotationMatrix('z', this.rotation.z);
        const rot = mult(mult(rotZ, rotY), rotX);

        const trans = translationMatrix(this.position);
        const scl = scaleMatrix(this.scale);

        return mult(mult(trans, rot), scl);
    }
}

// extra things a model need, pickable false mean you cant click on it
export interface ModelOptions extends TransformOptions {
    name: string,
    mesh: Mesh,
    material: Material,
    pickable?: boolean,
}

// model is a object you can see and click, it use a mesh for the shape and a material for the textures
export class Model extends SceneObject {
    private static idCounter = 1;   // start at 1 because 0 mean nothing was clicked

    public readonly id: number;
    public name: string;
    public mesh: Mesh;
    public material: Material;
    public pickable: boolean;
    public selected = false;

    public constructor(opts: ModelOptions) {
        super(opts);

        // give each model its own id
        this.id = Model.idCounter;
        Model.idCounter++;

        this.name = opts.name;
        this.mesh = opts.mesh;
        this.material = opts.material;

        this.pickable = true;
        if (opts.pickable === false) this.pickable = false;
    }

    // normal draw with lighting, time is just for making the selected object glow
    public draw(prog: Program, time: number, specOn: boolean, normalOn: boolean): void {
        const modelMat = this.getModelMatrix();
        prog.setMat4('uModel', modelMat);
        prog.setMat3('uNormalMatrix', normalMatrix(modelMat, true));

        // if selected make it glow and pulse, else no glow
        let glow = 0;
        if (this.selected) {
            glow = 0.16 + 0.08 * Math.sin(time * 0.006);
        }
        prog.setVec3('uHighlight', vec3(glow, glow, glow * 0.6));

        this.material.bind(prog, specOn, normalOn);
        this.mesh.draw();
    }

    // draw for picking, whole object is one colour that is the id
    // if not pickable it get drawn as 0 so it still hide things behind it
    public drawId(prog: Program): void {
        let idToDraw = 0;
        if (this.pickable) {
            idToDraw = this.id;
        }

        prog.setMat4('uModel', this.getModelMatrix());
        prog.setVec4('uColor', encodeId(idToDraw));
        this.mesh.draw();
    }
}


// turn id into a colour, split the id in 3 parts for red, green and blue (each one 0 to 255)
export function encodeId(id: number): Vec4 {
    const r = id % 256;
    const g = Math.floor(id / 256) % 256;
    const b = Math.floor(id / 65536) % 256;
    return vec4(r / 255, g / 255, b / 255, 1);
}

// turn the pixel colour back into the id
export function decodeId(px: Uint8Array): number {
    return px[0] + px[1] * 256 + px[2] * 65536;
}