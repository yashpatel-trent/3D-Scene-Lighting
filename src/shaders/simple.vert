#version 300 es

// COIS-4480H Assignment 3
// Yash Patel (Student ID: 0760718)
//
// Bare-bones vertex shader used by the light bulbs and by the picking pass.
// Only the position is needed (it still uses the same mesh/VAO as everything else).

layout(location = 0) in vec3 aPosition;

uniform mat4 uModel;
uniform mat4 uView;
uniform mat4 uProjection;

void main() {
    gl_Position = uProjection * uView * uModel * vec4(aPosition, 1.0);
}
