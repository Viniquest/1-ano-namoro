var _0x55432a = require("./466.js");
module.exports = function (_0x40a419) {
  this.calculateDifference = function (_0x559a4f) {
    return function (_0x24d501) {
      var _0x2cc9f7 = 0;
      for (var _0x3961cb = 0; _0x3961cb < _0x40a419.length; _0x3961cb++) {
        _0x2cc9f7 += _0x55432a(_0x40a419[_0x3961cb], _0x24d501.getValue(_0x3961cb));
      }
      return _0x2cc9f7;
    }(_0x559a4f);
  };
  this.getValue = function (_0x5d773d) {
    return _0x40a419[_0x5d773d];
  };
};