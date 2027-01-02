"""Standalone set builders (yu1dot sets, Sakuga, twoclipping, ChocolateCake color kit)."""

from string import Template

from ._common import _sig_section, _sig_wrap

try:
    from sakuga_controls import SAKUGA_CONTROLS, SAKUGA_CORE, SAKUGA_ORDER
except ImportError:
    SAKUGA_CONTROLS = {}
    SAKUGA_CORE = ""
    SAKUGA_ORDER = []


def _sig_like_button(tok):
    # Poster rebuild, from styles/yu1dot-like-button/DESIGN.md: a bright
    # yellow field, a white code window in the centre showing the exact
    # CSS, a red pill reading iine.css on top, SIX thumbs (red, orange,
    # green, blue, and two gold) floating around it, and a chibi girl
    # mascot on the right saying iine!. All six thumb colours were
    # measured from the video frames with PIL (stable +/-2 across 5
    # frames): red #DC2D44, orange #FD7929, green #77D961, blue
    # #7275F9, gold #FEC429, field #FEDC01. The thumbs-up
    # is a fixed white vector (inline SVG), never the platform emoji,
    # which renders yellow on Android. The mascot is a simple CSS/SVG
    # approximation, not the author's artwork.
    # Motion: thumbs rest. On press one squashes, then swings and
    # bounces ONCE on the keyframes quoted in the post, five small
    # hearts fly out on the 0.4-1.1s staggered delays with the two
    # fly/move easings, the cheer pops, then pops again ~0.6s later
    # as a second beat. No infinite synchronized wobble: that read as
    # a loading spinner, not a hand waving.
    c = tok["colors"]
    red = c.get("like-red", "#DC2D44")
    green = c.get("like-green", "#77D961")
    orange = c.get("like-orange", "#FD7929")  # measured from frames
    blue = c.get("like-blue", "#7275F9")      # measured from frames
    gold = c.get("like-gold", "#FEC429")      # measured from frames
    el = tok["element"]
    bg = tok["bg"]
    thumb_svg = ('<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FFFFFF" '
                 'd="M1 21h4V9H1v12zm22-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14.17 1 7.59 7.59C7.22 7.95 7 8.45 7 9v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-2z"/></svg>')
    hearts = "".join(
        f'<span class="sig-like-heart" style="--d:{d}; --x:{x}; --y:{y}; --r:{r};"><svg viewBox="0 0 24 25"><path d="M16.2857 3.2998C14.5714 3.2998 13.0476 4.05958 12 5.29422C10.9524 4.05958 9.33333 3.2998 7.61905 3.2998C4.57143 3.2998 2 5.86405 2 8.90316C2 9.0931 2 9.28304 2 9.47299C2.38095 14.1266 7.33333 18.0205 10.2857 19.8249C10.7619 20.1099 11.3333 20.2998 12 20.2998C12.5714 20.2998 13.1429 20.1099 13.7143 19.8249C16.6667 17.9255 21.619 14.1266 22 9.47299C22 9.28304 22 9.0931 22 8.90316C22 5.86405 19.4286 3.2998 16.2857 3.2998Z" fill="{red}"/></svg></span>'
        for d, x, y, r in [
            ("0.9s", "-100%", "60%", "-10deg"),
            ("0.4s", "-150%", "60%", "-20deg"),
            ("0.75s", "80%", "60%", "10deg"),
            ("0.5s", "120%", "60%", "20deg"),
            ("1.1s", "-10%", "20%", "-4deg"),
        ]
    )
    inner = Template("""<style>
.sig-poster { position: relative; width: 100%; max-width: 480px; aspect-ratio: 1; background: $bg; border-radius: 24px; overflow: hidden; margin: 0 auto; }
.sig-pill { position: absolute; top: 14px; left: 50%; transform: translateX(-50%); background: $red; color: #FFFFFF; border-radius: 9999px; padding: 5px 14px; font-weight: 700; font-size: 13px; white-space: nowrap; z-index: 3; }
.sig-codewin { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: 290px; background: #FFFFFF; border-radius: 12px; box-shadow: 0 8px 28px rgba(0,0,0,.18); overflow: hidden; z-index: 2; text-align: left; }
.sig-codewin .sig-bar { display: flex; align-items: center; gap: 6px; padding: 10px 12px 8px; }
.sig-codewin .sig-bar i { width: 11px; height: 11px; border-radius: 50%; display: block; }
.sig-codewin .sig-bar i:nth-child(1) { background: #FF5F57; }
.sig-codewin .sig-bar i:nth-child(2) { background: #FEBC2E; }
.sig-codewin .sig-bar i:nth-child(3) { background: #28C840; }
.sig-codewin .sig-bar span { margin-left: 6px; font-size: 12px; font-weight: 700; color: $el; }
.sig-codewin pre { margin: 0; padding: 4px 14px 14px; font-family: ui-monospace, monospace; font-size: 11px; line-height: 1.55; color: $el; white-space: pre-wrap; }
.sig-thumb { position: absolute; width: 64px; height: 64px; border-radius: 50%; border: none; cursor: pointer; margin: 0; padding: 0; display: grid; place-items: center; touch-action: manipulation; z-index: 3;
  transition: transform .6s cubic-bezier(0.87, 0.05, 0.02, 0.97); transform-origin: left bottom; animation: prim-fadein 0.7s cubic-bezier(0.97, 0.01, 0, 0.97) backwards, prim-scale0-1 0.7s cubic-bezier(0.97, 0.01, 0, 0.97) backwards; }
.sig-thumb:nth-of-type(1) { animation-delay: 0.4s; }
.sig-thumb:nth-of-type(2) { animation-delay: 0.55s; }
.sig-thumb:nth-of-type(3) { animation-delay: 0.7s; }
.sig-thumb:nth-of-type(4) { animation-delay: 0.85s; }
.sig-thumb:nth-of-type(5) { animation-delay: 1s; }
.sig-thumb:nth-of-type(6) { animation-delay: 1.15s; }
.sig-thumb svg { width: 34px; height: 34px; display: block; }
.sig-thumb:active { transition-duration: .15s; transform: scale(0.85, 0.9); }
.sig-thumb.play { animation: prim-bounce 1s ease-in-out 0s backwards; }
.sig-thumb.play svg { animation: prim-swing 1s ease-in-out 0.1s backwards; }
.sig-thumb.sig-liked { outline: 3px solid $el; outline-offset: 3px; }


.sig-like-heart { position: absolute; width: 18px; height: 18px; opacity: 0; pointer-events: none; z-index: 4; }
.sig-like-heart svg { display: block; width: 100%; }
.sig-poster.liked .sig-like-heart { animation: prim-fly 0.8s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d) both; }
.sig-poster.liked .sig-like-heart svg { animation: prim-move 0.8s cubic-bezier(0, 0.31, 0.18, 0.99) var(--d) both; }


.sig-cheer { position: absolute; left: 50%; bottom: 18px; transform: translateX(-50%) scale(0.8); font-size: 22px; font-weight: 700; color: $el; opacity: 0; z-index: 3; white-space: nowrap; }
.sig-cheer.on { opacity: 1; transform: translateX(-50%) scale(1); transition: transform .6s cubic-bezier(0.87, 0.05, 0.02, 0.97), opacity .2s; }
.sig-mascot { position: absolute; right: 14px; top: 208px; width: 60px; text-align: center; z-index: 3; }
.sig-mascot .sig-bubble { background: #FFFFFF; border-radius: 12px; padding: 4px 8px; font-size: 12px; font-weight: 700; color: $el; box-shadow: 0 2px 8px rgba(0,0,0,.15); margin-bottom: 4px; }
</style>
<div class="sig-poster" id="sig-poster">
  <span class="sig-pill">いいね👍.css</span>
  <div class="sig-codewin">
    <div class="sig-bar"><i></i><i></i><i></i><span>thumbs-up.css</span></div>
    <pre>.thumbs-up {
  transform-origin: left bottom;
  animation: swing 1s ease-in-out
    0.1s both;
}
.hand {
  animation: bounce 1s
    ease-in-out 0s both;
}</pre>
  </div>
  <button class="sig-thumb" type="button" style="left: 22px; top: 64px; background: $red;" aria-label="Like">$thumb</button>
  <button class="sig-thumb" type="button" style="right: 22px; top: 64px; background: $orange;" aria-label="Like">$thumb</button>
  <button class="sig-thumb" type="button" style="left: 22px; bottom: 64px; background: $green;" aria-label="Like">$thumb</button>
  <button class="sig-thumb" type="button" style="right: 22px; bottom: 64px; background: $blue;" aria-label="Like">$thumb</button>
  <button class="sig-thumb" type="button" style="left: 50%; top: 64px; margin-left: -32px; background: $gold;" aria-label="Like">$thumb</button>
  <button class="sig-thumb" type="button" style="left: 50%; bottom: 64px; margin-left: -32px; background: $gold;" aria-label="Like">$thumb</button>
  <div class="sig-mascot" aria-hidden="true"><div class="sig-bubble">いいね!</div><svg viewBox="0 0 60 64" width="60" height="64"><ellipse cx="30" cy="26" rx="17" ry="15" fill="#FFE3C2"/><path d="M13 26 Q12 6 30 6 Q48 6 47 26 Q44 12 30 12 Q16 12 13 26Z" fill="#5A4632"/><circle cx="24" cy="26" r="2.4" fill="#111111"/><circle cx="36" cy="26" r="2.4" fill="#111111"/><path d="M25 33 Q30 37 35 33" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round"/><path d="M30 41 L30 64 M18 64 L42 64" stroke="#111111" stroke-width="0"/><rect x="20" y="44" width="20" height="18" rx="8" fill="#FFFFFF"/></svg></div>
  $hearts
  <span class="sig-cheer" id="sig-cheer">いいね!</span>
</div>
<p style="font-size: 13px; color: $dim; margin: 12px 0 0;">Press a thumb: it squashes, swings and bounces once, hearts fly out, and the cheer pops twice. Six thumbs in the original (red, orange, green, blue, two gold), all colours measured from the video frames. The mascot is a simple approximation of the one in the post.</p>
<script>
(function () {
  var poster = document.getElementById('sig-poster');
  var cheer = document.getElementById('sig-cheer');
  var hearts = poster.querySelectorAll('.sig-like-heart');
  var cheerTimer = null, cheerTimer2 = null;
  function playAt(btn) {
    var r = btn.getBoundingClientRect();
    var pr = poster.getBoundingClientRect();
    var cx = r.left - pr.left + r.width / 2;
    var cy = r.top - pr.top + r.height / 2;
    hearts.forEach(function (h) {
      h.style.left = (cx - 9) + 'px';
      h.style.top = (cy - 9) + 'px';
    });
    poster.classList.remove('liked');
    void poster.offsetWidth;
    poster.classList.add('liked');
    btn.classList.remove('play');
    void btn.offsetWidth;
    btn.classList.add('play');
    btn.classList.add('sig-liked');
    clearTimeout(cheerTimer); clearTimeout(cheerTimer2);
    cheer.classList.add('on');
    cheerTimer = setTimeout(function () { cheer.classList.remove('on'); }, 500);
    cheerTimer2 = setTimeout(function () { cheer.classList.add('on'); }, 600);
    setTimeout(function () { cheer.classList.remove('on'); }, 1600);
  }
  poster.querySelectorAll('.sig-thumb').forEach(function (b) {
    b.addEventListener('pointerdown', function () { playAt(b); });
  });
  // Opening beat: the red thumb likes itself once on load, then rests.
  setTimeout(function () {
    var first = poster.querySelector('.sig-thumb');
    if (first) playAt(first);
  }, 800);
})();
</script>""").substitute(red=red, green=green, orange=orange, blue=blue, gold=gold,
                         el=el, bg=bg, thumb=thumb_svg, hearts=hearts,
                         dim=tok["dim"])
    return Template("""  <section>
    <h2>Signature: $title</h2>
    <p style="color: $dim; font-size: 14px; margin: 0 0 16px;">$note</p>
    $inner
  </section>
""").substitute(title="the like button, as a poster",
                note="The post is a poster: yellow field, code window, six coloured thumbs, mascot. Press a thumb to like it.",
                dim=tok["dim"], inner=inner)


