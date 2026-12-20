// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)

import { lookAtMatrix, perspectiveMatrix, radians, vec3 } from 'mv-redux';
import type { Mat4, Vec3 } from 'mv-redux';

import type { Program } from './program';

export interface CameraOptions {
    position: Vec3,
    target: Vec3,
    fov?: number,      // degrees
    aspect?: number,
    near?: number,
    far?: number,
}

// One static camera with a perspective projection (the assignment says that's enough).
export class Camera {
    public position: Vec3;
    public target: Vec3;
    public fov: number;
    public aspect: number;
    public near: number;
    public far: number;

    public constructor(options: CameraOptions) {
        this.position = options.position;
        this.target = options.target;
        this.fov = options.fov ?? 55;
        this.aspect = options.aspect ?? 1;
        this.near = options.near ?? 0.1;
        this.far = options.far ?? 100;
    }

    public getViewMatrix(): Mat4 {
        return lookAtMatrix(this.position, this.target, vec3(0, 1, 0));
    }

    public getProjectionMatrix(): Mat4 {
        return perspectiveMatrix(radians(this.fov), this.aspect, this.near, this.far);
    }

    // Every program that draws in 3D needs these.
    public applyTo(program: Program): void {
        program.setMat4('uView', this.getViewMatrix());
        program.setMat4('uProjection', this.getProjectionMatrix());
    }
}
