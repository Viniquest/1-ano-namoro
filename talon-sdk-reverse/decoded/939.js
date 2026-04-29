var _0x938512;
var _0x2c6a41;
_0x938512 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
_0x2c6a41 = {
  rotl: function (_0x10058b, _0x10de86) {
    return _0x10058b << _0x10de86 | _0x10058b >>> 32 - _0x10de86;
  },
  rotr: function (_0x15efa6, _0x4ba789) {
    return _0x15efa6 << 32 - _0x4ba789 | _0x15efa6 >>> _0x4ba789;
  },
  endian: function (_0x57d6f2) {
    if (_0x57d6f2.constructor == Number) {
      return _0x2c6a41.rotl(_0x57d6f2, 8) & 16711935 | _0x2c6a41.rotl(_0x57d6f2, 24) & -16711936;
    }
    for (var _0x50a1c9 = 0; _0x50a1c9 < _0x57d6f2.length; _0x50a1c9++) {
      _0x57d6f2[_0x50a1c9] = _0x2c6a41.endian(_0x57d6f2[_0x50a1c9]);
    }
    return _0x57d6f2;
  },
  randomBytes: function (_0x41d16f) {
    var _0x2ef72f = [];
    for (; _0x41d16f > 0; _0x41d16f--) {
      _0x2ef72f.push(Math.floor(Math.random() * 256));
    }
    return _0x2ef72f;
  },
  bytesToWords: function (_0x8af9de) {
    var _0x168734 = [];
    for (var _0x153fb7 = 0, _0x1ad0d6 = 0; _0x153fb7 < _0x8af9de.length; _0x153fb7++, _0x1ad0d6 += 8) {
      _0x168734[_0x1ad0d6 >>> 5] |= _0x8af9de[_0x153fb7] << 24 - _0x1ad0d6 % 32;
    }
    return _0x168734;
  },
  wordsToBytes: function (_0x3d13be) {
    var _0x1a9005 = [];
    for (var _0x59c88b = 0; _0x59c88b < _0x3d13be.length * 32; _0x59c88b += 8) {
      _0x1a9005.push(_0x3d13be[_0x59c88b >>> 5] >>> 24 - _0x59c88b % 32 & 255);
    }
    return _0x1a9005;
  },
  bytesToHex: function (_0x1fbbfb) {
    var _0x5e979f = [];
    for (var _0x3a7179 = 0; _0x3a7179 < _0x1fbbfb.length; _0x3a7179++) {
      _0x5e979f.push((_0x1fbbfb[_0x3a7179] >>> 4).toString(16));
      _0x5e979f.push((_0x1fbbfb[_0x3a7179] & 15).toString(16));
    }
    return _0x5e979f.join("");
  },
  hexToBytes: function (_0x1f588d) {
    var _0x3fa2a3 = [];
    for (var _0x116e7d = 0; _0x116e7d < _0x1f588d.length; _0x116e7d += 2) {
      _0x3fa2a3.push(parseInt(_0x1f588d.substr(_0x116e7d, 2), 16));
    }
    return _0x3fa2a3;
  },
  bytesToBase64: function (_0xb405bd) {
    var _0x490e82 = [];
    for (var _0x5c3f70 = 0; _0x5c3f70 < _0xb405bd.length; _0x5c3f70 += 3) {
      var _0x21e9f4 = _0xb405bd[_0x5c3f70] << 16 | _0xb405bd[_0x5c3f70 + 1] << 8 | _0xb405bd[_0x5c3f70 + 2];
      for (var _0x49d2d7 = 0; _0x49d2d7 < 4; _0x49d2d7++) {
        if (_0x5c3f70 * 8 + _0x49d2d7 * 6 <= _0xb405bd.length * 8) {
          _0x490e82.push(_0x938512.charAt(_0x21e9f4 >>> (3 - _0x49d2d7) * 6 & 63));
        } else {
          _0x490e82.push("=");
        }
      }
    }
    return _0x490e82.join("");
  },
  base64ToBytes: function (_0x3b61df) {
    _0x3b61df = _0x3b61df.replace(/[^A-Z0-9+\/]/gi, "");
    var _0x2810ab = [];
    for (var _0x3207a3 = 0, _0x12b97c = 0; _0x3207a3 < _0x3b61df.length; _0x12b97c = ++_0x3207a3 % 4) {
      if (_0x12b97c != 0) {
        _0x2810ab.push((_0x938512.indexOf(_0x3b61df.charAt(_0x3207a3 - 1)) & Math.pow(2, _0x12b97c * -2 + 8) - 1) << _0x12b97c * 2 | _0x938512.indexOf(_0x3b61df.charAt(_0x3207a3)) >>> 6 - _0x12b97c * 2);
      }
    }
    return _0x2810ab;
  }
};
module.exports = _0x2c6a41;