def _sig_character_animations(tok):
    el = tok["element"]
    dim = tok["dim"]
    yellow = tok["bg"]
    orange = tok["colors"].get("gag-orange", "#F37B49")
    grey = tok["colors"].get("rhythm-grey", "#EBEBEB")
    inner = Template("""<style>
.sig-posters { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; width: 100%; }
.sig-poster-card { border-radius: 24px; overflow: hidden; cursor: pointer; display: flex; flex-direction: column; animation: sig-cell-in 0.7s cubic-bezier(0.97, 0.01, 0, 0.97) both; }
.sig-poster-card:nth-child(3n+1) { animation-delay: 0s; }
.sig-poster-card:nth-child(3n+2) { animation-delay: 0.2s; }
.sig-poster-card:nth-child(3n) { animation-delay: 0.4s; }
.sig-codewin { background: #FFFFFF; border-radius: 12px; margin: 16px 16px 0; overflow: hidden; box-shadow: 0 4px 16px rgba(0,0,0,.12); text-align: left; }
.sig-codewin.dark { background: #1A1A1A; }
.sig-codewin .sig-bar { display: flex; align-items: center; gap: 6px; padding: 10px 12px 6px; }
.sig-codewin .sig-bar i { width: 11px; height: 11px; border-radius: 50%; display: block; }
.sig-codewin .sig-bar i:nth-child(1) { background: #FF5F57; }
.sig-codewin .sig-bar i:nth-child(2) { background: #FEBC2E; }
.sig-codewin .sig-bar i:nth-child(3) { background: #28C840; }
.sig-codewin .sig-bar span { margin-left: 6px; font-size: 12px; font-weight: 700; color: $el; }
.sig-codewin.dark .sig-bar span { color: #FFFFFF; }
.sig-codewin pre { margin: 0; padding: 2px 14px 12px; font-family: ui-monospace, monospace; font-size: 11px; line-height: 1.55; color: $el; white-space: pre-wrap; }
.sig-codewin.dark pre { color: #FFFFFF; }
.sig-creature-stage { flex: 1; min-height: 110px; display: flex; align-items: center; justify-content: center; }
.sig-creature-stage .sig-emoji { font-size: 44px; display: inline-block; line-height: 1.2; }
.sig-poster-cap { font-size: 12px; color: rgba(0,0,0,.55); text-align: center; padding: 0 12px 12px; }
.sig-poster-cap.light { color: rgba(255,255,255,.75); }
.sig-fish { transform-origin: bottom; animation: sig-flop 0.6s ease-in-out 0s infinite; }
@keyframes sig-flop { from, to { transform: translateY(0) rotate(0deg); } 40% { transform: translateY(-25px) rotate(0deg) scale(0.98, 1.00); } 60% { transform: translateY(0) rotate(0deg) scale(1.1, 0.95); } 80% { transform: translateY(-15px) rotate(-40deg) scale(0.98, 1.00); } }
.sig-dance { transform-origin: bottom center; animation: sig-rotate 1.3s ease-in-out 0.1s infinite; }
.sig-dance span { display: inline-block; animation: prim-jump 0.7s ease-in-out 0s infinite; }
@keyframes sig-rotate { from, to { rotate: 10deg; } 45%, 55% { rotate: -100deg; } }
.sig-gag { display: inline-block; width: 72px; height: 28px; border-radius: 8px; background: $el; transform-origin: left bottom; animation: sig-gag-in 2.4s cubic-bezier(0, 0.7, 0.6, 1) infinite; }
/* Ported from the author's own code: yui540/css-animations,
   2026-04-17/tips-4.html (急ブレーキ / sudden brake, MIT) — the same
   gag as the Cycling post: a dark rounded block slides in from the
   right and screeches to a stop. The translate keyframe (200% 0 to
   0 0), the 0.8s cubic-bezier(0, 0.7, 0.6, 1) slide, and the
   settle-with-wobble structure are the author's, verbatim, looped
   over 2.4s. One difference is kept from the November post itself:
   its video frames read a full tip-over (-140deg to -10deg), while
   the April original tilts only -14deg to -18deg and settles at
   0deg, so the rotation stops below are the post's own. */
@keyframes sig-gag-in { 0% { translate: 200% 0; rotate: 0deg; } 42% { translate: 0 0; rotate: -140deg; } 58% { translate: 0 0; rotate: -12deg; } 66% { translate: 0 0; rotate: -11deg; } 71%, 100% { translate: 0 0; rotate: -10deg; } }
.sig-jelly { animation: sig-float 2s cubic-bezier(0.64, 0.08, 1, 0.97) infinite; }
@keyframes sig-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
.sig-screech { font-size: 15px; font-weight: 700; color: #FFFFFF; margin-left: 12px; }
</style>
<div class="sig-posters">
  <div class="sig-poster-card" id="sig-poster-fish" style="background: $yellow;">
    <div class="sig-codewin"><div class="sig-bar"><i></i><i></i><i></i><span>魚ピチピチ.css</span></div><pre>.fish {
  transform-origin: bottom;
  animation: flopping
    0.6s ease-in-out both;
}</pre></div>
    <div class="sig-creature-stage"><span class="sig-emoji sig-fish">🐟</span></div>
    <div class="sig-poster-cap">Fish flopping — tap to replay the flop</div>
  </div>
  <div class="sig-poster-card" id="sig-poster-shrimp" data-io style="background: $yellow;">
    <div class="sig-codewin"><div class="sig-bar"><i></i><i></i><i></i><span>海老ダンス.css</span></div><pre>.wrapper {
  animation: rotate 1.3s
    ease-in-out 0.1s both;
}
.inner {
  animation: jump 0.7s
    ease-in-out both;
}</pre></div>
    <div class="sig-creature-stage"><span class="sig-emoji sig-dance"><span>🦐</span></span></div>
    <div class="sig-poster-cap">Shrimp dance — jump + rotate, tap to replay</div>
  </div>
  <div class="sig-poster-card" id="sig-poster-gag" data-io style="background: $orange;">
    <div class="sig-codewin dark"><div class="sig-bar"><i></i><i></i><i></i><span>急ブレーキ.css</span></div><pre>.gag {
  animation: brake 2.4s
    cubic-bezier(0, .7, .6, 1);
}</pre></div>
    <div class="sig-creature-stage"><span class="sig-gag"></span><span class="sig-screech">キキーッ</span></div>
    <div class="sig-poster-cap light">Cycling gag — slides in, tips over, tap to replay</div>
  </div>
  <div class="sig-poster-card" id="sig-poster-rhythm" data-io style="background: $grey;">
    <div class="sig-codewin"><div class="sig-bar"><i></i><i></i><i></i><span>ヘッドフォン.css</span></div><pre>.wrapper {
  animation: rotate 1.3s
    ease-in-out 0.1s both;
}
.inner {
  animation: jump 0.7s
    ease-in-out both;
}</pre></div>
    <div class="sig-creature-stage"><span class="sig-emoji sig-dance"><span>🎧</span></span></div>
    <div class="sig-poster-cap">Shrimp rhythm — same dance, headphones</div>
  </div>
  <div class="sig-poster-card" id="sig-poster-jellyfish" data-io style="background: $yellow;">
    <div class="sig-codewin"><div class="sig-bar"><i></i><i></i><i></i><span>クラゲ.css</span></div><pre>/* listed only as described;
   the post's media could not
   be re-fetched — no detail
   is invented for it. */</pre></div>
    <div class="sig-creature-stage"><span class="sig-emoji sig-jelly">🪼</span></div>
    <div class="sig-poster-cap">Jellyfish floating — tap to replay the float</div>
  </div>
</div>
<p style="font-size: 13px; color: $dim; margin: 16px 0 0;">One dance recipe, any character: the fish flops on the 0.6s flopping keyframes, the shrimp and the headphones share the 0.7s jump and 1.3s rotate. Loops stay under 1.5s. Tap a poster to play its creature's move exactly once, then the loop resumes. The creatures are platform emoji (Twemoji art in the originals), so they render differently per device; the motion is the same. The gag title 急ブレーキ.css and the headphones title ヘッドフォン.css are the author's own repo names for those demos; クラゲ.css follows the same file-naming pattern for the jellyfish, whose media could not be re-fetched.</p>
<script>
document.querySelectorAll('.sig-poster-card').forEach(function (card) {
  card.addEventListener('pointerdown', function () {
    var targets = card.querySelectorAll('.sig-emoji, .sig-gag, .sig-emoji span');
    targets.forEach(function (el) {
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = '';
      el.style.animationIterationCount = '1';
      var rate = card.__speed || 1;
      el.getAnimations().forEach(function (a) { a.playbackRate = rate; });
    });
    setTimeout(function () {
      targets.forEach(function (el) { el.style.animationIterationCount = ''; });
    }, 2600);
  });
});
</script>""").substitute(el=el, dim=dim, yellow=yellow, orange=orange, grey=grey)
    return _sig_wrap(
        "the creatures, dancing",
        "Five posts, five code posters: a bright field, a code window showing the exact CSS, and a Twemoji creature dancing to it. The jellyfish is listed only as described in the collection; no detail is invented for it.",
        inner, tok, grid=True)


def _sig_expressive_ui(tok):
    # Ported from the author's own code: yui540/css-animations,
    # 2026-06-07/tips-2.html (いいねアニメーション2, MIT). Same motion
    # as the Like icon in the 2026-11-16 post: a heart outline fills
    # pink and small pink hearts float up around it. Keyframes
    # (popup, scale, fly, move), the five deco delays/paths, and the
    # heart SVG paths are the author's, verbatim, renamed with a
    # sig-exp- prefix and scoped to this demo. It auto-plays on load
    # like the original (liked at 0.4s); pressing replays it. The June
    # original's pink is #FE587A while the November post's frames
    # sampled #F5467D, and the port keeps the author's #FE587A.
    dim = tok["dim"]
    heart_fill = "M16.2857 3.2998C14.5714 3.2998 13.0476 4.05958 12 5.29422C10.9524 4.05958 9.33333 3.2998 7.61905 3.2998C4.57143 3.2998 2 5.86405 2 8.90316C2 9.0931 2 9.28304 2 9.47299C2.38095 14.1266 7.33333 18.0205 10.2857 19.8249C10.7619 20.1099 11.3333 20.2998 12 20.2998C12.5714 20.2998 13.1429 20.1099 13.7143 19.8249C16.6667 17.9255 21.619 14.1266 22 9.47299C22 9.28304 22 9.0931 22 8.90316C22 5.86405 19.4286 3.2998 16.2857 3.2998Z"
    heart_stroke = "M16.3 4.6001C14.6 4.6001 13.1 5.28796 12 6.56541C10.9 5.28796 9.4 4.6001 7.7 4.6001C4.6 4.6001 2 7.15501 2 10.2013C2 10.3978 2 10.5943 2 10.7909C2.4 15.4094 7.4 19.2417 10.3 21.1088C10.8 21.4036 11.4 21.6001 12 21.6001C12.6 21.6001 13.2 21.4036 13.7 21.1088C16.6 19.2417 21.6 15.4094 22 10.8891C22 10.6926 22 10.4961 22 10.2995C22 7.15501 19.4 4.6001 16.3 4.6001ZM20 10.5943C19.7 14.525 14.7 18.0625 12.6 19.34C12.2 19.5365 11.8 19.5365 11.4 19.34C9.3 17.9643 4.4 14.4267 4 10.4961C4 10.4961 4 10.2995 4 10.2013C4 8.23593 5.7 6.56541 7.7 6.56541C9.2 6.56541 10.5 7.44981 11.1 8.72726C11.2 9.12033 11.6 9.31686 12 9.31686C12.4 9.31686 12.8 9.12033 12.9 8.72726C13.5 7.44981 14.8 6.56541 16.3 6.56541C18.3 6.56541 20 8.23593 20 10.2013C20 10.2995 20 10.4961 20 10.5943Z"
    decos = [
        ("0.9s", "-100%", "60%", "-10deg"),
        ("0.4s", "-150%", "60%", "-20deg"),
        ("0.75s", "80%", "60%", "10deg"),
        ("0.5s", "120%", "60%", "20deg"),
        ("1.1s", "-10%", "20%", "-4deg"),
    ]
    deco_html = "".join(
        f'<span class="sig-exp-deco" style="--d:{d}; --x:{x}; --y:{y}; --r:{r};"><svg viewBox="0 0 24 25"><path d="{heart_fill}" fill="#FE587A"/></svg></span>'
        for d, x, y, r in decos
    )
    inner = Template("""<style>
.sig-exp { position: relative; width: 96px; height: 96px; margin: 0 auto; cursor: pointer; }
.sig-exp > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sig-exp-fill { opacity: 0; transform-box: fill-box; transform-origin: center; }
.sig-exp-pulse { opacity: 0; transform-box: fill-box; transform-origin: center; overflow: visible; }
.sig-exp-deco { position: absolute; top: 15%; left: 15%; width: 70%; height: 70%; opacity: 0; }
.sig-exp-deco svg { display: block; width: 100%; }
.sig-exp.liked .sig-exp-fill { opacity: 1; animation: prim-popup-b 0.7s ease-in-out 0.15s both; }
.sig-exp.liked .sig-exp-pulse { animation: sig-exp-scale 1s cubic-bezier(0.71, 0, 0.23, 0.99) 0.2s both; }
.sig-exp.liked .sig-exp-deco { animation: prim-fly 0.8s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d) both; }
.sig-exp.liked .sig-exp-deco svg { animation: prim-move 0.8s cubic-bezier(0, 0.31, 0.18, 0.99) var(--d) both; }
@keyframes sig-exp-scale { from, to { opacity: 0; } 50% { opacity: 1; } from { transform: translateY(4%) scale(1); } to { transform: translateY(4%) scale(1.8); } }
</style>
<div style="text-align: center;">
  <div class="sig-exp" id="sig-exp" role="button" aria-label="Like">
    <svg viewBox="0 0 24 25"><path d="$stroke" fill="#aaa"/></svg>
    <svg class="sig-exp-pulse" viewBox="0 0 24 25"><path d="$fill" fill="none" stroke="#FE587A" stroke-width="0.1px"/></svg>
    $decos
    <svg class="sig-exp-fill" viewBox="0 0 24 25"><path d="$fill" fill="#FE587A"/></svg>
  </div>
  <p style="font-size: 13px; color: $dim;">Like: the heart fills pink and small hearts float up. Click it. Code: the author's いいねアニメーション2 (2026-06-07).</p>
</div>
<script>
(function () {
  var heart = document.getElementById('sig-exp');
  // Finding 3: auto-play on load, like the author's original.
  setTimeout(function () { heart.classList.add('liked'); }, 400);
  heart.addEventListener('pointerdown', function () {
    heart.classList.remove('liked');
    void heart.offsetWidth;
    heart.classList.add('liked');
  });
})();
</script>""").substitute(stroke=heart_stroke, fill=heart_fill, decos=deco_html, dim=dim)
    return _sig_wrap(
        "feelings as motion",
        "Love is a heart filling and small hearts floating up — one motion per feeling, pink for love only.",
        inner, tok)


