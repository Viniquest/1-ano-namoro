module.exports = function (_0x1fbbef) {
  var _0x5dcb05 = [];
  _0x5dcb05.toString = function () {
    return this.map(function (_0x28f98f) {
      var _0x4ceaf0 = "";
      var _0x1e1dc6 = _0x28f98f[5] !== undefined;
      if (_0x28f98f[4]) {
        _0x4ceaf0 += `@supports (${_0x28f98f[4]}) {`;
      }
      if (_0x28f98f[2]) {
        _0x4ceaf0 += `@media ${_0x28f98f[2]} {`;
      }
      if (_0x1e1dc6) {
        _0x4ceaf0 += `@layer${_0x28f98f[5].length > 0 ? ` ${_0x28f98f[5]}` : ""} {`;
      }
      _0x4ceaf0 += _0x1fbbef(_0x28f98f);
      if (_0x1e1dc6) {
        _0x4ceaf0 += "}";
      }
      if (_0x28f98f[2]) {
        _0x4ceaf0 += "}";
      }
      if (_0x28f98f[4]) {
        _0x4ceaf0 += "}";
      }
      return _0x4ceaf0;
    }).join("");
  };
  _0x5dcb05.i = function (_0x2ff235, _0x5821d3, _0x1fd13d, _0x1b3ea5, _0x3f535e) {
    if (typeof _0x2ff235 == "string") {
      _0x2ff235 = [[null, _0x2ff235, undefined]];
    }
    var _0x5b6598 = {};
    if (_0x1fd13d) {
      for (var _0x4ac9d3 = 0; _0x4ac9d3 < this.length; _0x4ac9d3++) {
        var _0x209669 = this[_0x4ac9d3][0];
        if (_0x209669 != null) {
          _0x5b6598[_0x209669] = true;
        }
      }
    }
    for (var _0x10699d = 0; _0x10699d < _0x2ff235.length; _0x10699d++) {
      var _0x3b0366 = [].concat(_0x2ff235[_0x10699d]);
      if (!_0x1fd13d || !_0x5b6598[_0x3b0366[0]]) {
        if (_0x3f535e !== undefined) {
          if (_0x3b0366[5] !== undefined) {
            _0x3b0366[1] = `@layer${_0x3b0366[5].length > 0 ? ` ${_0x3b0366[5]}` : ""} {${_0x3b0366[1]}}`;
          }
          _0x3b0366[5] = _0x3f535e;
        }
        if (_0x5821d3) {
          if (_0x3b0366[2]) {
            _0x3b0366[1] = `@media ${_0x3b0366[2]} {${_0x3b0366[1]}}`;
            _0x3b0366[2] = _0x5821d3;
          } else {
            _0x3b0366[2] = _0x5821d3;
          }
        }
        if (_0x1b3ea5) {
          if (_0x3b0366[4]) {
            _0x3b0366[1] = `@supports (${_0x3b0366[4]}) {${_0x3b0366[1]}}`;
            _0x3b0366[4] = _0x1b3ea5;
          } else {
            _0x3b0366[4] = `${_0x1b3ea5}`;
          }
        }
        _0x5dcb05.push(_0x3b0366);
      }
    }
  };
  return _0x5dcb05;
};