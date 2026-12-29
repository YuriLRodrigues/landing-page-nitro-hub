/** O mínimo de WebGL para um desenho feito só de pixels: um triângulo que cobre o canvas e o fragment shader. */
export type Pixels = {
  gl: WebGLRenderingContext;
  uniform: (name: string) => WebGLUniformLocation | null;
  resize: (width: number, height: number) => void;
  draw: () => void;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Espera a pessoa parar de rolar: uma travada de 200 ms com a página parada ninguém vê, no meio da rolagem todo mundo vê. */
async function scrollPause(ms = 300) {
  let last = 0;
  const note = () => (last = performance.now());
  note();
  window.addEventListener("scroll", note, { passive: true });
  do {
    await sleep(ms);
    // Depois de um tranco, o relógio chega antes do evento de rolagem: dois quadros dão tempo para ele aparecer.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  } while (performance.now() - last < ms);
  window.removeEventListener("scroll", note);
}

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";

/** Compila sem travar a página: onde o navegador deixa, espera a placa terminar em vez de perguntar na hora. */
export async function createPixels(canvas: HTMLCanvasElement, fragment: string): Promise<Pixels | null> {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false, failIfMajorPerformanceCaveat: true });
  if (!gl) {
    return null;
  }
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      return null;
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  // Perguntar se acabou também segura a página até a placa responder: pergunta pouco, e só com a rolagem parada.
  await sleep(parallel ? 500 : 0);
  await scrollPause();
  while (parallel && !gl.isContextLost() && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) {
    await sleep(150);
    await scrollPause();
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);

  return {
    gl,
    uniform: (name) => gl.getUniformLocation(program, name),
    resize(width, height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    },
    draw: () => gl.drawArrays(gl.TRIANGLES, 0, 3),
  };
}