def _sig_day_night(tok):
    # Original page, inspired by the look of yuidot.net (white field,
    # toy-like world, big MOTION type, clickable character). The site's
    # source is not public and its footer forbids unauthorised
    # reproduction, so this is original code written from scratch: no
    # code, text, image, or asset from that site was copied. Day
    # palette measured from the site's public built files; the night
    # palette is our own design. Character "Mochi" is an original CSS
    # blob. The prepared page was adapted into this builder: page-level
    # body selectors are scoped to .dn-root, the topbar is dropped
    # (the vault template provides the nav).
    inner = """<style>
  /* Original page. Inspired by the look of yuidot.net (white field, toy-like
     world, big MOTION type, clickable character). No code, text, image, or
     asset from that site was copied. Day palette measured from the site's
     public built files (#F9F9F9 / #F5F5F5 / #E9E9E9, Montserrat); the night
     palette is our own design, a deliberate inversion in the same spirit. */
  :root {
    --ease-out: cubic-bezier(0.87, 0.05, 0.02, 0.97);
    --ease-float: cubic-bezier(0.64, 0.08, 1, 0.97);
    --ease-soft: cubic-bezier(0, 0.31, 0.18, 0.99);
    --page: #FFFFFF;
    --ink: #111111;
    --dim: #9A9A9A;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  .dn-root {
    font-family: "Montserrat", "Helvetica Neue", Arial, sans-serif;
    background: var(--page);
    color: var(--ink);
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    align-items: center;
    transition: background-color .6s var(--ease-out), color .6s var(--ease-out);
  }
  .dn-root.night { --page: #101018; --ink: #F5F5F5; --dim: #8A8A9E; }


  /* ---------- the scene: one square stage, day and night ---------- */
  .scene {
    --bg: #FFFFFF;
    --panel: #F9F9F9;
    --panel2: #F5F5F5;
    --line: #E9E9E9;
    --sky-ink: #111111;
    --blob: #F5F5F5;
    --blob-line: #E9E9E9;
    --shadow: rgba(17, 17, 17, .08);
    --accent: #F5C518;
    position: relative;
    width: min(560px, calc(100vw - 32px));
    aspect-ratio: 1;
    border-radius: 32px;
    background: var(--bg);
    overflow: hidden;
    transition: background-color .6s var(--ease-out);
    box-shadow: 0 12px 40px var(--shadow);
  }
  .scene.night {
    --bg: #14141F;
    --panel: #1E1E2E;
    --panel2: #262638;
    --line: #2E2E44;
    --sky-ink: #F5F5F5;
    --blob: #3A3A52;
    --blob-line: #4A4A66;
    --shadow: rgba(0, 0, 0, .45);
    --accent: #F5E9B8;
  }

  .word {
    position: absolute;
    top: 9%;
    left: 0;
    right: 0;
    text-align: center;
    font-weight: 800;
    font-size: clamp(34px, 11vw, 56px);
    letter-spacing: .4em;
    text-indent: .4em;
    color: var(--sky-ink);
    transition: color .6s var(--ease-out);
    user-select: none;
  }
  .word small {
    display: block;
    margin-top: 10px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: .42em;
    text-indent: .42em;
    color: var(--dim);
  }

  /* sun (day) / moon (night): one rises as the other sets */
  .sun, .moon {
    position: absolute;
    top: 24%;
    right: 12%;
    width: 64px;
    height: 64px;
    border-radius: 50%;
    transition: transform .6s var(--ease-out), opacity .6s var(--ease-out);
  }
  .sun { background: #F5C518; box-shadow: 0 0 0 10px rgba(245, 197, 24, .14); }
  .sun::before {
    content: "";
    position: absolute;
    inset: -14px;
    border-radius: 50%;
    border: 2px dashed rgba(245, 197, 24, .55);
    animation: spin 14s linear infinite;
  }
  .scene.night .sun { transform: translateY(160%) rotate(50deg); opacity: 0; }
  .moon {
    background: #F5E9B8;
    box-shadow: 0 0 24px 6px rgba(245, 233, 184, .28);
    transform: translateY(-160%);
    opacity: 0;
  }
  .moon::before, .moon::after {
    content: "";
    position: absolute;
    border-radius: 50%;
    background: rgba(180, 168, 120, .5);
  }
  .moon::before { width: 12px; height: 12px; top: 16px; left: 14px; }
  .moon::after { width: 8px; height: 8px; top: 36px; left: 34px; }
  .scene.night .moon {
    transform: translateY(0);
    opacity: 1;
    animation: moonglow 3s ease-in-out infinite;
  }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes moonglow {
    0%, 100% { box-shadow: 0 0 24px 6px rgba(245, 233, 184, .28); }
    50% { box-shadow: 0 0 34px 12px rgba(245, 233, 184, .4); }
  }

  /* clouds (day) / stars (night) */
  .cloud {
    position: absolute;
    width: 74px;
    height: 24px;
    border-radius: 999px;
    background: var(--panel2);
    transition: opacity .6s var(--ease-out);
    animation: drift 16s ease-in-out infinite alternate;
  }
  .cloud::before, .cloud::after {
    content: "";
    position: absolute;
    border-radius: 50%;
    background: var(--panel2);
  }
  .cloud::before { width: 30px; height: 30px; top: -14px; left: 12px; }
  .cloud::after { width: 20px; height: 20px; top: -8px; left: 40px; }
  .cloud.c1 { top: 22%; left: 8%; }
  .cloud.c2 { top: 33%; left: 52%; width: 56px; animation-duration: 20s; animation-delay: -6s; }
  .scene.night .cloud { opacity: 0; }
  @keyframes drift { from { transform: translateX(-8%); } to { transform: translateX(10%); } }

  .star {
    position: absolute;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: #FFFFFF;
    opacity: 0;
    transition: opacity .6s var(--ease-out);
  }
  .scene.night .star { animation: twinkle 2.2s ease-in-out var(--d, 0s) infinite; }
  @keyframes twinkle { 0%, 100% { opacity: .25; } 50% { opacity: 1; } }
  .shoot {
    position: absolute;
    top: 12%;
    right: 18%;
    width: 56px;
    height: 2px;
    border-radius: 2px;
    background: linear-gradient(90deg, transparent, #FFFFFF);
    transform: rotate(28deg);
    opacity: 0;
  }
  .scene.night .shoot { animation: shoot 7s linear infinite; }
  @keyframes shoot {
    0%, 78% { opacity: 0; transform: rotate(28deg) translateX(0); }
    82% { opacity: 1; }
    92%, 100% { opacity: 0; transform: rotate(28deg) translateX(-180px); }
  }

  /* ground shadow + the character */
  .ground {
    position: absolute;
    bottom: 15%;
    left: 50%;
    width: 150px;
    height: 18px;
    transform: translateX(-50%);
    border-radius: 50%;
    background: var(--shadow);
    transition: background-color .6s var(--ease-out);
  }
  .mochi-wrap {
    position: absolute;
    bottom: 17%;
    left: 50%;
    width: 120px;
    height: 120px;
    margin-left: -60px;
    transform-origin: bottom center;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  .mochi {
    width: 100%;
    height: 100%;
    border-radius: 50% 50% 46% 46% / 56% 56% 44% 44%;
    background: var(--blob);
    border: 2px solid var(--blob-line);
    position: relative;
    transition: background-color .6s var(--ease-out), border-color .6s var(--ease-out);
    animation: breathe 2s ease-in-out infinite;
    transform-origin: bottom center;
  }
  .scene.night .mochi { animation-duration: 3s; }
  @keyframes breathe {
    0%, 100% { transform: scale(1, 1); }
    50% { transform: scale(1.03, .97); }
  }
  .eye {
    position: absolute;
    top: 42%;
    width: 10px;
    height: 14px;
    border-radius: 50%;
    background: #111111;
    transition: opacity .3s ease-out, background-color .6s var(--ease-out);
  }
  .eye.l { left: 28%; }
  .eye.r { right: 28%; }
  .eye-closed {
    position: absolute;
    top: 44%;
    width: 14px;
    height: 8px;
    border-bottom: 3px solid #F5F5F5;
    border-radius: 0 0 14px 14px;
    opacity: 0;
    transition: opacity .3s ease-out;
  }
  .eye-closed.l { left: 26%; }
  .eye-closed.r { right: 26%; }
  .scene.night .eye { opacity: 0; }
  .scene.night .eye-closed { opacity: 1; }
  .mouth {
    position: absolute;
    top: 58%;
    left: 50%;
    width: 16px;
    height: 9px;
    margin-left: -8px;
    border-bottom: 3px solid #111111;
    border-radius: 0 0 16px 16px;
    transition: opacity .3s ease-out;
  }
  .scene.night .mouth { opacity: 0; }
  .mouth-sleep {
    position: absolute;
    top: 60%;
    left: 50%;
    width: 10px;
    height: 10px;
    margin-left: -5px;
    border-radius: 50%;
    background: #F5F5F5;
    opacity: 0;
    transition: opacity .3s ease-out;
  }
  .scene.night .mouth-sleep { opacity: .9; }
  /* sleep cap: slides in at night */
  .cap {
    position: absolute;
    top: -22px;
    left: 50%;
    width: 74px;
    height: 40px;
    margin-left: -37px;
    transform: translateY(-140%) rotate(-8deg);
    opacity: 0;
    transition: transform .6s var(--ease-out), opacity .6s var(--ease-out);
    z-index: 2;
  }
  .cap .cone {
    width: 74px;
    height: 40px;
    background: #7DE3B1;
    border-radius: 40px 40px 8px 8px;
    clip-path: polygon(0 100%, 18% 0, 82% 0, 100% 100%);
  }
  .cap .pom {
    position: absolute;
    top: -8px;
    right: 2px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #FFFFFF;
    border: 2px solid #E9E9E9;
  }
  .scene.night .cap { transform: translateY(0) rotate(-8deg); opacity: 1; }
  /* feet */
  .foot {
    position: absolute;
    bottom: -6px;
    width: 26px;
    height: 12px;
    border-radius: 50%;
    background: var(--blob);
    border: 2px solid var(--blob-line);
    transition: background-color .6s var(--ease-out), border-color .6s var(--ease-out);
  }
  .foot.l { left: 16px; }
  .foot.r { right: 16px; }

  /* click: day hop, night sleepy hop — two jobs split wrapper/inner */
  .mochi-wrap.hop { animation: mochi-hop .6s ease-in-out both; }
  .mochi-wrap.sleep-hop { animation: mochi-sleep .8s ease-in-out both; }
  @keyframes mochi-hop {
    0%, 100% { transform: translateY(0) rotate(0deg) scale(1, 1); }
    40% { transform: translateY(-26%) rotate(0deg) scale(.98, 1.02); }
    60% { transform: translateY(0) rotate(0deg) scale(1.12, .9); }
    80% { transform: translateY(-12%) rotate(-6deg) scale(.98, 1.02); }
  }
  @keyframes mochi-sleep {
    0%, 100% { transform: translateY(0) scale(1, 1); }
    50% { transform: translateY(-12%) scale(1.02, .98); }
  }
  /* deco burst on day click: 5 pieces, staggered 0.4–1.1s, two easings */
  .deco {
    position: absolute;
    top: 30%;
    left: 50%;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    opacity: 0;
    pointer-events: none;
  }
  .deco.d1 { background: #F17D83; }
  .deco.d2 { background: #EFC767; }
  .deco.d3 { background: #7DE3B1; }
  .deco.d4 { background: #F17D83; border-radius: 2px; transform: rotate(45deg); }
  .deco.d5 { background: #EFC767; border-radius: 2px; transform: rotate(45deg); }
  .burst .deco { animation: fly .8s var(--ease-float) var(--d) both, move .8s var(--ease-soft) var(--d) both; }
  @keyframes fly {
    from, to { opacity: 0; }
    30%, 70% { opacity: 1; }
    from { transform: translateY(0); }
    to { transform: translateY(-160%); }
  }
  @keyframes move { to { transform: translate(var(--x), var(--y)) rotate(var(--r)); } }
  /* Z letters on night click */
  .zzz {
    position: absolute;
    bottom: 34%;
    left: 62%;
    font-weight: 800;
    font-size: 22px;
    color: #B9B9D6;
    opacity: 0;
    pointer-events: none;
  }
  .sleeping .zzz { animation: zfloat 1.2s var(--ease-out) var(--d) both; }
  @keyframes zfloat {
    0% { opacity: 0; transform: translateY(0) scale(.7); }
    25% { opacity: 1; }
    100% { opacity: 0; transform: translateY(-56px) scale(1.2); }
  }
  /* second beat: a small "!" pops above the character after the hop */
  .cheer {
    position: absolute;
    bottom: 40%;
    left: 50%;
    margin-left: -11px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #111111;
    color: #FFFFFF;
    font-size: 14px;
    font-weight: 800;
    line-height: 22px;
    text-align: center;
    opacity: 0;
    transform: scale(0);
    pointer-events: none;
  }
  .cheering .cheer { animation: cheer-pop .5s var(--ease-out) .6s both; }
  @keyframes cheer-pop {
    0% { opacity: 0; transform: scale(0); }
    40% { opacity: 1; transform: scale(1.25); }
    70% { transform: scale(.95); }
    100% { opacity: 1; transform: scale(1); }
  }
  .scene.night .cheer { background: #F5E9B8; color: #14141F; }

  .hint {
    position: absolute;
    bottom: 6%;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 11px;
    letter-spacing: .3em;
    text-indent: .3em;
    color: var(--dim);
    user-select: none;
  }

  /* ---------- the toggle: a toy, not a switch ---------- */
  .toggle-row {
    display: flex;
    align-items: center;
    gap: 14px;
    margin-top: 22px;
  }
  .toggle-row .lbl { font-size: 12px; font-weight: 700; letter-spacing: .3em; color: var(--dim); }
  .toggle-row .lbl.on { color: var(--ink); }
  .toggle {
    width: 96px;
    height: 44px;
    border-radius: 999px;
    border: none;
    cursor: pointer;
    position: relative;
    background: linear-gradient(90deg, #F5F5F5, #E9E9E9);
    box-shadow: inset 0 2px 6px rgba(17, 17, 17, .08);
    transition: background .6s var(--ease-out);
    -webkit-tap-highlight-color: transparent;
  }
  .dn-root.night .toggle { background: linear-gradient(90deg, #262638, #1E1E2E); }
  .toggle:active .knob { transform: scale(.88); }
  .knob {
    position: absolute;
    top: 4px;
    left: 4px;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #F5C518;
    box-shadow: 0 2px 8px rgba(17, 17, 17, .18);
    transition: transform .6s var(--ease-out), background-color .6s var(--ease-out);
  }
  .knob::before {
    content: "";
    position: absolute;
    inset: 9px;
    border-radius: 50%;
    background: rgba(255, 255, 255, .55);
    transition: opacity .3s ease-out;
  }
  .dn-root.night .knob {
    transform: translateX(52px);
    background: #F5E9B8;
  }
  .dn-root.night .knob::before { opacity: 0; }
  .knob .moon-face {
    position: absolute;
    inset: 0;
    opacity: 0;
    transition: opacity .3s ease-out;
  }
  .knob .moon-face::before, .knob .moon-face::after {
    content: "";
    position: absolute;
    border-radius: 50%;
    background: rgba(180, 168, 120, .55);
  }
  .knob .moon-face::before { width: 7px; height: 7px; top: 9px; left: 8px; }
  .knob .moon-face::after { width: 5px; height: 5px; top: 20px; left: 19px; }
  .dn-root.night .knob .moon-face { opacity: 1; }

  /* ---------- code window: the keyframes are part of the poster ---------- */
  .codewin {
    width: min(560px, calc(100vw - 32px));
    margin-top: 22px;
    border-radius: 20px;
    background: var(--panel, #F9F9F9);
    border: 1px solid var(--line, #E9E9E9);
    overflow: hidden;
    transition: background-color .6s var(--ease-out), border-color .6s var(--ease-out);
  }
  .dn-root.night .codewin { --panel: #1E1E2E; --line: #2E2E44; }
  .codewin .bar {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 14px;
    border-bottom: 1px solid var(--line, #E9E9E9);
  }
  .codewin .bar i { width: 10px; height: 10px; border-radius: 50%; background: #E9E9E9; }
  .codewin .bar i:nth-child(1) { background: #F17D83; }
  .codewin .bar i:nth-child(2) { background: #EFC767; }
  .codewin .bar i:nth-child(3) { background: #7DE3B1; }
  .codewin .bar span { margin-left: 8px; font-size: 12px; font-weight: 600; color: var(--dim); letter-spacing: .04em; }
  .codewin pre {
    padding: 14px 16px;
    font-family: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
    font-size: 12px;
    line-height: 1.7;
    color: var(--ink);
    overflow-x: auto;
  }
  .codewin pre .c { color: var(--dim); }

  .source {
    width: min(560px, calc(100vw - 32px));
    margin: 18px 0 40px;
    font-size: 12px;
    line-height: 1.8;
    color: var(--dim);
  }
  .source a { color: inherit; }
  @media (prefers-reduced-motion: reduce) {
    html:not([data-motion="full"]) .mochi,
    html:not([data-motion="full"]) .sun::before,
    html:not([data-motion="full"]) .cloud,
    html:not([data-motion="full"]) .scene.night .star,
    html:not([data-motion="full"]) .scene.night .shoot,
    html:not([data-motion="full"]) .scene.night .moon {
      animation: none !important;
    }
  }
  html[data-motion="off"] .mochi,
  html[data-motion="off"] .sun::before,
  html[data-motion="off"] .cloud,
  html[data-motion="off"] .scene.night .star,
  html[data-motion="off"] .scene.night .shoot,
  html[data-motion="off"] .scene.night .moon {
    animation: none !important;
  }
</style>
<div class="dn-root" id="dn-root">
<div class="scene" id="scene">
    <div class="word">MOTION<small id="wordSub">DAY &middot; PLAY WITH MOCHI</small></div>
    <div class="sun"></div>
    <div class="moon"></div>
    <div class="cloud c1"></div>
    <div class="cloud c2"></div>
    <span class="star" style="top:16%;left:14%;--d:.2s"></span>
    <span class="star" style="top:26%;left:26%;--d:.9s"></span>
    <span class="star" style="top:12%;left:44%;--d:1.4s"></span>
    <span class="star" style="top:30%;left:58%;--d:.5s"></span>
    <span class="star" style="top:18%;left:72%;--d:1.1s"></span>
    <span class="star" style="top:36%;left:82%;--d:.1s"></span>
    <span class="star" style="top:42%;left:10%;--d:1.7s"></span>
    <span class="star" style="top:8%;left:86%;--d:.7s"></span>
    <span class="shoot"></span>
    <div class="ground"></div>
    <div class="mochi-wrap" id="mochiWrap" role="button" tabindex="0" aria-label="Mochi, the blob character. Press to make it jump.">
      <div class="cap"><div class="cone"></div><div class="pom"></div></div>
      <div class="mochi">
        <span class="eye l"></span><span class="eye r"></span>
        <span class="eye-closed l"></span><span class="eye-closed r"></span>
        <span class="mouth"></span><span class="mouth-sleep"></span>
        <span class="foot l"></span><span class="foot r"></span>
      </div>
    </div>
    <span class="deco d1" style="--d:.4s;--x:-90%;--y:40%;--r:-12deg"></span>
    <span class="deco d2" style="--d:.55s;--x:-130%;--y:55%;--r:-22deg"></span>
    <span class="deco d3" style="--d:.75s;--x:70%;--y:45%;--r:10deg"></span>
    <span class="deco d4" style="--d:.9s;--x:110%;--y:60%;--r:18deg"></span>
    <span class="deco d5" style="--d:1.1s;--x:-40%;--y:80%;--r:-8deg"></span>
    <span class="zzz" style="--d:0s">Z</span>
    <span class="zzz" style="--d:.35s;left:68%;bottom:38%;font-size:17px">z</span>
    <span class="zzz" style="--d:.7s;left:72%;bottom:42%;font-size:13px">z</span>
    <div class="cheer">!</div>
    <div class="hint" id="hint">TAP MOCHI &middot; 点一下小年糕</div>
  </div>

  <div class="toggle-row">
    <span class="lbl on" id="lblDay">DAY</span>
    <button class="toggle" id="themeToggle" aria-pressed="false" aria-label="Switch between day and night">
      <span class="knob"><span class="moon-face"></span></span>
    </button>
    <span class="lbl" id="lblNight">NIGHT</span>
  </div>

  <div class="codewin">
    <div class="bar"><i></i><i></i><i></i><span>mochi-hop.css</span></div>
<pre><span class="c">/* one hop: squash, stretch, tip — 0.6s, ease-in-out */</span>
.mochi-wrap { transform-origin: bottom center; }
@keyframes mochi-hop {
  0%, 100% { transform: translateY(0) rotate(0deg) scale(1, 1); }
  40% { transform: translateY(-26%) scale(.98, 1.02); }
  60% { transform: translateY(0) scale(1.12, .9); }
  80% { transform: translateY(-12%) rotate(-6deg); }
}</pre>
  </div>

  <p class="source">Inspired by the look of <a href="https://yuidot.net">yuidot.net</a> (yui. / @yu1dot): a white field, a toy-like world, big MOTION type, a clickable character. This page is original code written from scratch — no code, text, image, or asset from that site was copied. Day palette measured from the site's public built files (#F9F9F9 / #F5F5F5 / #E9E9E9, Montserrat); the night palette is our own design, a deliberate inversion in the same spirit. Character "Mochi" is an original CSS/SVG blob, not the site's mascot.</p>
</div>
<script>
  (function () {
    var root = document.getElementById('dn-root');
    var scene = document.getElementById('scene');
    var wrap = document.getElementById('mochiWrap');
    var toggle = document.getElementById('themeToggle');
    var lblDay = document.getElementById('lblDay');
    var lblNight = document.getElementById('lblNight');
    var wordSub = document.getElementById('wordSub');
    var hint = document.getElementById('hint');
    var night = false;

    function replay(el, cls) {
      el.classList.remove(cls);
      void el.offsetWidth;
      el.classList.add(cls);
    }
    function setTheme(isNight) {
      night = isNight;
      root.classList.toggle('night', night);
      scene.classList.toggle('night', night);
      toggle.setAttribute('aria-pressed', String(night));
      lblDay.classList.toggle('on', !night);
      lblNight.classList.toggle('on', night);
      wordSub.textContent = night ? 'NIGHT · MOCHI IS SLEEPING' : 'DAY · PLAY WITH MOCHI';
      hint.textContent = night ? 'TAP MOCHI · 点一下，冒个 Z' : 'TAP MOCHI · 点一下小年糕';
    }
    toggle.addEventListener('click', function () { setTheme(!night); });

    function poke() {
      if (night) {
        replay(wrap, 'sleep-hop');
        replay(scene, 'sleeping');
      } else {
        replay(wrap, 'hop');
        replay(scene, 'burst');
        replay(scene, 'cheering');
      }
    }
    wrap.addEventListener('pointerdown', poke);
    wrap.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); }
    });
    /* opening beat: one hop shortly after load, like the author's auto-playing demos */
    setTimeout(function () { replay(wrap, 'hop'); replay(scene, 'burst'); }, 700);
  })();
</script>"""
    return Template("""  <section>
    <h2>Signature: $title</h2>
    <p style="color: $dim; font-size: 14px; margin: 0 0 16px;">$note</p>
    $inner
  </section>
""").substitute(title="day and night, one scene, one character",
                note="Mochi the blob, on a white field by day and asleep under a cratered moon by night. Tap Mochi to make it hop; flip the sun/moon toggle to change the time of day. Original code, inspired by the look of yuidot.net — nothing copied from that site.",
                dim=tok["dim"], inner=inner)


