// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)

import { mult, scaleMatrix, translationMatrix, vec3, vec4 } from 'mv-redux';
import type { Vec3 } from 'mv-redux';

import type { Mesh } from './mesh';
import type { Program } from './program';

// settings for each light, the lights go in a circle around the middle
export interface LightOptions {
    color: Vec3,
    orbitRadius: number,   // how big the circle is
    orbitHeight: number,   // how high the light is
    orbitOffset: number,   // start angle so the lights dont be on top of each other
}

// point light class, it also draw a small cube where the light is
export class Light {
    public color: Vec3;
    public position: Vec3 = vec3(0, 0, 0);

    private radius: number;
    private height: number;
    private startAngle: number;
    private cube: Mesh;
    private size = 0.18;

    public constructor(cube: Mesh, opts: LightOptions) {
        this.cube = cube;
        this.color = opts.color;
        this.radius = opts.orbitRadius;
        this.height = opts.orbitHeight;
        this.startAngle = opts.orbitOffset;
        this.update(0);
    }

    // move the light around the circle, angle is in radians
    public update(angle: number): void {
        const ang = angle + this.startAngle;
        const x = this.radius * Math.cos(ang);
        const y = this.height + 0.4 * Math.sin(ang * 2);   // make it go up and down a little
        const z = this.radius * Math.sin(ang);
        this.position = vec3(x, y, z);
    }

    // send position and color to uLights[i] in the shader
    public sendToShader(prog: Program, i: number): void {
        prog.setVec3(`uLights[${i}].position`, this.position);
        prog.setVec3(`uLights[${i}].color`, this.color);
    }

    // model matrix for the small cube, move it to light position and make it small
    private getMatrix() {
        return mult(translationMatrix(this.position), scaleMatrix(this.size));
    }

    // draw the cube with the light color, no lighting on it
    public drawBulb(prog: Program): void {
        prog.setMat4('uModel', this.getMatrix());
        prog.setVec4('uColor', vec4(this.color.x, this.color.y, this.color.z, 1));
        this.cube.draw();
    }

    // for picking the bulb is id 0 so it cant be selected but it still block things behind it
    public drawId(prog: Program): void {
        prog.setMat4('uModel', this.getMatrix());
        prog.setVec4('uColor', vec4(0, 0, 0, 0));
        this.cube.draw();
    }
}

// loop all the lights and send them to the shader
export function applyLights(prog: Program, lights: Light[]): void {
    for (let i = 0; i < lights.length; i++) {
        lights[i].sendToShader(prog, i);
    }
}