var _0x25eeec = require("./138.js");
var _0x48be69 = require("./577.js");
var _0x1b795d = require("./186.js");
var _0x2d4e6c = require("./659.js");
var _0x193d5a = require("./463.js");
module.exports = function () {
  return {
    withChecksum: function (_0x3844b8) {
      this.checksum = new _0x48be69(_0x3844b8);
      return this;
    },
    withLength: function (_0x71dc54) {
      this.lValue = new _0x2d4e6c(function (_0x16c63b) {
        if (_0x16c63b <= 656) {
          return Math.floor(Math.log(_0x16c63b) / 0.4054651) % 256;
        } else if (_0x16c63b <= 3199) {
          return Math.floor(Math.log(_0x16c63b) / 0.26236426 - 8.72777) % 256;
        } else {
          return Math.floor(Math.log(_0x16c63b) / 0.09531018 - 62.5472) % 256;
        }
      }(_0x71dc54));
      return this;
    },
    withQuartiles: function (_0x5b1c41) {
      this.q = new function (_0x3b1f66, _0x1fc108) {
        return new _0x193d5a(function (_0x1ad55c, _0x123985) {
          return _0x1ad55c & 15 | (_0x123985 & 15) << 4;
        }(_0x3b1f66, _0x1fc108));
      }(_0x5b1c41.getQ1Ratio(), _0x5b1c41.getQ2Ratio());
      return this;
    },
    withBody: function (_0x6862e6) {
      this.body = new _0x25eeec(_0x6862e6);
      return this;
    },
    build: function () {
      return new _0x1b795d(this.checksum, this.lValue, this.q, this.body);
    }
  };
};