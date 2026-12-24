import type { M4, V3 } from "./math";
import { cross, lookAt, mulM, norm, ortho } from "./math";

/** 頂点：位置3・向き3・uv2・色4（a＝種類）・裏の色などの予備1 ＝ 13 */
export const STRIDE = 13;
export const MAX_LIGHTS = 4;

const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 t; layout(location=3) in vec4 c; layout(location=4) in float e;
uniform mat4 M; out vec3 P; out vec3 N; out vec2 T; out vec4 C; out float E;
void main(){ P=p; N=n; T=t; C=c; E=e; gl_Position=M*vec4(p,1.); }`;

const FS_DEPTH = `#version 300 es
precision mediump float; in vec2 T; in vec4 C; in vec3 P; in vec3 N; in float E; uniform sampler2D A; out vec4 o;
void main(){ if(C.a<2.5 && texture(A,T).a<.5) discard; o=vec4(1.); }`;

/* 種類：0＝絵のある紙（裏は無地） 1＝切り口（無地・形だけ絵から） 3＝無地の四角 4＝机（影だけ受ける） */
const FS = `#version 300 es
precision highp float; precision highp sampler2D;
in vec3 P; in vec3 N; in vec2 T; in vec4 C; in float E;
uniform sampler2D A; uniform sampler2D G; uniform sampler2D S;
uniform mat4 L[4]; uniform vec4 D[4]; uniform vec3 K[4]; uniform float R[4]; uniform int K0; uniform vec3 eye; uniform vec3 page; uniform float seed; uniform vec3 fill;
out vec4 o;
/* 影の深さは、自分で読んでくらべる（sampler2DShadow は、iPhone のシミュレータで、いつも0になる） */
float lit(vec2 u, float z){ return step(z, texture(S,u).r); }
vec3 t1, t2; // 紙の面にそった2つの向き
float vis(int i, vec3 q){
  vec4 h=L[i]*vec4(q,1.); vec3 s=h.xyz*.5+.5; if(any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998)))||s.z>.999) return 1.;
  vec2 of=vec2(float(i&1),float(i>>1))*.5; vec2 b=s.xy*.5+of; float r=R[i];
  // ぼかした影が、その紙自身に落ちないように、紙の傾きの分だけ深さをずらしてくらべる
  vec3 da=mat3(L[i])*t1, db=mat3(L[i])*t2; float de=da.x*db.y-da.y*db.x; vec2 gz=abs(de)<1e-5?vec2(0.):clamp(vec2(da.z*db.y-db.z*da.y,db.z*da.x-da.z*db.x)/de,-6.,6.);
  float a=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283, v=0.;
  for(int k=0;k<10;k++){ float f=float(k)+.5, d=sqrt(f/10.)*r, g=f*2.39996+a; vec2 w=vec2(cos(g),sin(g))*d, u=clamp(b+w,of+.001,of+.499); v+=lit(u,s.z+dot(gz,w)*2.); }
  return v/10.;
}
void main(){
  vec4 x=texture(A,T); vec3 col; float a=1.; int k=int(C.a+.5);
  vec3 V=normalize(eye-P), n=normalize(N); bool back=dot(n,V)<0.; 
  if(k<2){ float w=max(fwidth(x.a),.02); a=clamp((x.a-.5)/w+.5,0.,1.); if(a<.04) discard; }
  col = k==0 ? mix(x.rgb/max(x.a,.02),C.rgb,back?.22:0.) : C.rgb;
  if(back) n=-n; t1=normalize(abs(n.y)>.9?cross(n,vec3(1.,0.,0.)):cross(n,vec3(0.,1.,0.))); t2=cross(n,t1);
  vec4 g=texture(G,(abs(n.y)>.7?P.xz:abs(n.x)>.7?P.zy:P.xy)*vec2(1.7)+n.xy*.13); vec2 gg=(g.xy-.5);
  vec3 m=normalize(n+vec3(gg.x,gg.y,(gg.x-gg.y)*.6)*(k==4?0.:.16)); col*=k==4?1.:1.+(g.z-.5)*.075;
  vec3 s=vec3(0.); float vs=0.;
  for(int i=0;i<4;i++){
    float f=dot(m,D[i].xyz), h=dot(n,D[i].xyz); 
    vec3 q=P+n*(.004+.010*(1.-abs(h)))*(h>=0.?1.:-1.);
    float v=vis(i,q); if(k==4&&i>=K0) v=mix(v,1.,smoothstep(.1,1.1,length(max(abs(P.xz)-vec2(1.27,.78),0.))));   // 机の上の、空からの影は、本から離れるほど消える
    float lam=max(f,0.);
    float tr=k==4?0.:max(-h,0.)*.20;             // 紙は少しだけ光を通す
    s+=K[i]*(lam+tr)*v; vs+=v*D[i].w;
  }
  float up=n.y*.5+.5; s+=k==4?fill:mix(page*page,vec3(1.),up)*fill*2.6*(.55+.45*vs);
  o=vec4(col*s,a);
  if(k==4) o.rgb=C.rgb*s;
}`;

const VS2 = `#version 300 es
out vec2 T; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); T=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const FS_MIX = `#version 300 es
precision highp float; in vec2 T; uniform sampler2D A; uniform sampler2D B; uniform float k; out vec4 o; void main(){ o=mix(texture(A,T),texture(B,T),k); }`;
/* 仕上げ：明るさを画面の色に直す。机は、影のない所がページの背景色とぴったり同じになる */
const FS_OUT = `#version 300 es
precision highp float; in vec2 T; uniform sampler2D A; uniform vec3 bg; uniform vec4 fade; out vec4 o;
vec3 enc(vec3 c){ c=clamp(c,0.,1.); return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
void main(){ vec3 c=texture(A,T).rgb; c=c/(1.+max(max(c.r,max(c.g,c.b))-1.,0.)); vec3 e=enc(c);
  float f=smoothstep(0.,fade.x,T.y)*smoothstep(0.,fade.y,1.-T.y); e=mix(bg,e,f);
  float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453); o=vec4(e+(n-.5)/255.,1.); }`;

