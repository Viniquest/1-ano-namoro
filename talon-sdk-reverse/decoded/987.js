var _0x20efaf = require("./651.js");
var _0x852f87 = require("./569.js");
module.exports = function (_0xa8371f) {
  var _0x20884d = _0x20efaf(_0xa8371f);
  if (_0x20884d.isProcessedDataTooSimple()) {
    throw new _0x852f87("Input data hasn't enough complexity");
  }
  return _0x20884d.buildDigest().toString();
};