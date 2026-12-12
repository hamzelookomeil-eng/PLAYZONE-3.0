(() => {
  "use strict";
  let secret = "", tries = 8, stage = 1, over = false, history = [];
  let hintsUsed = [false, false, false];
  const $ = id => document.getElementById(id);

  function makeSecret() {
    const digits = ["0","1","2","3","4","5","6","7","8","9"];
    for (let i = digits.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [digits[i], digits[j]] = [digits[j], digits[i]];
    }
    return digits.slice(0,4).join("");
  }

  function setMessage(text) { $("message").textContent = text; }

  function newCode(resetStage = false) {
    if (resetStage) stage = 1;
    secret = makeSecret();
    tries = 8;
    over = false;
    history = [];
    hintsUsed = [false, false, false];
    $("remaining").textContent = tries;
    $("stage").textContent = stage;
    $("codeDisplay").textContent = "••••";
    $("codeInput").value = "";
    $("codeInput").disabled = false;
    $("submitBtn").disabled = false;
    $("hintBox").textContent = "راهنمایی‌ها رو می‌تونی به ترتیب باز کنی. هر مرحله فقط یک بار قابل استفاده است.";
    $("history").textContent = "گزارش تلاش‌ها اینجا نمایش داده می‌شه.";
    setMessage("برای شروع، یک رمز چهاررقمی حدس بزن.");
    ["hint1","hint2","hint3"].forEach(id => $(id).disabled = false);
  }

  function scoreGuess(guess) {
    let exact = 0, near = 0;
    for (let i = 0; i < 4; i++) {
      if (guess[i] === secret[i]) exact++;
      else if (secret.includes(guess[i])) near++;
    }
    return {exact, near};
  }

  function finish(won) {
    over = true;
    $("codeDisplay").textContent = secret;
    $("submitBtn").disabled = true;
    $("codeInput").disabled = true;
    ["hint1","hint2","hint3"].forEach(id => $(id).disabled = true);
    if (won) {
      const points = Math.max(20, stage * 50 - hintsUsed.filter(Boolean).length * 10);
      setMessage(`رمز درست بود! مرحله ${stage} رو رد کردی و ${points} امتیاز گرفتی.`);
      window.Playzone.award("hack", points, true);
      stage++;
    } else {
      setMessage(`تلاش‌ها تموم شد. رمز این مرحله ${secret} بود. برای تلاش دوباره دکمه شروع دوباره رو بزن.`);
      window.Playzone.award("hack", 0, false);
    }
  }

  function submit() {
    if (over) return;
    const guess = $("codeInput").value.trim();
    if (!/^\d{4}$/.test(guess)) {
      setMessage("باید دقیقاً چهار رقم وارد کنی.");
      return;
    }
    if (new Set(guess).size !== 4) {
      setMessage("برای این چالش، هر چهار رقم باید متفاوت باشن.");
      return;
    }
    tries--;
    $("remaining").textContent = tries;
    const result = scoreGuess(guess);
    history.unshift(`${guess} | جای درست: ${result.exact} | جای اشتباه: ${result.near}`);
    $("history").textContent = history.join("\n");
    $("codeInput").value = "";
    if (result.exact === 4) finish(true);
    else if (tries === 0) finish(false);
    else setMessage("هنوز رمز پیدا نشده. از نتیجه و راهنمایی‌ها کمک بگیر.");
  }

  function useHint(index) {
    if (over || hintsUsed[index]) return;
    if (index > 0 && !hintsUsed[index - 1]) {
      setMessage("اول راهنمایی قبلی رو باز کن.");
      return;
    }
    hintsUsed[index] = true;
    if (index === 0) {
      $("hintBox").textContent = "راهنمایی ۱: رقم اول رمز " + (Number(secret[0]) % 2 === 0 ? "زوج است." : "فرد است.");
    } else if (index === 1) {
      const sum = secret.split("").reduce((total, d) => total + Number(d), 0);
      $("hintBox").textContent = `راهنمایی ۲: مجموع چهار رقم رمز برابر ${sum} است.`;
    } else {
      const pos = Math.floor(Math.random() * 4);
      $("hintBox").textContent = `راهنمایی ۳: رقم جایگاه ${pos + 1} برابر ${secret[pos]} است.`;
    }
    $(`hint${index + 1}`).disabled = true;
  }

  $("submitBtn").addEventListener("click", submit);
  $("codeInput").addEventListener("keydown", event => { if (event.key === "Enter") submit(); });
  $("restartBtn").addEventListener("click", () => newCode(false));
  $("hint1").addEventListener("click", () => useHint(0));
  $("hint2").addEventListener("click", () => useHint(1));
  $("hint3").addEventListener("click", () => useHint(2));
  newCode(true);
})();