def _sig_sakuga(tok):
    # Ported verbatim from finktheartist/sakuga-vfx (MIT): the shared
    # core once, then the 11 control scripts in order, exactly as the
    # repo's own gallery page loads them. The repo says "twelve" but
    # ships 11 controls; the gallery lists 12 cards because the button
    # appears twice (primary + secondary), and so does this page.
    if not SAKUGA_CONTROLS or not SAKUGA_CORE:
        return ""
    el = tok["element"]
    dim = tok["dim"]
    faint = tok["faint"]
    accent = tok["accent"]
    cards = []
    def card(title, how, widget, said_id):
        cards.append(
            '<div class="sk-card">'
            f"<h3>{title}</h3>"
            f'<p class="sk-how">{how}</p>'
            f'<div class="sk-stage">{widget}</div>'
            f'<p class="sk-said" id="{said_id}" aria-live="polite"></p>'
            "</div>"
        )
    card("Primary button", "Click it.",
         '<sakuga-button data-demo="primary">Confirm</sakuga-button>', "said-btn")
    card("Secondary button", "Click it.",
         '<sakuga-button variant="secondary">Cancel</sakuga-button>', "said-btn2")
    card("Toggle", "Flip it, then flip it back.",
         '<sakuga-toggle label="Notifications"></sakuga-toggle>', "said-toggle")
    card("Slider", "Drag it fast, and let go while it is still moving.",
         '<sakuga-slider value="30" label="Volume"></sakuga-slider>', "said-slider")
    card("Checkbox", "Tick it.",
         '<sakuga-checkbox>Remember me</sakuga-checkbox>', "said-check")
    card("Radio", "Pick the other one.",
         '<sakuga-radio label="Plan"><option value="a" selected>Option A</option><option value="b">Option B</option></sakuga-radio>', "said-radio")
    card("Text input", "Click it and type.",
         '<sakuga-input label="Text" placeholder="Type something"></sakuga-input>', "said-input")
    card("Tabs", "Pick another tab, or use the arrow keys.",
         '<sakuga-tabs label="Sections"><option>Home</option><option>Profile</option><option>Settings</option></sakuga-tabs>', "said-tabs")
    card("Progress", "It plays a load by itself, in surges. Click it to start again.",
         '<sakuga-progress demo label="Loading"></sakuga-progress>', "said-progress")
    card("Rating", "Give it five.",
         '<sakuga-rating label="Rating"></sakuga-rating>', "said-rating")
    card("Toast", "Press Save.",
         '<div class="sk-toastwrap"><sakuga-button variant="secondary" data-demo="save">Save</sakuga-button><sakuga-toast></sakuga-toast></div>', "said-toast")
    card("Tooltip", "Hover, focus or tap the button.",
         '<sakuga-tooltip text="Helpful hint!"></sakuga-tooltip>', "said-tip")
    scripts = "<script>" + SAKUGA_CORE + "</script>\n" + "".join(
        "<script>" + SAKUGA_CONTROLS[n] + "</script>\n" for n in SAKUGA_ORDER)
    inner = (
        "<style>\n"
        "  .sk-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 18px; width: 100%; }\n"
        f"  .sk-card {{ display: flex; flex-direction: column; min-width: 0; border: 1.5px solid {faint}; border-radius: 18px; background: #FFFFFF; color: {el}; }}\n"
        "  .sk-card h3 { margin: 0; padding: 14px 16px 0; font-size: 15px; font-weight: 700; }\n"
        f"  .sk-how {{ margin: 2px 0 0; padding: 0 16px; color: {dim}; font-size: 13px; }}\n"
        "  .sk-stage { flex: 1; display: grid; place-items: center; min-height: 200px; padding: 24px 16px; }\n"
        f"  .sk-said {{ min-height: 1.45em; margin: 0; padding: 0 16px 12px; color: {dim}; font-size: 13px; text-align: center; }}\n"
        "  .sk-toastwrap { position: relative; display: grid; justify-items: center; gap: 22px; }\n"
        "</style>\n"
        '<div class="sk-grid">' + "".join(cards) + "</div>\n"
        + scripts +
        """<script>
(function () {
  function say(id, t) { var e = document.getElementById(id); if (e) e.textContent = t; }
  document.querySelectorAll('sakuga-button[data-demo="primary"]').forEach(function (el) {
    el.addEventListener('click', function () { say('said-btn', 'Clicked'); setTimeout(function () { el.done(); }, 760); });
  });
  document.querySelectorAll('sakuga-button[variant="secondary"]:not([data-demo="save"])').forEach(function (el) {
    el.addEventListener('click', function () { say('said-btn2', 'Clicked'); });
  });
  document.querySelectorAll('sakuga-toggle').forEach(function (el) {
    el.addEventListener('change', function () { say('said-toggle', 'change: ' + (el.checked ? 'on' : 'off')); });
  });
  document.querySelectorAll('sakuga-slider').forEach(function (el) {
    el.addEventListener('change', function () { say('said-slider', 'change: ' + el.value); });
  });
  document.querySelectorAll('sakuga-checkbox').forEach(function (el) {
    el.addEventListener('change', function () { say('said-check', 'change: ' + (el.checked ? 'on' : 'off')); });
  });
  document.querySelectorAll('sakuga-radio').forEach(function (el) {
    el.addEventListener('change', function () { say('said-radio', 'change: ' + el.value); });
  });
  document.querySelectorAll('sakuga-input').forEach(function (el) {
    el.addEventListener('change', function () { say('said-input', 'change: ' + el.value); });
  });
  document.querySelectorAll('sakuga-tabs').forEach(function (el) {
    el.addEventListener('change', function (e) { say('said-tabs', 'Tab: ' + e.detail.label); });
  });
  document.querySelectorAll('sakuga-progress').forEach(function (el) {
    el.addEventListener('sakuga:done', function () { say('said-progress', 'sakuga:done'); });
    el.addEventListener('click', function () { if (el.set) el.set(0); });
  });
  document.querySelectorAll('sakuga-rating').forEach(function (el) {
    el.addEventListener('change', function () { say('said-rating', 'change: ' + el.value); });
  });
  document.querySelectorAll('[data-demo="save"]').forEach(function (el) {
    el.addEventListener('click', function () {
      var toast = el.parentElement.querySelector('sakuga-toast');
      if (toast) toast.show('Saved successfully!');
      say('said-toast', 'Saved successfully!');
    });
  });
})();
</script>
"""
    )
    return _sig_section(
        "Sakuga controls",
        "Twelve ordinary controls that react like anime: squash and overshoot on springs, drawn effects (smoke, impact bursts, splashes, slashes) with manga sound-effect lettering. The code is the author's own, ported verbatim from finktheartist/sakuga-vfx (MIT).",
        inner, tok, grid=True)


