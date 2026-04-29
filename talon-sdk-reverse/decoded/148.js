var _0x5941fd = require("./42.js");
module.exports = function (_0xd2fc2, _0x18a1cb, _0x3ac84f, _0x1f8e4c) {
  this.isProcessedDataTooSimple = function () {
    return !(_0x3ac84f >= 512) || !function () {
      var _0x5db3e0 = 0;
      for (var _0x4c50cd = 0; _0x4c50cd < 128; _0x4c50cd++) {
        if (_0x18a1cb[_0x4c50cd] > 0) {
          _0x5db3e0++;
        }
      }
      return _0x5db3e0 > 64;
    }();
  };
  this.buildDigest = function () {
    return new _0x5941fd().withChecksum(_0xd2fc2).withLength(_0x3ac84f).withQuartiles(_0x1f8e4c).withBody(function () {
      var _0x20e9a2 = new Array(32);
      for (var _0x589726 = 0; _0x589726 < 32; _0x589726++) {
        var _0x3cd072 = 0;
        for (var _0x543929 = 0; _0x543929 < 4; _0x543929++) {
          var _0x4ef0ab = _0x18a1cb[_0x589726 * 4 + _0x543929];
          if (_0x1f8e4c.getThird() < _0x4ef0ab) {
            _0x3cd072 += 3 << _0x543929 * 2;
          } else if (_0x1f8e4c.getSecond() < _0x4ef0ab) {
            _0x3cd072 += 2 << _0x543929 * 2;
          } else if (_0x1f8e4c.getFirst() < _0x4ef0ab) {
            _0x3cd072 += 1 << _0x543929 * 2;
          }
        }
        _0x20e9a2[_0x589726] = _0x3cd072;
      }
      return _0x20e9a2;
    }()).build();
  };
};