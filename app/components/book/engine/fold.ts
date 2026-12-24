import { V3, add, mad, mul, norm, DEG, clamp, smooth } from "./math";
/**
 * 飛び出す絵本の折り紙。
 * 本の座標：x＝右、y＝上、z＝手前。背（とじ目）は z 軸。ページの角度 th は、右に寝ている時 0、左に寝ている時 π。
 */
export const PW = 1.24; // ページの幅
export const PD = 1.5; // ページの奥行き

export type Frame = { o: V3; u: V3; n: V3 }; // ページの根元・外へ向かう向き・見える面の向き
/** side：-1＝左のページ、1＝右のページ（見える面が内側を向く） */
export function pageFrame(th: number, y: number, side: number): Frame {
    const u: V3 = [Math.cos(th), Math.sin(th), 0];
    return { o: [0, y, 0], u, n: side > 0 ? [-Math.sin(th), Math.cos(th), 0] : [Math.sin(th), -Math.cos(th), 0] };
}

export type Quad = { a: V3; b: V3; c: V3; d: V3; u0: number; u1: number }; // 左下・右下・右上・左上

/**
 * V折り。背の上の点 z から、左右のページへ角度 al でのり付けした1枚の紙。
 * 折り目の向き c は、左右ののり付けの線との角度がどちらも直角、という条件から決まる：
 *   cosα・cosγ + sinα・cos(φ/2)・sinγ = 0
 * φ（ページの開き）が π に近づくと、γ が 90° になり、まっすぐ立つ。閉じると平らにたたまれる。
 */
export function vfold(L: Frame, R: Frame, z: number, al: number, wl: number, wr: number, h0: number, h1: number, fwd = 1): [Quad, Quad] | null {
    const cp = clamp(L.u[0] * R.u[0] + L.u[1] * R.u[1], -1, 1), phi = Math.acos(cp);
    if (phi < 0.02) return null;
    const a = al * DEG, s: V3 = [0, 0, fwd];
    let b: V3 = add(L.n, R.n); b = Math.hypot(b[0], b[1]) < 1e-3 ? L.n : norm(b);
    const ch = Math.cos(phi / 2), ca = Math.cos(a), sg = ca > 0 ? 1 : -1, g = Math.atan2(ca * sg, -Math.sin(a) * ch * sg); // 0〜π（上を向くほうの解）
    const c: V3 = norm(add(mul(s, Math.cos(g)), mul(b, Math.sin(g))));
    const P: V3 = [(L.o[0] + R.o[0]) / 2, (L.o[1] + R.o[1]) / 2, z];
    const gl = norm(add(mul(s, Math.cos(a)), mul(L.u, Math.sin(a)))), gr = norm(add(mul(s, Math.cos(a)), mul(R.u, Math.sin(a))));
    const dx = (L.o[0] - R.o[0]) / 2, dl = (L.o[1] - R.o[1]) / 2; // 表紙や紙の厚みの分
    const p0 = mad(P, c, h0), p1 = mad(P, c, h1), lo: V3 = [dx, dl, 0], ro: V3 = [-dx, -dl, 0];
    const t = wl / (wl + wr);
    return [
        { a: add(mad(p0, gl, wl), lo), b: p0, c: p1, d: add(mad(p1, gl, wl), lo), u0: 0, u1: t },
        { a: p0, b: add(mad(p0, gr, wr), ro), c: add(mad(p1, gr, wr), ro), d: p1, u0: t, u1: 1 },
    ];
}

/** ページに付けた札。ページが開くと起き上がる（本物は、反対のページから引っぱる紙で起こす）。 */
export function flap(F: Frame, side: number, phi: number, x: number, z: number, w: number, h: number, yaw = 0, from = 1.5, lift = 0, h0 = 0, max = 90, roll = 0): Quad | null {
    if (phi < 0.02) return null;
    const ps = max * DEG * smooth(from, Math.PI * 0.985, phi);
    const cy = Math.cos(yaw * DEG), sy = Math.sin(yaw * DEG);
    const right: V3 = add(mul(F.u, side * cy), [0, 0, sy]); // 画面の右向き
    const back: V3 = add(mul(F.u, side * sy), [0, 0, -cy]);
    let up: V3 = add(mul(back, Math.cos(ps)), mul(F.n, Math.sin(ps))), ri = right;
    if (roll) { const c = Math.cos(roll), s = Math.sin(roll), r2 = add(mul(right, c), mul(up, s)), u2 = add(mul(up, c), mul(right, -s)); up = u2; ri = r2; }
    const B = add(mad(mad(F.o, F.u, x), F.n, 0.004 + lift), [0, 0, z]);
    const p0 = mad(B, up, h0), p1 = mad(B, up, h0 + h), k = w / 2;
    return { a: mad(p0, ri, -k), b: mad(p0, ri, k), c: mad(p1, ri, k), d: mad(p1, ri, -k), u0: 0, u1: 1 };
}

/** ページの面に寝かせた紙（印刷・回る円盤・シール） */
export function decal(F: Frame, side: number, x: number, z: number, w: number, h: number, rot = 0, lift = 0.004): Quad {
    const c = Math.cos(rot), s = Math.sin(rot), R = mul(F.u, side), B = add(mad(mad(F.o, F.u, x), F.n, lift), [0, 0, z]);
    const ex: V3 = add(mul(R, c), [0, 0, s]), ey: V3 = add(mul(R, s), [0, 0, -c]);
    const P = (i: number, j: number) => mad(mad(B, ex, i * w / 2), ey, j * h / 2);
    return { a: P(-1, -1), b: P(1, -1), c: P(1, 1), d: P(-1, 1), u0: 0, u1: 1 };
}
