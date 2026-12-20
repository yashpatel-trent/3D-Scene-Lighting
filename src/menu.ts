// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)

import { degrees, radians, vec3 } from 'mv-redux';
import type { Vec3 } from 'mv-redux';

import type { SceneObject } from './scene-object';

import './menu.css';

// get a slider and update the number beside it when it move (same like assignment 2)
function getSlider(id: string): HTMLInputElement {
    const s = document.getElementById(id) as HTMLInputElement;
    s.addEventListener('input', () => updateLabel(s));
    return s;
}

// show the slider value with 2 decimals in the span next to it
function updateLabel(s: HTMLInputElement): void {
    const label = s.nextElementSibling as HTMLSpanElement;
    label.innerText = s.valueAsNumber.toFixed(2);
}

function getCheckbox(id: string): HTMLInputElement {
    return document.getElementById(id) as HTMLInputElement;
}

// read 3 sliders (x, y, z) and make a vec3
function readSliders(s: HTMLInputElement[]): Vec3 {
    const x = s[0].valueAsNumber || 0;
    const y = s[1].valueAsNumber || 0;
    const z = s[2].valueAsNumber || 0;
    return vec3(x, y, z);
}

// put a vec3 values into the 3 sliders
function setSliders(s: HTMLInputElement[], v: Vec3): void {
    const vals = [v.x, v.y, v.z];
    for (let i = 0; i < 3; i++) {
        s[i].value = String(vals[i]);
        updateLabel(s[i]);
    }
}

const sliderBox = document.getElementById('transform') as HTMLFieldSetElement;
const nameText = document.getElementById('selected-name') as HTMLElement;

const posSliders = [getSlider('obj-px'), getSlider('obj-py'), getSlider('obj-pz')];
const rotSliders = [getSlider('obj-rx'), getSlider('obj-ry'), getSlider('obj-rz')];   // sliders is in degrees but object use radians
const scaleSliders = [getSlider('obj-sx'), getSlider('obj-sy'), getSlider('obj-sz')];

// the checkboxes at bottom of the menu
export const options = {
    animateLights: getCheckbox('animate-lights'),
    useSpecular: getCheckbox('use-specular'),
    useNormal: getCheckbox('use-normal'),
};

// the object that sliders is controlling right now, null if nothing
let currentObj: SceneObject | null = null;

// get called when a object is clicked, or null when user click empty space
export function selectObject(obj: SceneObject | null, name = 'nothing'): void {
    currentObj = obj;
    nameText.innerText = name;

    // disable the fieldset so all sliders get disabled when nothing selected
    sliderBox.disabled = (obj === null);

    // put the object values in the sliders
    if (obj) {
        setSliders(posSliders, obj.position);
        setSliders(rotSliders, degrees(obj.rotation));
        setSliders(scaleSliders, obj.scale);
    }
}

// when any slider move, update the selected object with all the values
sliderBox.addEventListener('input', () => {
    if (!currentObj) return;
    currentObj.position = readSliders(posSliders);
    currentObj.rotation = radians(readSliders(rotSliders));
    currentObj.scale = readSliders(scaleSliders);
});