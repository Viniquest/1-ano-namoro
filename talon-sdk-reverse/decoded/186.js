var _0x1e5ac3 = require("./949.js");
module.exports = function (_0x5a9f45, _0x92e938, _0x5d5a80, _0x1e27e4) {
  this.getLValue = function () {
    return _0x92e938;
  };
  this.getQ = function () {
    return _0x5d5a80;
  };
  this.getChecksum = function () {
    return _0x5a9f45;
  };
  this.getBody = function () {
    return _0x1e27e4;
  };
  this.calculateDifference = function (_0xc8e2ad, _0x449ac7) {
    var _0x13ea14 = 0;
    if (_0x449ac7) {
      _0x13ea14 += _0x92e938.calculateDifference(_0xc8e2ad.getLValue());
    }
    _0x13ea14 += _0x5d5a80.calculateDifference(_0xc8e2ad.getQ());
    return (_0x13ea14 += _0x5a9f45.calculateDifference(_0xc8e2ad.getChecksum())) + _0x1e27e4.calculateDifference(_0xc8e2ad.getBody());
  };
  this.toString = function () {
    return _0x1e5ac3(this);
  };
};