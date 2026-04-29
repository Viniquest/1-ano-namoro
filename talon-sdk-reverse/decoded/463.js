var _0x212b0f = require("./181.js");
module.exports = function (_0x51938f) {
  this.getQLo = function () {
    return _0x51938f & 15;
  };
  this.getQHi = function () {
    return (_0x51938f & 240) >> 4;
  };
  this.calculateDifference = function (_0x16d6a2) {
    var _0x461812 = 0;
    var _0x78e883 = _0x212b0f(this.getQLo(), _0x16d6a2.getQLo(), 16);
    _0x461812 += _0x78e883 <= 1 ? _0x78e883 : (_0x78e883 - 1) * 12;
    var _0x2c8ef6 = _0x212b0f(this.getQHi(), _0x16d6a2.getQHi(), 16);
    return _0x461812 + (_0x2c8ef6 <= 1 ? _0x2c8ef6 : (_0x2c8ef6 - 1) * 12);
  };
  this.getValue = function () {
    return _0x51938f;
  };
};