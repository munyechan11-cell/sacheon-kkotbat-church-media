/* 마이크 소리를 2048개씩 모아 화면 쪽으로 넘긴다 */
registerProcessor('cap', class extends AudioWorkletProcessor {
  constructor() { super(); this.buf = new Float32Array(2048); this.i = 0; }
  process(inputs) {
    const ch = inputs[0][0];
    if (ch) for (let k = 0; k < ch.length; k++) {
      this.buf[this.i++] = ch[k];
      if (this.i === 2048) { this.port.postMessage(this.buf.slice()); this.i = 0; }
    }
    return true;
  }
});
