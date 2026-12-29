const FULL_SCREEN_VERTEX = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

export type Painter = NonNullable<Awaited<ReturnType<typeof createPainter>>>;

/**
 * Prepares a fragment shader that paints the whole canvas.
 * Draw it with `gl.drawArrays(gl.TRIANGLES, 0, 3)`. Resolves to null if it will not compile
 * or `signal` was aborted in the meantime.
 */
export async function createPainter(
  gl: WebGLRenderingContext,
  fragmentSource: string,
  signal: AbortSignal,
) {
  const program = gl.createProgram();
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    return shader;
  };
  const shaders = [
    compile(gl.VERTEX_SHADER, FULL_SCREEN_VERTEX),
    compile(gl.FRAGMENT_SHADER, fragmentSource),
  ];
  gl.linkProgram(program);
  const discard = () => {
    gl.deleteProgram(program);
    shaders.forEach((shader) => gl.deleteShader(shader));
  };

  await compiled(gl, program, signal);
  if (signal.aborted) {
    discard();
    return null;
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("[webgl]", shaders.map((shader) => gl.getShaderInfoLog(shader)).join("\n"));
    discard();
    return null;
  }
  gl.useProgram(program);

  // One oversized triangle covers the screen.
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  return {
    locate<Name extends string>(names: readonly Name[]) {
      return Object.fromEntries(
        names.map((name) => [name, gl.getUniformLocation(program, name)]),
      ) as Record<Name, WebGLUniformLocation | null>;
    },
    dispose() {
      gl.deleteBuffer(buffer);
      discard();
    },
  };
}

/**
 * Waits for the graphics driver without blocking the page. Asking for the link status
 * straight away would freeze scrolling and taps until the driver is done.
 */
async function compiled(gl: WebGLRenderingContext, program: WebGLProgram, signal: AbortSignal) {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  if (!parallel) return;
  while (
    !signal.aborted &&
    !gl.isContextLost() &&
    !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
  ) {
    await new Promise((resolve) => setTimeout(resolve, 16));
  }
}
