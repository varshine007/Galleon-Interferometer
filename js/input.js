window.GI = window.GI || {};

GI.Input = (function () {
  const keys = {};
  let pulseQueued = false;
  let interactQueued = false;

  function init(canvas, callbacks) {
    window.addEventListener("keydown", (e) => {
      const code = e.code;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(code)) {
        e.preventDefault();
      }
      keys[code] = true;

      if (code === "Space") {
        pulseQueued = true;
      } else if (code === "KeyE") {
        interactQueued = true;
      } else if (code === "KeyP" || code === "Escape") {
        callbacks.onPause && callbacks.onPause();
      } else if (code === "KeyR") {
        callbacks.onRestart && callbacks.onRestart();
      } else if (code === "KeyM") {
        callbacks.onMute && callbacks.onMute();
      }
    });

    window.addEventListener("keyup", (e) => {
      keys[e.code] = false;
    });

    canvas.addEventListener("pointerdown", () => {
      pulseQueued = true;
    });
  }

  function isDown(code) {
    return !!keys[code];
  }

  function consumePulse() {
    if (pulseQueued) {
      pulseQueued = false;
      return true;
    }
    return false;
  }

  function consumeInteract() {
    if (interactQueued) {
      interactQueued = false;
      return true;
    }
    return false;
  }

  return {
    init,
    isDown,
    consumePulse,
    consumeInteract,
  };
})();
