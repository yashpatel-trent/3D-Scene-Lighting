// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)

import { radians, vec3 } from 'mv-redux';

import { Mesh, cubeVertices, planeVertices, pyramidVertices } from './mesh';
import { Material, createTexture, loadImage } from './material';
import { Model } from './scene-object';
import { Light } from './light';

// make all the objects and lights for the scene, it wait for every texture to load first
export async function buildScene(gl: WebGL2RenderingContext) {
    // load all images at same time and wait till they all done (so nothing get drawn half loaded)
    const [crateImg, crateSpecImg, brickImg, brickNormImg, marbleImg, tilesImg] = await Promise.all([
        loadImage(new URL('./textures/crate_diffuse.png', import.meta.url)),
        loadImage(new URL('./textures/crate_specular.png', import.meta.url)),
        loadImage(new URL('./textures/brick_diffuse.png', import.meta.url)),
        loadImage(new URL('./textures/brick_normal.png', import.meta.url)),
        loadImage(new URL('./textures/marble_diffuse.png', import.meta.url)),
        loadImage(new URL('./textures/tiles_diffuse.png', import.meta.url)),
    ]);

    // turn the images into textures
    const crateTex = createTexture(gl, crateImg);
    const crateSpecTex = createTexture(gl, crateSpecImg);
    const brickTex = createTexture(gl, brickImg);
    const brickNormTex = createTexture(gl, brickNormImg);
    const marbleTex = createTexture(gl, marbleImg);
    const tilesTex = createTexture(gl, tilesImg);

    // the shapes, crate and pillar and the light bulbs all use same cube
    const cubeMesh = new Mesh(gl, cubeVertices());
    const pyramidMesh = new Mesh(gl, pyramidVertices());
    const floorMesh = new Mesh(gl, planeVertices(12, 4));

    // materials, crate have specular map (metal shiny, wood not) and brick have normal map (bumpy)
    const crateMat = new Material({ diffuse: crateTex, specular: crateSpecTex, shininess: 32 });
    const brickMat = new Material({ diffuse: brickTex, normal: brickNormTex, shininess: 16 });
    const marbleMat = new Material({ diffuse: marbleTex, shininess: 96 });
    const tilesMat = new Material({ diffuse: tilesTex, shininess: 24 });

    // floor cant be clicked, clicking it is same as clicking nothing
    const floor = new Model({
        name: 'Floor',
        mesh: floorMesh,
        material: tilesMat,
        pickable: false,
    });

    const crate = new Model({
        name: 'Wooden crate',
        mesh: cubeMesh,
        material: crateMat,
        position: vec3(-2.2, 0.75, 0.3),
        rotation: vec3(0, radians(20), 0),
        scale: vec3(1.5, 1.5, 1.5),
    });

    const pillar = new Model({
        name: 'Brick pillar',
        mesh: cubeMesh,
        material: brickMat,
        position: vec3(2.1, 1.25, -0.6),
        rotation: vec3(0, radians(-25), 0),
        scale: vec3(1.4, 2.5, 1.4),
    });

    const pyramid = new Model({
        name: 'Marble pyramid',
        mesh: pyramidMesh,
        material: marbleMat,
        position: vec3(0, 0.8, 1.8),
        scale: vec3(1.6, 1.6, 1.6),
    });

    const models = [floor, crate, pillar, pyramid];

    // 3 lights with different light colours so scene is not too dark
    const redLight = new Light(cubeMesh, { color: vec3(1.0, 0.55, 0.5), orbitRadius: 3.2, orbitHeight: 2.4, orbitOffset: radians(90) });
    const greenLight = new Light(cubeMesh, { color: vec3(0.5, 1.0, 0.6), orbitRadius: 3.2, orbitHeight: 2.7, orbitOffset: radians(210) });
    const blueLight = new Light(cubeMesh, { color: vec3(0.55, 0.65, 1.0), orbitRadius: 3.2, orbitHeight: 2.1, orbitOffset: radians(330) });

    const lights = [redLight, greenLight, blueLight];

    return { models: models, lights: lights };
}