function prog(gl: WebGL2RenderingContext, v: string, f: string) {
    const p = gl.createProgram()!;
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) { const h = gl.createShader(t)!; gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); }
    gl.linkProgram(p);
    return p;
}
const uni = (gl: WebGL2RenderingContext, p: WebGLProgram) => { const c: Record<string, WebGLUniformLocation | null> = {}; return (n: string) => (n in c ? c[n] : (c[n] = gl.getUniformLocation(p, n))); };

export type Batch = { tex: WebGLTexture; from: number; n: number; shadow: boolean };
export type Light = { d: V3; w: number; c: V3; r: number };

export class Paper {
    gl: WebGL2RenderingContext;
    private pD; private pM; private pX; private pO; private uD; private uM; private uX; private uO;
    private vao; private vbo; private none; white: WebGLTexture; private grain: WebGLTexture;
    private sh: WebGLTexture; private shF: WebGLFramebuffer; readonly SM: number;
    private ms: WebGLFramebuffer | null = null; private rb: WebGLRenderbuffer[] = [];
    private rt: { t: WebGLTexture; f: WebGLFramebuffer }[] = []; private cur = 0;
    w = 0; h = 0; half: boolean; aniso = 0; private AN: EXT_texture_filter_anisotropic | null;

    constructor(cv: HTMLCanvasElement, small: boolean) {
        const gl = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
        if (!gl) throw new Error("no webgl2");
        this.gl = gl;
        this.half = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
        this.AN = gl.getExtension("EXT_texture_filter_anisotropic"); if (this.AN) this.aniso = Math.min(8, gl.getParameter(this.AN.MAX_TEXTURE_MAX_ANISOTROPY_EXT));
        this.pD = prog(gl, VS, FS_DEPTH); this.pM = prog(gl, VS, FS); this.pX = prog(gl, VS2, FS_MIX); this.pO = prog(gl, VS2, FS_OUT);
        this.uD = uni(gl, this.pD); this.uM = uni(gl, this.pM); this.uX = uni(gl, this.pX); this.uO = uni(gl, this.pO);
        this.vao = gl.createVertexArray()!; this.vbo = gl.createBuffer()!; this.none = gl.createVertexArray()!;
        gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
        let o = 0; [3, 3, 2, 4, 1].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, STRIDE * 4, o); o += n * 4; });
        this.white = this.texture({ width: 1, height: 1, data: new Uint8Array([255, 255, 255, 255]) }, false);
        this.grain = this.makeGrain();
        this.SM = small ? 2048 : 4096;
        this.sh = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.sh); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.SM, this.SM);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        this.shF = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, this.shF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.sh, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    }

    /** 描く部品（シェーダ）の準備を、画面を止めずに待つ。待たずに使うと、はじめて来た時だけ1秒近く固まる */
    async warm() {
        const gl = this.gl, x = gl.getExtension("KHR_parallel_shader_compile"), all = [this.pD, this.pM, this.pX, this.pO];
        if (x) for (let i = 0; i < 400 && !all.every((p) => gl.getProgramParameter(p, x.COMPLETION_STATUS_KHR)); i++) await new Promise((r) => setTimeout(r, 16));
        for (const p of [this.pD, this.pM, this.pX, this.pO]) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("shader " + gl.getProgramInfoLog(p) + gl.getAttachedShaders(p)!.map((s) => gl.getShaderInfoLog(s)).join());
        gl.useProgram(this.pD); gl.uniform1i(this.uD("A"), 0);
        gl.useProgram(this.pM); gl.uniform1i(this.uM("A"), 0); gl.uniform1i(this.uM("G"), 1); gl.uniform1i(this.uM("S"), 2);
        gl.useProgram(this.pX); gl.uniform1i(this.uX("A"), 0); gl.uniform1i(this.uX("B"), 1); gl.useProgram(this.pO); gl.uniform1i(this.uO("A"), 0);
    }

    texture(src: TexImageSource | { width: number; height: number; data: Uint8Array }, mip = true, old?: WebGLTexture): WebGLTexture {
        const gl = this.gl, t = old || gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        if ("data" in src && src.data instanceof Uint8Array) gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, src.width, src.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, src.data as Uint8Array);
        else gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, src as TexImageSource);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); if (this.AN) gl.texParameterf(gl.TEXTURE_2D, this.AN.TEXTURE_MAX_ANISOTROPY_EXT, this.aniso); }
        else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        return t;
    }

    /** 紙の繊維（向きのゆらぎと、明るさのむら）。短い線をたくさん重ねて作る */
    private makeGrain() {
        const gl = this.gl, S = 256, H = new Float32Array(S * S); let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
        for (let i = 0; i < 5200; i++) { let x = rnd() * S, y = rnd() * S, a = rnd() * 6.283; const l = 4 + rnd() * 16, v = (rnd() - 0.45) * 0.55; for (let k = 0; k < l; k++) { H[((y | 0) & 255) * S + ((x | 0) & 255)] += v; x += Math.cos(a); y += Math.sin(a); a += (rnd() - 0.5) * 0.3; } }
        for (let p = 0; p < 1; p++) { const c = H.slice(); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let s = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) s += c[((y + j) & 255) * S + ((x + i) & 255)]; H[y * S + x] = s / 9; } }
        const d = new Uint8Array(S * S * 4), g = (x: number, y: number) => H[(y & 255) * S + (x & 255)], q = (v: number) => Math.max(0, Math.min(255, v));
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4; d[i] = q(128 + (g(x + 1, y) - g(x - 1, y)) * 150); d[i + 1] = q(128 + (g(x, y + 1) - g(x, y - 1)) * 150); d[i + 2] = q(128 + g(x, y) * 90); d[i + 3] = 255; }
        const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D);
        for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        return t;
    }

    resize(w: number, h: number) {
        if (w === this.w && h === this.h) return;
        const gl = this.gl; this.w = w; this.h = h; const F = this.half ? gl.RGBA16F : gl.RGBA8;
        this.rb.forEach((r) => gl.deleteRenderbuffer(r)); this.rt.forEach((r) => { gl.deleteTexture(r.t); gl.deleteFramebuffer(r.f); }); if (this.ms) gl.deleteFramebuffer(this.ms);
        const max = gl.getInternalformatParameter(gl.RENDERBUFFER, F, gl.SAMPLES), sm = Math.min(4, max && max.length ? Math.max(...max) : 0);
        this.ms = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms);
        const c = gl.createRenderbuffer()!, d = gl.createRenderbuffer()!; this.rb = [c, d];
        gl.bindRenderbuffer(gl.RENDERBUFFER, c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, sm, F, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
        gl.bindRenderbuffer(gl.RENDERBUFFER, d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, sm, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
        this.rt = [0, 1, 2].map(() => {
            const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, F, w, h);
            for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
            for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
            const f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f };
        });
    }

    upload(v: Float32Array, n: number) { const gl = this.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo); gl.bufferData(gl.ARRAY_BUFFER, v.subarray(0, n), gl.DYNAMIC_DRAW); }

    /** 1コマ描く。mix＝前の絵にまぜる割合（1＝入れかえ） */
    draw(B: Batch[], view: M4, proj: M4, eye: V3, lights: Light[], c: V3, r: number, o: { sky: number; mix: number; page: V3; bg: V3; bgl: V3; fill: V3; fade: [number, number] }) {
        const gl = this.gl, S = this.SM / 2; gl.bindVertexArray(this.vao); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.activeTexture(gl.TEXTURE0);
        // 影
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.shF); gl.useProgram(this.pD); gl.viewport(0, 0, this.SM, this.SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 2);
        const LM: M4[] = lights.map((l) => { const up: V3 = Math.abs(l.d[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0]; const e: V3 = [c[0] + l.d[0] * 4, c[1] + l.d[1] * 4, c[2] + l.d[2] * 4]; void cross; void norm; return mulM(ortho(r, 1, 7.5), lookAt(e, c, up)); });
        LM.forEach((m, i) => { gl.viewport((i & 1) * S, (i >> 1) * S, S, S); gl.uniformMatrix4fv(this.uD("M"), false, m); for (const b of B) if (b.shadow) { gl.bindTexture(gl.TEXTURE_2D, b.tex); gl.drawArrays(gl.TRIANGLES, b.from, b.n); } });
        gl.disable(gl.POLYGON_OFFSET_FILL);
        // 本体
        gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms); gl.viewport(0, 0, this.w, this.h); gl.clearColor(o.bgl[0], o.bgl[1], o.bgl[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(this.pM);
        gl.uniformMatrix4fv(this.uM("M"), false, mulM(proj, view)); gl.uniform3fv(this.uM("eye"), eye); gl.uniform3fv(this.uM("page"), o.page); gl.uniform3fv(this.uM("fill"), o.fill); gl.uniform1i(this.uM("K0"), o.sky);
        const fl = new Float32Array(64), fd = new Float32Array(16), fk = new Float32Array(12), fr = new Float32Array(4);
        lights.forEach((l, i) => { fl.set(LM[i], i * 16); fd.set([...l.d, l.w], i * 4); fk.set(l.c, i * 3); fr[i] = l.r; });
        gl.uniformMatrix4fv(this.uM("L"), false, fl); gl.uniform4fv(this.uM("D"), fd); gl.uniform3fv(this.uM("K"), fk); gl.uniform1fv(this.uM("R"), fr);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.grain); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.sh); gl.activeTexture(gl.TEXTURE0);
        gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
        for (const b of B) { gl.bindTexture(gl.TEXTURE_2D, b.tex); gl.drawArrays(gl.TRIANGLES, b.from, b.n); }
        gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.disable(gl.DEPTH_TEST);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.rt[2].f); gl.blitFramebuffer(0, 0, this.w, this.h, 0, 0, this.w, this.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
        // 重ねる
        gl.bindVertexArray(this.none); const nx = 1 - this.cur; gl.bindFramebuffer(gl.FRAMEBUFFER, this.rt[nx].f); gl.useProgram(this.pX); gl.uniform1f(this.uX("k"), o.mix);
        gl.bindTexture(gl.TEXTURE_2D, this.rt[this.cur].t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.rt[2].t); gl.activeTexture(gl.TEXTURE0); gl.drawArrays(gl.TRIANGLES, 0, 3); this.cur = nx;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(this.pO); gl.uniform3fv(this.uO("bg"), o.bg); gl.uniform4f(this.uO("fade"), o.fade[0], o.fade[1], 0, 0); gl.bindTexture(gl.TEXTURE_2D, this.rt[nx].t); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
}
