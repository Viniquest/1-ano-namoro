var _0x1882fd = require("./181.js");
module.exports = function (_0x3ef807) {
  this.calculateDifference = function (_0x14af46) {
    var _0x309ad2 = _0x1882fd(_0x3ef807, _0x14af46.getValue(), 256);
    if (_0x309ad2 === 0) {
      return 0;
    } else if (_0x309ad2 === 1) {
      return 1;
    } else {
      return _0x309ad2 * 12;
    }
  };
  this.getValue = function () {
    return _0x3ef807;
  };
};