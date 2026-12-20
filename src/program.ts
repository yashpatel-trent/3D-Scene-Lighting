// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)

import { compileShader, linkProgram } from 'mv-redux/init';
import type { Mat3, Mat4, Vec3, Vec4 } from 'mv-redux';

// program class, it hold the shader program so any object can use it to draw instead of each one making there own
export class Program {
    public readonly gl: WebGL2RenderingContext;
    public readonly prog: WebGLProgram;

    // save the uniform locations so we dont look them up every frame
    private locs: Record<string, WebGLUniformLocation | null> = {};

    public constructor(gl: WebGL2RenderingContext, vertSrc: string, fragSrc: string) {
        this.gl = gl;

        // compile both shaders and link them together
        const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
        this.prog = linkProgram(gl, vs, fs);
    }

    public use(): void {
        this.gl.useProgram(this.prog);
    }

    // get the uniform location, if we dont have it yet then look it up and save it
    private getLoc(name: string): WebGLUniformLocation | null {
        if (!(name in this.locs)) {
            this.locs[name] = this.gl.getUniformLocation(this.prog, name);
        }
        return this.locs[name];
    }

    // functions to send each type of uniform, program need to be in use first
    public setMat4(name: string, m: Mat4): void {
        this.gl.uniformMatrix4fv(this.getLoc(name), false, m.flat());
    }

    public setMat3(name: string, m: Mat3): void {
        this.gl.uniformMatrix3fv(this.getLoc(name), false, m.flat());
    }

    public setVec3(name: string, v: Vec3): void {
        this.gl.uniform3fv(this.getLoc(name), v);
    }

    public setVec4(name: string, v: Vec4): void {
        this.gl.uniform4fv(this.getLoc(name), v);
    }

    public setFloat(name: string, num: number): void {
        this.gl.uniform1f(this.getLoc(name), num);
    }

    public setInt(name: string, num: number): void {
        this.gl.uniform1i(this.getLoc(name), num);
    }

    // glsl dont have bool uniform so we send 1 or 0 as int
    public setBool(name: string, on: boolean): void {
        if (on) {
            this.gl.uniform1i(this.getLoc(name), 1);
        } else {
            this.gl.uniform1i(this.getLoc(name), 0);
        }
    }
}