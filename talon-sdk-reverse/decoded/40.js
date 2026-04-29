var _0x424799 = {};
module.exports = function (_0x45d12c, _0x11d359) {
  var _0x302309 = function (_0x2aae76) {
    if (_0x424799[_0x2aae76] === undefined) {
      var _0x455c6f = document.querySelector(_0x2aae76);
      if (window.HTMLIFrameElement && _0x455c6f instanceof window.HTMLIFrameElement) {
        try {
          _0x455c6f = _0x455c6f.contentDocument.head;
        } catch (_0x4a2887) {
          _0x455c6f = null;
        }
      }
      _0x424799[_0x2aae76] = _0x455c6f;
    }
    return _0x424799[_0x2aae76];
  }(_0x45d12c);
  if (!_0x302309) {
    throw new Error("Couldn't find a style target. This probably means that the value for the 'insert' parameter is invalid.");
  }
  _0x302309.appendChild(_0x11d359);
};