def _sig_twoclipping_ui_morph(tok):
    # Vault-native rebuild of @twoclipping's UI morph (post
    # 2103273003555402193, 2026-09-24), from the post's own description
    # and the open-design rebuild (nexu-io/open-design, Apache 2.0):
    # one shape morphing through button, loader, check, dynamic
    # island, music player, volume slider, toggle, liquid tabs,
    # chart, command-K palette and toast, on a 120 BPM beat grid
    # (0.5s per beat, 28 beats, seamless loop), light warm-grey
    # canvas #EDEDE8, black/white components, Geist first in the font
    # stack (system fallback, no hotlinked fonts), springs with tiny
    # overshoot at most (0.3, 1.3, 0.4, 1). No GSAP, no copied code:
    # the morph is CSS transitions + a JS beat sequencer. Step labels
    # that the post does not name (button copy, tab names, toast copy,
    # the palette result row) are generic stand-ins, noted in the
    # DESIGN.md. The camera zooms in the video are replaced by the
    # shape staying centred while the stage stays fixed.
    return _sig_section(
        "one shape, eleven states, 120 BPM",
        "Auto-plays on a 0.5s beat grid (28 beats, loops). Click a step to jump to it, pause to freeze, or click the shape to step one beat.",
        """<style>
  .tc-wrap { width: 100%; }
  .tc-stage { position: relative; width: 100%; height: 300px; background: #EDEDE8; border-radius: 16px; overflow: hidden; }
  .tc-shape { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: grid; place-items: center; overflow: hidden; transition: width .45s cubic-bezier(0.3, 1.3, 0.4, 1), height .45s cubic-bezier(0.3, 1.3, 0.4, 1), border-radius .45s cubic-bezier(0.3, 1.3, 0.4, 1), background-color .3s ease; font-family: Geist, -apple-system, "Segoe UI", system-ui, sans-serif; color: #0A0A0A; }
  .tc-content { transition: opacity .15s ease, filter .15s ease; display: grid; place-items: center; width: 100%; height: 100%; }
  .tc-btn { color: #fff; font-size: 15px; font-weight: 600; letter-spacing: .01em; }
  .tc-spin { width: 34px; height: 34px; border-radius: 50%; border: 3px solid #D0D1CA; border-top-color: #0A0A0A; animation: tc-spin 0.8s linear infinite; }
  @keyframes tc-spin { to { transform: rotate(1turn); } }
  .tc-check { width: 40px; height: 40px; }
  .tc-check path { stroke: #0A0A0A; stroke-width: 4; fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 30; stroke-dashoffset: 30; animation: tc-draw .4s ease forwards; }
  @keyframes tc-draw { to { stroke-dashoffset: 0; } }
  .tc-island-dot { width: 8px; height: 8px; border-radius: 50%; background: #fff; animation: tc-pulse 1s ease-in-out infinite; }
  @keyframes tc-pulse { 0%, 100% { opacity: .4; transform: scale(.8); } 50% { opacity: 1; transform: scale(1.15); } }
  .tc-music { display: flex; align-items: center; gap: 12px; width: 100%; padding: 0 20px; }
  .tc-play { width: 34px; height: 34px; border-radius: 50%; background: #0A0A0A; color: #fff; display: grid; place-items: center; font-size: 13px; flex: none; }
  .tc-track { flex: 1; height: 4px; background: #D0D1CA; border-radius: 9999px; overflow: hidden; }
  .tc-fill { height: 100%; background: #0A0A0A; border-radius: 9999px; transition: width .45s ease; }
  .tc-time { font-size: 11px; color: #666; font-variant-numeric: tabular-nums; }
  .tc-slider { position: relative; width: 100%; padding: 0 22px; }
  .tc-slider .tc-track { height: 6px; }
  .tc-thumb { position: absolute; top: 50%; width: 26px; height: 26px; border-radius: 50%; background: #fff; border: 2px solid #0A0A0A; transform: translate(-50%, -50%); transition: left .45s cubic-bezier(0.3, 1.3, 0.4, 1), scale .3s ease; box-shadow: 0 2px 6px rgba(0,0,0,.18); }
  .tc-toggle { width: 96px; height: 56px; border-radius: 9999px; background: #D0D1CA; position: relative; transition: background-color .3s ease; }
  .tc-toggle .tc-knob { position: absolute; top: 4px; left: 4px; width: 48px; height: 48px; border-radius: 50%; background: #fff; box-shadow: 0 2px 6px rgba(0,0,0,.2); transition: left .45s cubic-bezier(0.3, 1.3, 0.4, 1); }
  .tc-toggle.on { background: #0A0A0A; }
  .tc-toggle.on .tc-knob { left: 44px; }
  .tc-tabs { display: flex; gap: 4px; padding: 5px; }
  .tc-tab { position: relative; z-index: 1; padding: 10px 18px; font-size: 14px; font-weight: 600; color: #666; border-radius: 9999px; transition: color .3s ease; white-space: nowrap; }
  .tc-tab.on { color: #fff; }
  .tc-tabpill { position: absolute; top: 5px; bottom: 5px; border-radius: 9999px; background: #0A0A0A; transition: left .45s cubic-bezier(0.3, 1.3, 0.4, 1), width .45s cubic-bezier(0.3, 1.3, 0.4, 1); }
  .tc-chart { display: flex; flex-direction: column; gap: 8px; width: 100%; padding: 16px 18px; }
  .tc-chart-head { display: flex; justify-content: space-between; align-items: center; font-size: 12px; font-weight: 600; }
  .tc-switch { display: flex; background: #EDEDE8; border-radius: 9999px; padding: 2px; font-size: 11px; }
  .tc-switch span { padding: 3px 9px; border-radius: 9999px; color: #666; }
  .tc-switch span.on { background: #0A0A0A; color: #fff; }
  .tc-bars { display: flex; align-items: flex-end; gap: 8px; height: 74px; }
  .tc-bar { flex: 1; background: #0A0A0A; border-radius: 4px 4px 0 0; transform-origin: bottom; animation: tc-grow .5s cubic-bezier(0.3, 1.3, 0.4, 1) both; }
  @keyframes tc-grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
  .tc-tip { position: absolute; top: 8px; right: 12px; background: #0A0A0A; color: #fff; font-size: 11px; padding: 4px 8px; border-radius: 6px; }
  .tc-cmdk { display: flex; flex-direction: column; width: 100%; padding: 12px 16px; gap: 8px; }
  .tc-query { display: flex; gap: 8px; align-items: center; font-size: 15px; font-weight: 500; }
  .tc-caret { width: 2px; height: 18px; background: #0A0A0A; animation: tc-blink 1s steps(1) infinite; }
  @keyframes tc-blink { 50% { opacity: 0; } }
  .tc-result { display: flex; justify-content: space-between; font-size: 13px; background: #EDEDE8; border-radius: 8px; padding: 8px 10px; }
  .tc-toast { color: #fff; font-size: 14px; font-weight: 600; display: flex; gap: 8px; align-items: center; }
  .tc-controls { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; }
  .tc-steps { display: flex; flex-wrap: wrap; gap: 6px; }
  .tc-step { font-size: 12px; padding: 5px 10px; border-radius: 9999px; border: 1px solid #D0D1CA; background: #fff; color: #333; cursor: pointer; }
  .tc-step.on { background: #0A0A0A; color: #fff; border-color: #0A0A0A; }
  .tc-beats { display: flex; gap: 3px; align-items: center; }
  .tc-beat { width: 7px; height: 7px; border-radius: 50%; background: #D0D1CA; }
  .tc-beat.on { background: #0A0A0A; transform: scale(1.3); }
  .tc-beat-now { background: #0A0A0A; }
  .tc-foot { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: #666; }
  .tc-playbtn { font-size: 12px; padding: 5px 12px; border-radius: 9999px; border: 1px solid #0A0A0A; background: #fff; cursor: pointer; }
</style>
<div class="tc-wrap">
  <div class="tc-stage"><div class="tc-shape" id="tc-shape"><div class="tc-content" id="tc-content"></div></div></div>
  <div class="tc-controls">
    <div class="tc-steps" id="tc-steps"></div>
    <div class="tc-beats" id="tc-beats"></div>
    <div class="tc-foot"><span id="tc-readout">Beat 1 / 28 · 120 BPM</span><button class="tc-playbtn" id="tc-playbtn">Pause</button></div>
  </div>
</div>
<script>
(function () {
  var shape = document.getElementById('tc-shape');
  var content = document.getElementById('tc-content');
  var stepsEl = document.getElementById('tc-steps');
  var beatsEl = document.getElementById('tc-beats');
  var readout = document.getElementById('tc-readout');
  var playbtn = document.getElementById('tc-playbtn');
  var TOTAL = 28, beat = 0, timer = null;
  var BARS = [34, 58, 44, 74, 52, 66, 40];
  function checkSvg() { return '<svg class="tc-check" viewBox="0 0 40 40"><path d="M8 21 L17 30 L33 11"/></svg>'; }
  var STATES = [
    { key: 'button', label: 'Button', start: 0, end: 2, w: 200, h: 56, r: 9999, bg: '#0A0A0A',
      html: function () { return '<span class="tc-btn">Continue</span>'; } },
    { key: 'loader', label: 'Loader', start: 2, end: 4, w: 72, h: 72, r: 9999, bg: '#FFFFFF',
      html: function () { return '<div class="tc-spin"></div>'; } },
    { key: 'check', label: 'Check', start: 4, end: 5, w: 72, h: 72, r: 9999, bg: '#FFFFFF',
      html: function () { return checkSvg(); } },
    { key: 'island', label: 'Dynamic island', start: 5, end: 7, w: 220, h: 40, r: 9999, bg: '#0A0A0A',
      html: function () { return '<div class="tc-island-dot"></div>'; } },
    { key: 'music', label: 'Music player', start: 7, end: 11, w: 300, h: 96, r: 20, bg: '#FFFFFF',
      html: function (sub) {
        var icon = sub === 0 ? '▶' : '❚❚';
        var pct = [8, 30, 55, 80][Math.min(sub, 3)];
        return '<div class="tc-music"><span class="tc-play">' + icon + '</span>'
          + '<div class="tc-track"><div class="tc-fill" style="width:' + pct + '%"></div></div>'
          + '<span class="tc-time">0:' + (10 + sub * 5) + '</span></div>';
      } },
    { key: 'slider', label: 'Volume slider', start: 11, end: 13, w: 280, h: 56, r: 9999, bg: '#FFFFFF',
      html: function (sub) {
        var pct = sub === 0 ? 62 : 100;
        var left = sub === 0 ? 62 : 108;
        var stretch = sub === 0 ? '' : ' scale(1.5, 1.2)';
        return '<div class="tc-slider"><div class="tc-track"><div class="tc-fill" style="width:' + pct + '%"></div></div>'
          + '<div class="tc-thumb" style="left:' + left + '%; transform: translate(-50%, -50%)' + stretch + '"></div></div>';
      } },
    { key: 'toggle', label: 'Toggle', start: 13, end: 15, w: 96, h: 56, r: 9999, bg: 'transparent',
      html: function (sub) { return '<div class="tc-toggle' + (sub === 0 ? '' : ' on') + '"><div class="tc-knob"></div></div>'; } },
    { key: 'tabs', label: 'Liquid tabs', start: 15, end: 17, w: 300, h: 56, r: 9999, bg: '#FFFFFF',
      html: function (sub) {
        var tabs = ['Home', 'Search', 'Profile'];
        var lefts = [5, 104, 203], widths = [82, 92, 92];
        var i = sub === 0 ? 0 : 1;
        var html = '<div class="tc-tabs" style="position:relative"><div class="tc-tabpill" style="left:' + lefts[i] + 'px;width:' + widths[i] + 'px"></div>';
        tabs.forEach(function (t, j) { html += '<span class="tc-tab' + (j === i ? ' on' : '') + '">' + t + '</span>'; });
        return html + '</div>';
      } },
    { key: 'chart', label: 'Chart', start: 17, end: 21, w: 300, h: 160, r: 20, bg: '#FFFFFF',
      html: function (sub) {
        var bars = BARS.map(function (h, i) {
          return '<div class="tc-bar" style="height:' + h + 'px; animation-delay:' + (i * 0.06) + 's"></div>';
        }).join('');
        var tip = sub >= 2 ? '<div class="tc-tip">Tue · 42</div>' : '';
        return '<div class="tc-chart"><div class="tc-chart-head"><span>Activity</span>'
          + '<span class="tc-switch"><span>Day</span><span class="on">Week</span></span></div>'
          + '<div class="tc-bars">' + bars + '</div>' + tip + '</div>';
      } },
    { key: 'cmdk', label: 'Command-K', start: 21, end: 25, w: 320, h: 112, r: 16, bg: '#FFFFFF',
      html: function (sub) {
        var typed = ['f', 'fr', 'fra', 'frame'][Math.min(sub, 3)];
        var res = sub >= 3 ? '<div class="tc-result"><span>Frame</span><span>↵</span></div>' : '';
        return '<div class="tc-cmdk"><div class="tc-query"><span>⌘K</span><span>' + typed + '</span><span class="tc-caret"></span></div>' + res + '</div>';
      } },
    { key: 'toast', label: 'Toast', start: 25, end: 27, w: 240, h: 48, r: 9999, bg: '#0A0A0A',
      html: function () { return '<span class="tc-toast">✓ Copied to clipboard</span>'; } },
    { key: 'return', label: 'Back to button', start: 27, end: 28, w: 200, h: 56, r: 9999, bg: '#0A0A0A',
      html: function () { return '<span class="tc-btn">Continue</span>'; } },
  ];
  STATES.forEach(function (s, i) {
    var b = document.createElement('button');
    b.className = 'tc-step'; b.textContent = s.label;
    b.addEventListener('click', function () { beat = s.start; render(); });
    stepsEl.appendChild(b);
  });
  for (var i = 0; i < TOTAL; i++) {
    var d = document.createElement('span');
    d.className = 'tc-beat'; beatsEl.appendChild(d);
  }
  var dots = beatsEl.children, chips = stepsEl.children;
  function stateAt(b) {
    for (var i = 0; i < STATES.length; i++) {
      if (b >= STATES[i].start && b < STATES[i].end) return { s: STATES[i], i: i, sub: b - STATES[i].start };
    }
    return { s: STATES[0], i: 0, sub: 0 };
  }
  function render() {
    var cur = stateAt(beat);
    var s = cur.s;
    shape.style.width = s.w + 'px';
    shape.style.height = s.h + 'px';
    shape.style.borderRadius = (s.r === 9999 ? '9999px' : s.r + 'px');
    shape.style.backgroundColor = s.bg;
    content.innerHTML = s.html(cur.sub);
    for (var i = 0; i < TOTAL; i++) dots[i].className = 'tc-beat' + (i === beat ? ' on' : (i < beat ? ' tc-beat-now' : ''));
    for (var j = 0; j < STATES.length; j++) chips[j].className = 'tc-step' + (j === cur.i ? ' on' : '');
    readout.textContent = 'Beat ' + (beat + 1) + ' / ' + TOTAL + ' · 120 BPM · ' + s.label;
  }
  function tick() { beat = (beat + 1) % TOTAL; render(); }
  function play() { if (!timer) timer = setInterval(tick, 500); playbtn.textContent = 'Pause'; }
  function pause() { clearInterval(timer); timer = null; playbtn.textContent = 'Play'; }
  playbtn.addEventListener('click', function () { if (timer) pause(); else play(); });
  shape.addEventListener('click', function () { tick(); });
  render();
  if (!(window.__dvMotionMuted ? window.__dvMotionMuted()
      : window.matchMedia('(prefers-reduced-motion: reduce)').matches)) play();
})();
</script>
""",
        tok,
    )


