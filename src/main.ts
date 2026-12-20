// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)
//
// scene with 3 colour lights (blinn phong) and textures, the crate have a specular map and bricks have normal map
// you can click a object to select it then use the sliders to move, rotate or scale it

import { initCanvas } from 'mv-redux/init';
import { vec3 } from 'mv-redux';

import litVertSource from './shaders/lit.vert';
import litFragSource from './shaders/lit.frag';
import simpleVertSource from './shaders/simple.vert';
import flatFragSource from './shaders/flat.frag';

import { Program } from './program';
import { Camera } from './camera';
import { applyLights, type Light } from './light';
import { Picker, mouseToCanvasPixel } from './picker';
import { buildScene } from './scene';
import { options, selectObject } from './menu';
import type { Model } from './scene-object';

// this need to be same as NUM_LIGHTS in lit.frag
const NUM_LIGHTS = 3;

const canvas = document.querySelector('canvas')!;
const gl = initCanvas(canvas);
gl.enable(gl.DEPTH_TEST);

// mainProg is for objects with lighting, colorProg is just solid colour for the bulbs and picking
const mainProg = new Program(gl, litVertSource, litFragSource);
const colorProg = new Program(gl, simpleVertSource, flatFragSource);

const cam = new Camera({
    position: vec3(0, 4.6, 8.2),
    target: vec3(0, 0.9, 0),
    fov: 55,
    aspect: canvas.width / canvas.height,
});

const picker = new Picker(gl, canvas.width, canvas.height);

// wait for all textures to load first then start
buildScene(gl).then(scene => start(scene.models, scene.lights));

function start(objects: Model[], lights: Light[]) {
    // just a warning if number of lights is wrong
    if (lights.length !== NUM_LIGHTS) {
        console.warn('number of lights dont match the shader');
    }

    // these never change so only set one time
    mainProg.use();
    mainProg.setFloat('uAmbientStrength', 0.08);
    mainProg.setFloat('uDefaultSpecular', 0.35);

    let currentObj: Model | null = null;
    let lightAngle = 0;
    let prevTime = 0;

    function render(time: number) {
        // how much time pass since last frame
        const dt = time - prevTime;
        prevTime = time;

        // move the lights if the checkbox is ticked
        if (options.animateLights.checked) {
            lightAngle = lightAngle + dt * 0.0004;
        }
        for (const lt of lights) {
            lt.update(lightAngle);
        }

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0.08, 0.09, 0.12, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        // draw all the objects with lighting and textures
        mainProg.use();
        cam.applyTo(mainProg);
        mainProg.setVec3('uCameraPosition', cam.position);
        applyLights(mainProg, lights);

        for (const obj of objects) {
            obj.draw(mainProg, time, options.useSpecular.checked, options.useNormal.checked);
        }

        // draw the small light cubes
        colorProg.use();
        cam.applyTo(colorProg);
        for (const lt of lights) {
            lt.drawBulb(colorProg);
        }

        requestAnimationFrame(render);
    }

    requestAnimationFrame(render);

    // when click, draw the ids in the hidden framebuffer and check what colour is under the mouse
    canvas.addEventListener('click', e => {
        const [mouseX, mouseY] = mouseToCanvasPixel(canvas, e);

        const clickedId = picker.pick(mouseX, mouseY, () => {
            colorProg.use();
            cam.applyTo(colorProg);
            for (const obj of objects) obj.drawId(colorProg);
            for (const lt of lights) lt.drawId(colorProg);
        });

        // unselect the old object first
        if (currentObj) {
            currentObj.selected = false;
        }

        // find the object that have the clicked id
        currentObj = null;
        for (const obj of objects) {
            if (obj.pickable && obj.id === clickedId) {
                currentObj = obj;
            }
        }

        if (currentObj) {
            currentObj.selected = true;
            selectObject(currentObj, currentObj.name);
        } else {
            selectObject(null);
        }
    });
}