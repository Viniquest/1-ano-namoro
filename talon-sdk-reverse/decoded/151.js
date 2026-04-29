var _0x204a5c = {
  utf8: {
    stringToBytes: function (_0x151356) {
      return _0x204a5c.bin.stringToBytes(unescape(encodeURIComponent(_0x151356)));
    },
    bytesToString: function (_0x1a3548) {
      return decodeURIComponent(escape(_0x204a5c.bin.bytesToString(_0x1a3548)));
    }
  },
  bin: {
    stringToBytes: function (_0x90645b) {
      var _0x322d6a = [];
      for (var _0x286d75 = 0; _0x286d75 < _0x90645b.length; _0x286d75++) {
        _0x322d6a.push(_0x90645b.charCodeAt(_0x286d75) & 255);
      }
      return _0x322d6a;
    },
    bytesToString: function (_0xe7505b) {
      var _0x482f36 = [];
      for (var _0x5926af = 0; _0x5926af < _0xe7505b.length; _0x5926af++) {
        _0x482f36.push(String.fromCharCode(_0xe7505b[_0x5926af]));
      }
      return _0x482f36.join("");
    }
  }
};
module.exports = _0x204a5c;