def _sig_cc_color_kit(tok):
    # Hand-built from yui540/ChocolateCake (public, MIT, 2018) color-kit
    # components, read as plain text from src/color-*/style.js and
    # index.js: color-catalog, color-loading, color-modal,
    # color-profile, color-people, color-message-form, color-tomodati.
    # The React state machines (modal open/close, message-form send
    # flow, profile panel) are re-implemented in vanilla JS with the
    # author's own timings and colours; the CSS mount sequences are
    # the author's (catalog frame sweep, loading 4x4 pulse, people
    # stagger). Photos are NOT copied: catalog thumb and all avatars
    # are gradient discs/blocks labelled as placeholders. The
    # tomodati accept/decline result lines are a demo addition (the
    # original only styles the buttons); the modal card is shown at
    # 320px instead of the original 500px so it fits the stage.
    # ok.svg / cancel.svg are the author's own tiny vector icons,
    # inlined as SVG (circle outline, X).
    ok_svg = ('<svg viewBox="0 0 21.31 21.31" width="18" height="18" aria-hidden="true">'
              '<g fill="none" stroke="#fff" stroke-width="2"><circle cx="10.65" cy="10.65" r="9.65"/></g></svg>')
    cancel_svg = ('<svg viewBox="0 0 15.07 15.07" width="14" height="14" aria-hidden="true">'
                  '<g fill="none" stroke="#fff" stroke-width="2"><line x1="0.71" y1="0.71" x2="14.36" y2="14.36"/>'
                  '<line x1="14.36" y1="0.71" x2="0.71" y2="14.36"/></g></svg>')
    cells = []

    # --- catalog ---
    cells.append(('Catalog card', 'Jacket mounts itself: gradient, frame lines, thumb, then the title box expands.',
        """<div class="ck-catalog">
  <div class="ck-cat-bg"></div>
  <div class="ck-cat-frame"><i class="t"></i><i class="r"></i><i class="b"></i><i class="l"></i></div>
  <div class="ck-cat-thumb"><span>thumb</span></div>
  <div class="ck-cat-text"><h4>タイトルがど〜ん。</h4><p>2018/12/03</p></div>
</div>"""))

    # --- loading: 4x4 blocks + LOADING letters + frame + result ---
    blocks = "".join(
        f'<i style="--r:{r};--c:{c}"></i>' for r in range(4) for c in range(4))
    letters = "".join(
        f'<span style="animation-delay:{1.5 + i * 0.15:.2f}s">{ch}</span>'
        for i, ch in enumerate("LOADING"))
    cells.append(('Loading', 'Sixteen blocks pulse on a diagonal stagger, LOADING fades in letter by letter, the frame draws, then "complete". Click to replay.',
        f"""<div class="ck-loading ck-replay">
  <div class="ck-load-blocks">{blocks}</div>
  <div class="ck-load-letters">{letters}</div>
  <div class="ck-load-frame"><i class="t"></i><i class="r"></i><i class="b"></i><i class="l"></i></div>
  <div class="ck-load-result">complete</div>
</div>"""))

    # --- modal ---
    cells.append(('Modal', 'OK opens the message (header shrinks, article opens, Cancel hides, OK slides). Cancel closes the card. Buttons: the author\'s own ok/cancel vector icons.',
        f"""<div class="ck-modal" data-state="closed">
  <div class="ck-modal-head"><h4>メッセージが届いています</h4></div>
  <div class="ck-modal-body"><p>こんばんわ</p></div>
  <div class="ck-modal-btns">
    <button class="ck-ok">{ok_svg}<span>OK</span></button>
    <button class="ck-cancel">{cancel_svg}<span>Cancel</span></button>
  </div>
</div>"""))

    # --- message form ---
    cells.append(('Message form', 'Open the form, write, send — the result curtain slides down. やめる goes back.',
        """<div class="ck-form" data-state="open">
  <button class="ck-form-open">気持ちを伝える。</button>
  <div class="ck-form-panel">
    <textarea placeholder="メッセージを書く…"></textarea>
    <div class="ck-form-btns"><button class="ck-form-cancel">やめる</button><button class="ck-form-send">届ける</button></div>
  </div>
  <div class="ck-form-result">あなたの気持ちを伝えました。</div>
</div>"""))

    # --- people ---
    people = [
        ("原作", "staff", "linear-gradient(135deg, #A58EED, #5599ED)"),
        ("原作イラスト", "staff", "linear-gradient(135deg, #0DDBAD, #CDDC39)"),
        ("主人公", "cast", "linear-gradient(135deg, #A58EED, #5599ED)"),
        ("ヒロイン", "cast", "linear-gradient(135deg, #0DDBAD, #CDDC39)"),
    ]
    cards = "".join(
        f'<div class="ck-person" style="animation-delay:{i * 0.2:.1f}s">'
        f'<div class="ck-avatar" style="background:{g}"><span>y</span></div>'
        f'<p class="ck-pjob">{job}</p><p class="ck-pname">yui540</p><p class="ck-ptype">{typ}</p></div>'
        for i, (job, typ, g) in enumerate(people))
    cells.append(('People', 'Four cards mount in stagger — photo avatars are gradient discs with the initial, the photos are not copied.',
        f'<div class="ck-people">{cards}</div>'))

    # --- profile ---
    cells.append(('Profile', 'Click the avatar: four balls fly in from the corners, the name wipes in under #A092E7.',
        """<div class="ck-profile" data-state="closed">
  <button class="ck-profile-avatar"><span>y</span><em>Click!</em></button>
  <div class="ck-profile-panel">
    <i class="ball b1"></i><i class="ball b2"></i><i class="ball b3"></i><i class="ball b4"></i>
    <div class="ck-profile-icon"><span>y</span></div>
    <h4 class="ck-profile-name"><span>yui540</span></h4>
    <p class="ck-profile-desc">JavaScriptとCSSと可愛いのがすこ。<br>1996/11/09 yui540.graphics</p>
    <div class="ck-profile-links"><i></i><i></i><i></i></div>
  </div>
</div>"""))

    # --- tomodati ---
    cells.append(('Friend request', 'Frame lines sweep in over the gradient. いいよ / だめ show a status line (a demo addition — the original only styles the buttons).',
        """<div class="ck-tomodati" data-state="idle">
  <div class="ck-tomo-frame"><i class="t"></i><i class="r"></i><i class="b"></i><i class="l"></i></div>
  <div class="ck-tomo-avatar"><span>y</span></div>
  <p class="ck-tomo-from">yui540さんから</p>
  <p class="ck-tomo-text">友達申請が来ています</p>
  <div class="ck-tomo-btns"><button class="ck-tomo-yes">いいよ</button><button class="ck-tomo-no">だめ</button></div>
  <p class="ck-tomo-status"></p>
</div>"""))

    grid = "".join(
        f'<div class="ck-cell"><div class="ck-cell-title">{t}</div>'
        f'<div class="ck-stage">{inner}</div>'
        f'<p class="ck-cell-note">{n}</p></div>'
        for t, n, inner in cells)
    return _sig_section(
        "a complete colour UI kit, 2018",
        "Seven components from the author's color-kit series, rebuilt with his own colours, timings and state machines. Click the loading card to replay it; the modal, form, profile and friend-request cards are interactive.",
        "<style>\n"
        "  .ck-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; width: 100%; }\n"
        "  .ck-cell { text-align: center; }\n"
        "  .ck-cell-title { font-size: 13px; color: #666; margin-bottom: 8px; }\n"
        "  .ck-cell-note { font-size: 12px; color: #888; margin: 8px 0 0; }\n"
        "  .ck-stage { position: relative; width: 100%; max-width: 340px; aspect-ratio: 1/1; margin: 0 auto; overflow: hidden; border-radius: 12px; background: #fff; border: 1px solid #EDEDE8; display: grid; place-items: center; }\n"
        "  .ck-stage button { cursor: pointer; }\n"
        "  @keyframes ck-scale-in { from { transform: scale(0); } to { transform: scale(1); } }\n"
        "  @keyframes ck-fade-in { from { opacity: 0; } to { opacity: 1; } }\n"
        "  @keyframes ck-wipe { from { transform: scaleX(0); } to { transform: scaleX(1); } }\n"
        "  @keyframes ck-wipe-y { from { transform: scaleY(0); } to { transform: scaleY(1); } }\n"
        "  @keyframes ck-block { 0%, 100% { transform: scale(0.35); opacity: .4; } 50% { transform: scale(1); opacity: 1; } }\n"
        "  @keyframes ck-wave { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.25); opacity: .55; } }\n"
        "  @keyframes ck-flash { 0%, 100% { opacity: .25; } 50% { opacity: 1; } }\n"
        "  @keyframes ck-hue { from { filter: hue-rotate(0deg); } to { filter: hue-rotate(360deg); } }\n"
        "  /* catalog */\n"
        "  .ck-catalog { position: relative; width: 320px; height: 320px; overflow: hidden; }\n"
        "  .ck-cat-bg { position: absolute; inset: 0; background: linear-gradient(135deg, #6F9BD9, #8FF8DF); animation: ck-scale-in .7s cubic-bezier(0.87, 0.05, 0.02, 0.97) .4s both; }\n"
        "  .ck-cat-frame i { position: absolute; background: #fff; z-index: 2; }\n"
        "  .ck-cat-frame .t, .ck-cat-frame .b { left: 0; width: 100%; height: 2px; transform: scaleX(0); animation: ck-wipe .5s ease both; }\n"
        "  .ck-cat-frame .l, .ck-cat-frame .r { top: 0; width: 2px; height: 100%; transform: scaleY(0); animation: ck-wipe-y .5s ease both; }\n"
        "  .ck-cat-frame .t { top: 10px; transform-origin: left; animation-delay: .3s; }\n"
        "  .ck-cat-frame .b { bottom: 10px; transform-origin: right; animation-delay: .5s; }\n"
        "  .ck-cat-frame .l { left: 10px; transform-origin: top; animation-delay: .4s; }\n"
        "  .ck-cat-frame .r { right: 10px; transform-origin: bottom; animation-delay: .6s; }\n"
        "  .ck-cat-thumb { position: absolute; left: 20px; top: 20px; width: 120px; height: 120px; background: linear-gradient(135deg, #E8E0D0, #B9C4CE); display: grid; place-items: center; color: #fff; font-size: 12px; animation: ck-scale-in .6s cubic-bezier(0.87, 0.05, 0.02, 0.97) .8s both; }\n"
        "  .ck-cat-text { position: absolute; left: 0; bottom: 0; width: 0; overflow: hidden; background: #fff; animation: ck-wipe .7s ease 1s both; animation-name: ck-cat-text; }\n"
        "  @keyframes ck-cat-text { from { width: 0; } to { width: 320px; } }\n"
        "  .ck-cat-text h4 { margin: 0; padding: 14px 16px 0; font-size: 20px; background: linear-gradient(90deg, #6F9BD9, #8FF8DF); -webkit-background-clip: text; background-clip: text; color: transparent; white-space: nowrap; }\n"
        "  .ck-cat-text p { margin: 2px 0 14px; padding: 0 16px; font-size: 12px; color: #888; }\n"
        "  /* loading */\n"
        "  .ck-loading { position: relative; width: 320px; height: 320px; cursor: pointer; }\n"
        "  .ck-load-blocks { position: absolute; left: 50%; top: 50%; width: 160px; height: 160px; transform: translate(-50%, -50%); display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }\n"
        "  .ck-load-blocks i { background: #fff; border: 1px solid #E5E5E5; animation: ck-block 1.8s ease-in-out infinite; animation-delay: calc((var(--r) + var(--c)) * 0.12s); }\n"
        "  .ck-load-letters { position: absolute; left: 0; right: 0; bottom: 44px; text-align: center; font-size: 20px; letter-spacing: .35em; color: #333; }\n"
        "  .ck-load-letters span { display: inline-block; opacity: 0; animation: ck-fade-in .4s ease both; }\n"
        "  .ck-load-frame i { position: absolute; background: #333; }\n"
        "  .ck-load-frame .t, .ck-load-frame .b { left: 0; width: 100%; height: 2px; transform: scaleX(0); animation: ck-wipe .5s ease both; }\n"
        "  .ck-load-frame .l, .ck-load-frame .r { top: 0; width: 2px; height: 100%; transform: scaleY(0); animation: ck-wipe-y .5s ease both; }\n"
        "  .ck-load-frame .t { top: 6px; transform-origin: left; animation-delay: 2.6s; }\n"
        "  .ck-load-frame .b { bottom: 6px; transform-origin: right; animation-delay: 2.8s; }\n"
        "  .ck-load-frame .l { left: 6px; transform-origin: top; animation-delay: 2.7s; }\n"
        "  .ck-load-frame .r { right: 6px; transform-origin: bottom; animation-delay: 2.9s; }\n"
        "  .ck-load-result { position: absolute; inset: 0; display: grid; place-items: center; font-size: 24px; font-weight: 700; color: #fff; background: linear-gradient(135deg, #FF66CC, #FFCC73); opacity: 0; animation: ck-fade-in .5s ease 5.7s both, ck-hue 3s linear 6.2s infinite; }\n"
        "  /* modal */\n"
        "  .ck-modal { position: relative; width: 320px; background: #fff; border: 1px solid #E5E5E5; border-radius: 10px; overflow: hidden; transition: opacity .4s ease, transform .4s ease; }\n"
        "  .ck-modal[data-state=\"closing\"] { opacity: 0; transform: translateY(20px); }\n"
        "  .ck-modal-head { height: 200px; display: grid; place-items: center; background: #F9F6F3; transition: height .5s ease; }\n"
        "  .ck-modal-head h4 { margin: 0; font-size: 16px; }\n"
        "  .ck-modal[data-state=\"open\"] .ck-modal-head { height: 70px; }\n"
        "  .ck-modal-body { height: 3px; overflow: hidden; transition: height .5s ease .1s; display: grid; place-items: center; }\n"
        "  .ck-modal-body p { margin: 0; font-size: 15px; }\n"
        "  .ck-modal[data-state=\"open\"] .ck-modal-body { height: 200px; }\n"
        "  .ck-modal-btns { display: flex; justify-content: center; gap: 16px; padding: 16px 0 20px; }\n"
        "  .ck-modal-btns button { display: flex; align-items: center; gap: 6px; border: none; border-radius: 9999px; color: #fff; font-size: 14px; padding: 10px 18px; opacity: 0; animation: ck-fade-in .4s ease both; transition: transform .4s ease, opacity .3s ease; }\n"
        "  .ck-ok { background: #C45C66; animation-delay: 1.2s !important; }\n"
        "  .ck-cancel { background: #00ACA5; animation-delay: 1.3s !important; }\n"
        "  .ck-modal[data-state=\"open\"] .ck-ok { transform: translateX(77.5px); }\n"
        "  .ck-modal[data-state=\"open\"] .ck-cancel { animation: none; opacity: 0; pointer-events: none; }\n"
        "  /* message form */\n"
        "  .ck-form { position: relative; width: 300px; height: 300px; }\n"
        "  .ck-form-open { position: absolute; inset: 0; margin: auto; width: 220px; height: 56px; border: none; border-radius: 9999px; background: #BC678A; color: #fff; font-size: 16px; }\n"
        "  .ck-form[data-state=\"open\"] .ck-form-open { display: block; }\n"
        "  .ck-form[data-state=\"form\"] .ck-form-open, .ck-form[data-state=\"sent\"] .ck-form-open { display: none; }\n"
        "  .ck-form-panel { display: none; flex-direction: column; gap: 12px; padding: 20px; background: #fff; border: 1px solid #E5E5E5; border-radius: 12px; animation: ck-scale-in .4s cubic-bezier(0.87, 0.05, 0.02, 0.97) both; }\n"
        "  .ck-form[data-state=\"form\"] .ck-form-panel { display: flex; }\n"
        "  .ck-form-panel textarea { height: 110px; border: 1px solid #E5E5E5; border-radius: 8px; padding: 10px; font: inherit; font-size: 14px; resize: none; }\n"
        "  .ck-form-btns { display: flex; gap: 10px; justify-content: flex-end; }\n"
        "  .ck-form-btns button { border: none; border-radius: 9999px; padding: 9px 16px; font-size: 14px; color: #fff; }\n"
        "  .ck-form-cancel { background: #999; }\n"
        "  .ck-form-send { background: #BC678A; }\n"
        "  .ck-form-result { display: none; position: absolute; inset: 0; background: #4AA9A4; color: #fff; place-items: center; text-align: center; font-size: 18px; padding: 24px; animation: ck-fade-in .4s ease both; cursor: pointer; }\n"
        "  .ck-form[data-state=\"sent\"] .ck-form-result { display: grid; }\n"
        "  /* people */\n"
        "  .ck-people { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 320px; }\n"
        "  .ck-person { border-radius: 12px; padding: 14px 10px; color: #fff; text-align: center; opacity: 0; animation: ck-fade-in .5s ease both; }\n"
        "  .ck-avatar { width: 56px; height: 56px; margin: 0 auto 8px; border-radius: 50%; display: grid; place-items: center; font-size: 24px; font-weight: 700; color: #fff; }\n"
        "  .ck-pjob, .ck-pname, .ck-ptype { margin: 0; font-size: 12px; }\n"
        "  .ck-pname { font-size: 15px; font-weight: 700; }\n"
        "  /* profile */\n"
        "  .ck-profile { position: relative; width: 320px; height: 320px; display: grid; place-items: center; }\n"
        "  .ck-profile-avatar { position: relative; z-index: 2; width: 96px; height: 96px; border: none; border-radius: 50%; background: linear-gradient(135deg, #A092E7, #BD6AD4); color: #fff; font-size: 36px; font-weight: 700; animation: ck-wave 2s ease-in-out infinite; }\n"
        "  .ck-profile-avatar em { position: absolute; left: 0; right: 0; top: 104px; font-style: normal; font-size: 13px; color: #BD6AD4; animation: ck-flash 1.2s ease-in-out infinite; }\n"
        "  .ck-profile-panel { position: absolute; inset: 20px; background: #fff; border: 1px solid #E5E5E5; border-radius: 14px; display: none; flex-direction: column; align-items: center; justify-content: center; gap: 8px; overflow: hidden; }\n"
        "  .ck-profile[data-state=\"open\"] .ck-profile-panel { display: flex; }\n"
        "  .ck-profile-panel .ball { position: absolute; width: 14px; height: 14px; border-radius: 50%; background: #A092E7; animation: ck-scale-in .4s cubic-bezier(0.87, 0.05, 0.02, 0.97) both; }\n"
        "  .ck-profile-panel .b1 { left: 12px; top: 12px; animation-delay: .1s; }\n"
        "  .ck-profile-panel .b2 { right: 12px; top: 12px; animation-delay: .2s; background: #BD6AD4; }\n"
        "  .ck-profile-panel .b3 { left: 12px; bottom: 12px; animation-delay: .3s; background: #BD6AD4; }\n"
        "  .ck-profile-panel .b4 { right: 12px; bottom: 12px; animation-delay: .4s; }\n"
        "  .ck-profile-icon { width: 56px; height: 56px; border-radius: 50%; background: linear-gradient(135deg, #A092E7, #BD6AD4); color: #fff; display: grid; place-items: center; font-size: 24px; font-weight: 700; animation: ck-scale-in .4s cubic-bezier(0.87, 0.05, 0.02, 0.97) .2s both; }\n"
        "  .ck-profile-name { margin: 0; font-size: 18px; position: relative; overflow: hidden; }\n"
        "  .ck-profile-name span { position: relative; z-index: 1; }\n"
        "  .ck-profile-name::before { content: \"\"; position: absolute; inset: 0; background: #A092E7; transform-origin: left; animation: ck-wipe .5s ease .5s both; }\n"
        "  .ck-profile-desc { margin: 0; font-size: 12px; color: #666; text-align: center; line-height: 1.6; }\n"
        "  .ck-profile-links { display: flex; gap: 8px; }\n"
        "  .ck-profile-links i { width: 12px; height: 12px; border-radius: 50%; background: #BD6AD4; }\n"
        "  /* tomodati */\n"
        "  .ck-tomodati { position: relative; width: 320px; height: 320px; background: linear-gradient(135deg, #6699DE, #66FFDE); color: #fff; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; overflow: hidden; }\n"
        "  .ck-tomo-frame i { position: absolute; background: #fff; z-index: 2; }\n"
        "  .ck-tomo-frame .t, .ck-tomo-frame .b { left: 0; width: 100%; height: 2px; transform: scaleX(0); animation: ck-wipe .5s ease both; }\n"
        "  .ck-tomo-frame .l, .ck-tomo-frame .r { top: 0; width: 2px; height: 100%; transform: scaleY(0); animation: ck-wipe-y .5s ease both; }\n"
        "  .ck-tomo-frame .t { top: 10px; transform-origin: left; animation-delay: .3s; }\n"
        "  .ck-tomo-frame .b { bottom: 10px; transform-origin: right; animation-delay: .5s; }\n"
        "  .ck-tomo-frame .l { left: 10px; transform-origin: top; animation-delay: .4s; }\n"
        "  .ck-tomo-frame .r { right: 10px; transform-origin: bottom; animation-delay: .6s; }\n"
        "  .ck-tomo-avatar { width: 72px; height: 72px; border-radius: 50%; background: linear-gradient(135deg, #A58EED, #5599ED); display: grid; place-items: center; font-size: 30px; font-weight: 700; }\n"
        "  .ck-tomo-from, .ck-tomo-text { margin: 0; font-size: 14px; }\n"
        "  .ck-tomo-text { font-size: 16px; font-weight: 700; }\n"
        "  .ck-tomo-btns { display: flex; gap: 12px; margin-top: 10px; }\n"
        "  .ck-tomo-btns button { border: none; border-radius: 9999px; padding: 10px 22px; font-size: 14px; color: #fff; position: relative; overflow: hidden; transition: transform .2s ease; }\n"
        "  .ck-tomo-btns button:hover { transform: translateY(-2px); }\n"
        "  .ck-tomo-yes { background: #00ACA5; }\n"
        "  .ck-tomo-no { background: #E48089; }\n"
        "  .ck-tomo-status { margin: 4px 0 0; font-size: 13px; min-height: 1.4em; }\n"
        "</style>\n"
        '<div class="ck-grid">' + grid + "</div>\n"
        """<script>
(function () {
  function replay(stage) {
    stage.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); a.play(); });
  }
  document.querySelectorAll('.ck-replay').forEach(function (stage) {
    stage.addEventListener('click', function () { replay(stage); });
  });
  document.querySelectorAll('.ck-modal').forEach(function (card) {
    var ok = card.querySelector('.ck-ok'), cancel = card.querySelector('.ck-cancel');
    ok.addEventListener('click', function () { card.setAttribute('data-state', 'open'); });
    cancel.addEventListener('click', function () {
      card.setAttribute('data-state', 'closing');
      setTimeout(function () { card.setAttribute('data-state', 'closed'); }, 500);
    });
  });
  document.querySelectorAll('.ck-form').forEach(function (form) {
    form.querySelector('.ck-form-open').addEventListener('click', function () { form.setAttribute('data-state', 'form'); });
    form.querySelector('.ck-form-cancel').addEventListener('click', function () { form.setAttribute('data-state', 'open'); });
    form.querySelector('.ck-form-send').addEventListener('click', function () { form.setAttribute('data-state', 'sent'); });
    form.querySelector('.ck-form-result').addEventListener('click', function () { form.setAttribute('data-state', 'open'); });
  });
  document.querySelectorAll('.ck-profile').forEach(function (prof) {
    prof.querySelector('.ck-profile-avatar').addEventListener('click', function () {
      prof.setAttribute('data-state', prof.getAttribute('data-state') === 'open' ? 'closed' : 'open');
    });
  });
  document.querySelectorAll('.ck-tomodati').forEach(function (card) {
    var status = card.querySelector('.ck-tomo-status');
    card.querySelector('.ck-tomo-yes').addEventListener('click', function () { status.textContent = 'ともだちになりました'; });
    card.querySelector('.ck-tomo-no').addEventListener('click', function () { status.textContent = 'また今度ね'; });
  });
})();
</script>
""",
        tok,
    )

SIGNATURES = {
    "sakuga-set": _sig_sakuga,
    "yu1dot-like-button": _sig_like_button,
    "yu1dot-character-animations": _sig_character_animations,
    "yu1dot-expressive-ui": _sig_expressive_ui,
    "yu1dot-net-day-night": _sig_day_night,
    "twoclipping-ui-morph": _sig_twoclipping_ui_morph,
    "chocolatecake-color-kit": _sig_cc_color_kit,
}
