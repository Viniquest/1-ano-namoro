function _0x238846(_0x3a12a4) {
  return !!_0x3a12a4.constructor && typeof _0x3a12a4.constructor.isBuffer == "function" && _0x3a12a4.constructor.isBuffer(_0x3a12a4);
}
module.exports = function (_0x2a616c) {
  return _0x2a616c != null && (_0x238846(_0x2a616c) || function (_0x518172) {
    return typeof _0x518172.readFloatLE == "function" && typeof _0x518172.slice == "function" && _0x238846(_0x518172.slice(0, 0));
  }(_0x2a616c) || !!_0x2a616c._isBuffer);
};