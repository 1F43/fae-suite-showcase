/** Types non-code imports so the compiler can check asset references. */

declare module '*?raw' { const source: string; export default source; }
