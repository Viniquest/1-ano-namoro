var _0x4fa558 = require("./115.js");
function _0x2dd1a9(_0x3f33a6, _0x5a6cb4, _0x18c78c, _0x4768c0) {
  this.c1 = _0x3f33a6;
  this.c2 = _0x5a6cb4;
  this.c3 = _0x18c78c;
  this.salt = _0x4768c0;
}
_0x2dd1a9.prototype.getHash = function () {
  return _0x4fa558([this.salt, this.c1, this.c2, this.c3]);
};
module.exports = _0x2dd1a9;