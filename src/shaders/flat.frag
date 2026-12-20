#version 300 es

// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)
//
// Solid colour with no shading. Used for the light bulbs (they shouldn't be lit by themselves),
// and also for the picking pass, where the "colour" is really an encoded object ID.

precision highp float;

uniform vec4 uColor;

out vec4 fColor;

void main() {
    fColor = uColor;
}
