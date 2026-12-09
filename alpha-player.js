// Plays a "stacked alpha" video (top half = colour, bottom half = transparency mask)
// onto a <canvas> with WebGL, so the cat is solid, its shadow is soft, and
// everything behind it shows only where the cat isn't. Works in Chrome, Safari, Firefox, Edge.
(function () {
  const VS = `attribute vec2 p; varying vec2 uv;
    void main(){ uv = vec2((p.x+1.0)*0.5, (1.0-p.y)*0.5); gl_Position = vec4(p,0.0,1.0); }`;
  const FS = `precision mediump float; varying vec2 uv; uniform sampler2D t;
    void main(){
      vec3 c = texture2D(t, vec2(uv.x, uv.y*0.5)).rgb;
      float a = texture2D(t, vec2(uv.x, 0.5 + uv.y*0.5)).r;
      gl_FragColor = vec4(c*a, a);
    }`;

  function AlphaPlayer(canvas) {
    this.canvas = canvas;
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
            || canvas.getContext('experimental-webgl', { premultipliedAlpha: true, alpha: true });
    this.gl = gl;
    if (!gl) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    this.tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.video = null;
    this.raf = null;
  }

  AlphaPlayer.prototype.draw = function () {
    const gl = this.gl, v = this.video;
    if (!gl || !v || v.readyState < 2 || !v.videoWidth) return false;
    const w = v.videoWidth, h = v.videoHeight / 2;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w; this.canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v); } catch (e) { return false; }
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    return true;
  };

  // Play `video` from the start; resolves once the first frame is on the canvas.
  AlphaPlayer.prototype.play = function (video, onFrame) {
    this.stop();
    this.video = video;
    const loop = () => {
      const ok = this.draw();
      if (ok && onFrame) { onFrame(video); }
      if (!video.paused && !video.ended) this.raf = requestAnimationFrame(loop);
      else { this.draw(); this.raf = null; }
    };
    try { video.currentTime = 0; } catch (e) {}
    return video.play().then(() => {
      return new Promise(res => {
        const first = () => { if (this.draw()) res(); else requestAnimationFrame(first); };
        first();
        this.raf = requestAnimationFrame(loop);
      });
    });
  };

  AlphaPlayer.prototype.stop = function () {
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    if (this.video) this.video.pause();
  };

  AlphaPlayer.prototype.clear = function () {
    const gl = this.gl; if (!gl) return;
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  };

  // Hidden holder so browsers keep decoding the videos
  let holder = null;
  AlphaPlayer.makeVideo = function (src) {
    if (!holder) {
      holder = document.createElement('div');
      holder.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:0;pointer-events:none;';
      document.body.appendChild(holder);
    }
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.src = src;
    holder.appendChild(v);
    return v;
  };

  window.AlphaPlayer = AlphaPlayer;
})();
