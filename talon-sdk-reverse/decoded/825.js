module.exports = function (_0x34dfa1) {
  var _0x410f77 = _0x34dfa1.insertStyleElement(_0x34dfa1);
  return {
    update: function (_0x39404a) {
      (function (_0x190435, _0x5d37e2, _0x38296d) {
        var _0x3e928b = "";
        if (_0x38296d.supports) {
          _0x3e928b += `@supports (${_0x38296d.supports}) {`;
        }
        if (_0x38296d.media) {
          _0x3e928b += `@media ${_0x38296d.media} {`;
        }
        var _0xbef3a5 = _0x38296d.layer !== undefined;
        if (_0xbef3a5) {
          _0x3e928b += `@layer${_0x38296d.layer.length > 0 ? ` ${_0x38296d.layer}` : ""} {`;
        }
        _0x3e928b += _0x38296d.css;
        if (_0xbef3a5) {
          _0x3e928b += "}";
        }
        if (_0x38296d.media) {
          _0x3e928b += "}";
        }
        if (_0x38296d.supports) {
          _0x3e928b += "}";
        }
        var _0x4cb23e = _0x38296d.sourceMap;
        if (_0x4cb23e && typeof btoa != "undefined") {
          _0x3e928b += `
/*# sourceMappingURL=data:application/json;base64,${btoa(unescape(encodeURIComponent(JSON.stringify(_0x4cb23e))))} */`;
        }
        _0x5d37e2.styleTagTransform(_0x3e928b, _0x190435, _0x5d37e2.options);
      })(_0x410f77, _0x34dfa1, _0x39404a);
    },
    remove: function () {
      (function (_0x20b6a0) {
        if (_0x20b6a0.parentNode === null) {
          return false;
        }
        _0x20b6a0.parentNode.removeChild(_0x20b6a0);
      })(_0x410f77);
    }
  };
};