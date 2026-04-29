module.exports = function (_0x13d24f) {
  if (_0x13d24f.length < _0x3fb586) {
    throw new Error();
  }
  var _0x3fb586 = 128;
  var _0x88e5d3 = _0x13d24f.slice(0, _0x3fb586).sort(function (_0x759efe, _0x57fdbe) {
    return _0x759efe - _0x57fdbe;
  });
  this.getQ1Ratio = function () {
    return Math.floor(this.getFirst() * 100 / this.getThird()) % 16;
  };
  this.getQ2Ratio = function () {
    return Math.floor(this.getSecond() * 100 / this.getThird()) % 16;
  };
  this.getFirst = function () {
    return _0x88e5d3[_0x3fb586 / 4 - 1];
  };
  this.getSecond = function () {
    return _0x88e5d3[_0x3fb586 / 2 - 1];
  };
  this.getThird = function () {
    return _0x88e5d3[_0x3fb586 - _0x3fb586 / 4 - 1];
  };
};