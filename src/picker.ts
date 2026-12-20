// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)

import { decodeId } from './scene-object';

// picker class, it use a hidden framebuffer to find which object the mouse click on
// each object get drawn with a colour that is its id, then we read the pixel under mouse to get the id back
export class Picker {
    private gl: WebGL2RenderingContext;
    private fbo: WebGLFramebuffer;
    private w: number;
    private h: number;

    public constructor(gl: WebGL2RenderingContext, w: number, h: number) {
        this.gl = gl;
        this.w = w;
        this.h = h;

        // empty texture same size as canvas, the ids get drawn in here
        const colorTex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, colorTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

        // depth buffer so the closest object win, not the one that was drawn last
        const depthBuf = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, depthBuf);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);

        // put the texture and depth buffer in the framebuffer
        this.fbo = gl.createFramebuffer()!;
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTex, 0);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthBuf);

        // check if framebuffer is ok
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
            console.error('framebuffer for picking is not working');
        }

        // go back to normal canvas
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    // draw all ids with drawAll then return the id at pixel x, y (0,0 is bottom left)
    public pick(x: number, y: number, drawAll: () => void): number {
        const gl = this.gl;

        gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
        gl.viewport(0, 0, this.w, this.h);

        // black background mean id 0 which is nothing, and no blending or the colours get messed up
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.disable(gl.BLEND);

        drawAll();

        // read the one pixel under the mouse
        const px = new Uint8Array(4);
        gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);

        gl.bindFramebuffer(gl.FRAMEBUFFER, null);

        return decodeId(px);
    }
}

// change mouse position to canvas pixels (like lab 4), y get flipped because webgl start at bottom left
export function mouseToCanvasPixel(canvas: HTMLCanvasElement, e: MouseEvent): [number, number] {
    const box = canvas.getBoundingClientRect();
    const mx = (e.clientX - box.left) * (canvas.width / box.width);
    const my = (e.clientY - box.top) * (canvas.height / box.height);

    const pixelX = Math.floor(mx);
    const pixelY = Math.floor(canvas.height - my - 1);
    return [pixelX, pixelY];
}