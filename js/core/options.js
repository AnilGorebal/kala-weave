/* Radio tiles for fabric, condition and size, shared by the sell form and the estimate page. */
window.KW = window.KW || {};

KW.options = {
  fabric: function (box, name, chosen) {
    box.innerHTML = Object.keys(KW.fabrics).map(function (k) {
      var f = KW.fabrics[k];
      return '<label class="opt"><input type="radio" name="' + name + '" value="' + k + '"' + (k === chosen ? " checked" : "") + '><span><em style="background-image:' + KW.fabric.css(f.pattern, f.colour, f.accent).replace(/"/g, "") + '"></em><b>' + f.name + "</b></span></label>";
    }).join("");
  },
  plain: function (box, name, set, chosen) {
    box.innerHTML = Object.keys(set).map(function (k) {
      return '<label class="opt"><input type="radio" name="' + name + '" value="' + k + '"' + (k === chosen ? " checked" : "") + "><span><b>" + set[k].name + "</b><small>" + set[k].note + "</small></span></label>";
    }).join("");
  },
  value: function (name) { var i = document.querySelector('input[name="' + name + '"]:checked'); return i && i.value; }
};

/* Two-way switch. onChange gets 0 or 1. Works with arrow keys. */
KW.tabs = function (root, onChange) {
  var btns = KW.$$('[role="tab"]', root);
  function set(i, focus) {
    btns.forEach(function (b, n) { b.setAttribute("aria-selected", String(n === i)); b.tabIndex = n === i ? 0 : -1; });
    root.classList.toggle("is-second", i === 1);
    if (focus) btns[i].focus();
    onChange(i);
  }
  btns.forEach(function (b, i) { b.addEventListener("click", function () { set(i); }); });
  root.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); set(btns[0].tabIndex === 0 ? 1 : 0, true); }
  });
  return set;
};
