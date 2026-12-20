// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)

import type { Program } from './program';

// load a image from url, it work with vite url string or new URL()
export function loadImage(url: URL | string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject('could not load image ' + url);
        img.src = url.toString();
    });
}

// make a texture from the image, it repeat and use mipmaps
export function createTexture(gl: WebGL2RenderingContext, img: HTMLImageElement): WebGLTexture {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);

    // flip the image because images start from top but texture coords start from bottom
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);

    // mipmaps and repeat settings
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);

    return tex;
}

// what textures a material can have, only diffuse is needed
export interface MaterialOptions {
    diffuse: WebGLTexture,
    specular?: WebGLTexture,
    normal?: WebGLTexture,
    shininess?: number,
}

// material class, hold all the texture maps and shininess for one object
export class Material {
    public diffuse: WebGLTexture;
    public specular: WebGLTexture | null;
    public normal: WebGLTexture | null;
    public shininess: number;

    public constructor(opts: MaterialOptions) {
        this.diffuse = opts.diffuse;
        this.specular = null;
        this.normal = null;
        this.shininess = 32;   // default shininess if not given

        if (opts.specular) this.specular = opts.specular;
        if (opts.normal) this.normal = opts.normal;
        if (opts.shininess) this.shininess = opts.shininess;
    }

    // bind each texture to its own unit (diffuse 0, specular 1, normal 2) and send uniforms
    public bind(prog: Program, specOn = true, normalOn = true): void {
        const gl = prog.gl;

        // diffuse texture on unit 0
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.diffuse);
        prog.setInt('uDiffuseMap', 0);

        // specular texture on unit 1, only use it if checkbox is on and object have one
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, this.specular);
        prog.setInt('uSpecularMap', 1);
        prog.setBool('uUseSpecularMap', specOn && this.specular !== null);

        // normal map on unit 2, same thing as specular
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, this.normal);
        prog.setInt('uNormalMap', 2);
        prog.setBool('uUseNormalMap', normalOn && this.normal !== null);

        prog.setFloat('uShininess', this.shininess);
    }
}