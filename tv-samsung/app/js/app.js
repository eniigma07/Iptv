"use strict";
function _createForOfIteratorHelper(r, e) { var t = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (!t) { if (Array.isArray(r) || (t = _unsupportedIterableToArray(r)) || e && r && "number" == typeof r.length) { t && (r = t); var _n = 0, F = function F() {}; return { s: F, n: function n() { return _n >= r.length ? { done: !0 } : { done: !1, value: r[_n++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var o, a = !0, u = !1; return { s: function s() { t = t.call(r); }, n: function n() { var r = t.next(); return a = r.done, r; }, e: function e(r) { u = !0, o = r; }, f: function f() { try { a || null == t.return || t.return(); } finally { if (u) throw o; } } }; }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = {
      exports: {}
    }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && _typeof(from) === "object" || typeof from === "function") {
      var _iterator = _createForOfIteratorHelper(__getOwnPropNames(from)),
        _step;
      try {
        var _loop = function _loop() {
          var key2 = _step.value;
          if (!__hasOwnProp.call(to, key2) && key2 !== except) __defProp(to, key2, {
            get: () => from[key2],
            enumerable: !(desc = __getOwnPropDesc(from, key2)) || desc.enumerable
          });
        };
        for (_iterator.s(); !(_step = _iterator.n()).done;) {
          _loop();
        }
      } catch (err) {
        _iterator.e(err);
      } finally {
        _iterator.f();
      }
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", {
    value: mod,
    enumerable: true
  }) : target, mod));

  // node_modules/qrcode-generator/qrcode.js
  var require_qrcode = __commonJS({
    "node_modules/qrcode-generator/qrcode.js"(exports, module) {
      var qrcode2 = function () {
        var qrcode3 = function qrcode3(typeNumber2, errorCorrectionLevel) {
          var PAD0 = 236;
          var PAD1 = 17;
          var _typeNumber = typeNumber2;
          var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
          var _modules = null;
          var _moduleCount = 0;
          var _dataCache = null;
          var _dataList = [];
          var _this = {};
          var makeImpl = function makeImpl(test, maskPattern) {
            _moduleCount = _typeNumber * 4 + 17;
            _modules = function (moduleCount) {
              var modules = new Array(moduleCount);
              for (var row = 0; row < moduleCount; row += 1) {
                modules[row] = new Array(moduleCount);
                for (var col = 0; col < moduleCount; col += 1) {
                  modules[row][col] = null;
                }
              }
              return modules;
            }(_moduleCount);
            setupPositionProbePattern(0, 0);
            setupPositionProbePattern(_moduleCount - 7, 0);
            setupPositionProbePattern(0, _moduleCount - 7);
            setupPositionAdjustPattern();
            setupTimingPattern();
            setupTypeInfo(test, maskPattern);
            if (_typeNumber >= 7) {
              setupTypeNumber(test);
            }
            if (_dataCache == null) {
              _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
            }
            mapData(_dataCache, maskPattern);
          };
          var setupPositionProbePattern = function setupPositionProbePattern(row, col) {
            for (var r = -1; r <= 7; r += 1) {
              if (row + r <= -1 || _moduleCount <= row + r) continue;
              for (var c = -1; c <= 7; c += 1) {
                if (col + c <= -1 || _moduleCount <= col + c) continue;
                if (0 <= r && r <= 6 && (c == 0 || c == 6) || 0 <= c && c <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
                  _modules[row + r][col + c] = true;
                } else {
                  _modules[row + r][col + c] = false;
                }
              }
            }
          };
          var getBestMaskPattern = function getBestMaskPattern() {
            var minLostPoint = 0;
            var pattern = 0;
            for (var i = 0; i < 8; i += 1) {
              makeImpl(true, i);
              var lostPoint = QRUtil.getLostPoint(_this);
              if (i == 0 || minLostPoint > lostPoint) {
                minLostPoint = lostPoint;
                pattern = i;
              }
            }
            return pattern;
          };
          var setupTimingPattern = function setupTimingPattern() {
            for (var r = 8; r < _moduleCount - 8; r += 1) {
              if (_modules[r][6] != null) {
                continue;
              }
              _modules[r][6] = r % 2 == 0;
            }
            for (var c = 8; c < _moduleCount - 8; c += 1) {
              if (_modules[6][c] != null) {
                continue;
              }
              _modules[6][c] = c % 2 == 0;
            }
          };
          var setupPositionAdjustPattern = function setupPositionAdjustPattern() {
            var pos = QRUtil.getPatternPosition(_typeNumber);
            for (var i = 0; i < pos.length; i += 1) {
              for (var j = 0; j < pos.length; j += 1) {
                var row = pos[i];
                var col = pos[j];
                if (_modules[row][col] != null) {
                  continue;
                }
                for (var r = -2; r <= 2; r += 1) {
                  for (var c = -2; c <= 2; c += 1) {
                    if (r == -2 || r == 2 || c == -2 || c == 2 || r == 0 && c == 0) {
                      _modules[row + r][col + c] = true;
                    } else {
                      _modules[row + r][col + c] = false;
                    }
                  }
                }
              }
            }
          };
          var setupTypeNumber = function setupTypeNumber(test) {
            var bits = QRUtil.getBCHTypeNumber(_typeNumber);
            for (var i = 0; i < 18; i += 1) {
              var mod = !test && (bits >> i & 1) == 1;
              _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
            }
            for (var i = 0; i < 18; i += 1) {
              var mod = !test && (bits >> i & 1) == 1;
              _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
            }
          };
          var setupTypeInfo = function setupTypeInfo(test, maskPattern) {
            var data = _errorCorrectionLevel << 3 | maskPattern;
            var bits = QRUtil.getBCHTypeInfo(data);
            for (var i = 0; i < 15; i += 1) {
              var mod = !test && (bits >> i & 1) == 1;
              if (i < 6) {
                _modules[i][8] = mod;
              } else if (i < 8) {
                _modules[i + 1][8] = mod;
              } else {
                _modules[_moduleCount - 15 + i][8] = mod;
              }
            }
            for (var i = 0; i < 15; i += 1) {
              var mod = !test && (bits >> i & 1) == 1;
              if (i < 8) {
                _modules[8][_moduleCount - i - 1] = mod;
              } else if (i < 9) {
                _modules[8][15 - i - 1 + 1] = mod;
              } else {
                _modules[8][15 - i - 1] = mod;
              }
            }
            _modules[_moduleCount - 8][8] = !test;
          };
          var mapData = function mapData(data, maskPattern) {
            var inc = -1;
            var row = _moduleCount - 1;
            var bitIndex = 7;
            var byteIndex = 0;
            var maskFunc = QRUtil.getMaskFunction(maskPattern);
            for (var col = _moduleCount - 1; col > 0; col -= 2) {
              if (col == 6) col -= 1;
              while (true) {
                for (var c = 0; c < 2; c += 1) {
                  if (_modules[row][col - c] == null) {
                    var dark = false;
                    if (byteIndex < data.length) {
                      dark = (data[byteIndex] >>> bitIndex & 1) == 1;
                    }
                    var mask = maskFunc(row, col - c);
                    if (mask) {
                      dark = !dark;
                    }
                    _modules[row][col - c] = dark;
                    bitIndex -= 1;
                    if (bitIndex == -1) {
                      byteIndex += 1;
                      bitIndex = 7;
                    }
                  }
                }
                row += inc;
                if (row < 0 || _moduleCount <= row) {
                  row -= inc;
                  inc = -inc;
                  break;
                }
              }
            }
          };
          var createBytes = function createBytes(buffer, rsBlocks) {
            var offset = 0;
            var maxDcCount = 0;
            var maxEcCount = 0;
            var dcdata = new Array(rsBlocks.length);
            var ecdata = new Array(rsBlocks.length);
            for (var r = 0; r < rsBlocks.length; r += 1) {
              var dcCount = rsBlocks[r].dataCount;
              var ecCount = rsBlocks[r].totalCount - dcCount;
              maxDcCount = Math.max(maxDcCount, dcCount);
              maxEcCount = Math.max(maxEcCount, ecCount);
              dcdata[r] = new Array(dcCount);
              for (var i = 0; i < dcdata[r].length; i += 1) {
                dcdata[r][i] = 255 & buffer.getBuffer()[i + offset];
              }
              offset += dcCount;
              var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
              var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
              var modPoly = rawPoly.mod(rsPoly);
              ecdata[r] = new Array(rsPoly.getLength() - 1);
              for (var i = 0; i < ecdata[r].length; i += 1) {
                var modIndex = i + modPoly.getLength() - ecdata[r].length;
                ecdata[r][i] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
              }
            }
            var totalCodeCount = 0;
            for (var i = 0; i < rsBlocks.length; i += 1) {
              totalCodeCount += rsBlocks[i].totalCount;
            }
            var data = new Array(totalCodeCount);
            var index2 = 0;
            for (var i = 0; i < maxDcCount; i += 1) {
              for (var r = 0; r < rsBlocks.length; r += 1) {
                if (i < dcdata[r].length) {
                  data[index2] = dcdata[r][i];
                  index2 += 1;
                }
              }
            }
            for (var i = 0; i < maxEcCount; i += 1) {
              for (var r = 0; r < rsBlocks.length; r += 1) {
                if (i < ecdata[r].length) {
                  data[index2] = ecdata[r][i];
                  index2 += 1;
                }
              }
            }
            return data;
          };
          var createData = function createData(typeNumber3, errorCorrectionLevel2, dataList) {
            var rsBlocks = QRRSBlock.getRSBlocks(typeNumber3, errorCorrectionLevel2);
            var buffer = qrBitBuffer();
            for (var i = 0; i < dataList.length; i += 1) {
              var data = dataList[i];
              buffer.put(data.getMode(), 4);
              buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber3));
              data.write(buffer);
            }
            var totalDataCount = 0;
            for (var i = 0; i < rsBlocks.length; i += 1) {
              totalDataCount += rsBlocks[i].dataCount;
            }
            if (buffer.getLengthInBits() > totalDataCount * 8) {
              throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
            }
            if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
              buffer.put(0, 4);
            }
            while (buffer.getLengthInBits() % 8 != 0) {
              buffer.putBit(false);
            }
            while (true) {
              if (buffer.getLengthInBits() >= totalDataCount * 8) {
                break;
              }
              buffer.put(PAD0, 8);
              if (buffer.getLengthInBits() >= totalDataCount * 8) {
                break;
              }
              buffer.put(PAD1, 8);
            }
            return createBytes(buffer, rsBlocks);
          };
          _this.addData = function (data, mode2) {
            mode2 = mode2 || "Byte";
            var newData = null;
            switch (mode2) {
              case "Numeric":
                newData = qrNumber(data);
                break;
              case "Alphanumeric":
                newData = qrAlphaNum(data);
                break;
              case "Byte":
                newData = qr8BitByte(data);
                break;
              case "Kanji":
                newData = qrKanji(data);
                break;
              default:
                throw "mode:" + mode2;
            }
            _dataList.push(newData);
            _dataCache = null;
          };
          _this.isDark = function (row, col) {
            if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
              throw row + "," + col;
            }
            return _modules[row][col];
          };
          _this.getModuleCount = function () {
            return _moduleCount;
          };
          _this.make = function () {
            if (_typeNumber < 1) {
              var typeNumber3 = 1;
              for (; typeNumber3 < 40; typeNumber3++) {
                var rsBlocks = QRRSBlock.getRSBlocks(typeNumber3, _errorCorrectionLevel);
                var buffer = qrBitBuffer();
                for (var i = 0; i < _dataList.length; i++) {
                  var data = _dataList[i];
                  buffer.put(data.getMode(), 4);
                  buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber3));
                  data.write(buffer);
                }
                var totalDataCount = 0;
                for (var i = 0; i < rsBlocks.length; i++) {
                  totalDataCount += rsBlocks[i].dataCount;
                }
                if (buffer.getLengthInBits() <= totalDataCount * 8) {
                  break;
                }
              }
              _typeNumber = typeNumber3;
            }
            makeImpl(false, getBestMaskPattern());
          };
          _this.createTableTag = function (cellSize, margin) {
            cellSize = cellSize || 2;
            margin = typeof margin == "undefined" ? cellSize * 4 : margin;
            var qrHtml = "";
            qrHtml += '<table style="';
            qrHtml += " border-width: 0px; border-style: none;";
            qrHtml += " border-collapse: collapse;";
            qrHtml += " padding: 0px; margin: " + margin + "px;";
            qrHtml += '">';
            qrHtml += "<tbody>";
            for (var r = 0; r < _this.getModuleCount(); r += 1) {
              qrHtml += "<tr>";
              for (var c = 0; c < _this.getModuleCount(); c += 1) {
                qrHtml += '<td style="';
                qrHtml += " border-width: 0px; border-style: none;";
                qrHtml += " border-collapse: collapse;";
                qrHtml += " padding: 0px; margin: 0px;";
                qrHtml += " width: " + cellSize + "px;";
                qrHtml += " height: " + cellSize + "px;";
                qrHtml += " background-color: ";
                qrHtml += _this.isDark(r, c) ? "#000000" : "#ffffff";
                qrHtml += ";";
                qrHtml += '"/>';
              }
              qrHtml += "</tr>";
            }
            qrHtml += "</tbody>";
            qrHtml += "</table>";
            return qrHtml;
          };
          _this.createSvgTag = function (cellSize, margin, alt, title) {
            var opts = {};
            if (_typeof(arguments[0]) == "object") {
              opts = arguments[0];
              cellSize = opts.cellSize;
              margin = opts.margin;
              alt = opts.alt;
              title = opts.title;
            }
            cellSize = cellSize || 2;
            margin = typeof margin == "undefined" ? cellSize * 4 : margin;
            alt = typeof alt === "string" ? {
              text: alt
            } : alt || {};
            alt.text = alt.text || null;
            alt.id = alt.text ? alt.id || "qrcode-description" : null;
            title = typeof title === "string" ? {
              text: title
            } : title || {};
            title.text = title.text || null;
            title.id = title.text ? title.id || "qrcode-title" : null;
            var size2 = _this.getModuleCount() * cellSize + margin * 2;
            var c,
              mc,
              r,
              mr,
              qrSvg = "",
              rect;
            rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
            qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
            qrSvg += !opts.scalable ? ' width="' + size2 + 'px" height="' + size2 + 'px"' : "";
            qrSvg += ' viewBox="0 0 ' + size2 + " " + size2 + '" ';
            qrSvg += ' preserveAspectRatio="xMinYMin meet"';
            qrSvg += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
            qrSvg += ">";
            qrSvg += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
            qrSvg += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
            qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
            qrSvg += '<path d="';
            for (r = 0; r < _this.getModuleCount(); r += 1) {
              mr = r * cellSize + margin;
              for (c = 0; c < _this.getModuleCount(); c += 1) {
                if (_this.isDark(r, c)) {
                  mc = c * cellSize + margin;
                  qrSvg += "M" + mc + "," + mr + rect;
                }
              }
            }
            qrSvg += '" stroke="transparent" fill="black"/>';
            qrSvg += "</svg>";
            return qrSvg;
          };
          _this.createDataURL = function (cellSize, margin) {
            cellSize = cellSize || 2;
            margin = typeof margin == "undefined" ? cellSize * 4 : margin;
            var size2 = _this.getModuleCount() * cellSize + margin * 2;
            var min = margin;
            var max = size2 - margin;
            return createDataURL(size2, size2, function (x, y) {
              if (min <= x && x < max && min <= y && y < max) {
                var c = Math.floor((x - min) / cellSize);
                var r = Math.floor((y - min) / cellSize);
                return _this.isDark(r, c) ? 0 : 1;
              } else {
                return 1;
              }
            });
          };
          _this.createImgTag = function (cellSize, margin, alt) {
            cellSize = cellSize || 2;
            margin = typeof margin == "undefined" ? cellSize * 4 : margin;
            var size2 = _this.getModuleCount() * cellSize + margin * 2;
            var img2 = "";
            img2 += "<img";
            img2 += ' src="';
            img2 += _this.createDataURL(cellSize, margin);
            img2 += '"';
            img2 += ' width="';
            img2 += size2;
            img2 += '"';
            img2 += ' height="';
            img2 += size2;
            img2 += '"';
            if (alt) {
              img2 += ' alt="';
              img2 += escapeXml(alt);
              img2 += '"';
            }
            img2 += "/>";
            return img2;
          };
          var escapeXml = function escapeXml(s) {
            var escaped = "";
            for (var i = 0; i < s.length; i += 1) {
              var c = s.charAt(i);
              switch (c) {
                case "<":
                  escaped += "&lt;";
                  break;
                case ">":
                  escaped += "&gt;";
                  break;
                case "&":
                  escaped += "&amp;";
                  break;
                case '"':
                  escaped += "&quot;";
                  break;
                default:
                  escaped += c;
                  break;
              }
            }
            return escaped;
          };
          var _createHalfASCII = function _createHalfASCII(margin) {
            var cellSize = 1;
            margin = typeof margin == "undefined" ? cellSize * 2 : margin;
            var size2 = _this.getModuleCount() * cellSize + margin * 2;
            var min = margin;
            var max = size2 - margin;
            var y, x, r1, r2, p2;
            var blocks = {
              "██": "█",
              "█ ": "▀",
              " █": "▄",
              "  ": " "
            };
            var blocksLastLineNoMargin = {
              "██": "▀",
              "█ ": "▀",
              " █": " ",
              "  ": " "
            };
            var ascii2 = "";
            for (y = 0; y < size2; y += 2) {
              r1 = Math.floor((y - min) / cellSize);
              r2 = Math.floor((y + 1 - min) / cellSize);
              for (x = 0; x < size2; x += 1) {
                p2 = "█";
                if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
                  p2 = " ";
                }
                if (min <= x && x < max && min <= y + 1 && y + 1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
                  p2 += " ";
                } else {
                  p2 += "█";
                }
                ascii2 += margin < 1 && y + 1 >= max ? blocksLastLineNoMargin[p2] : blocks[p2];
              }
              ascii2 += "\n";
            }
            if (size2 % 2 && margin > 0) {
              return ascii2.substring(0, ascii2.length - size2 - 1) + Array(size2 + 1).join("▀");
            }
            return ascii2.substring(0, ascii2.length - 1);
          };
          _this.createASCII = function (cellSize, margin) {
            cellSize = cellSize || 1;
            if (cellSize < 2) {
              return _createHalfASCII(margin);
            }
            cellSize -= 1;
            margin = typeof margin == "undefined" ? cellSize * 2 : margin;
            var size2 = _this.getModuleCount() * cellSize + margin * 2;
            var min = margin;
            var max = size2 - margin;
            var y, x, r, p2;
            var white = Array(cellSize + 1).join("██");
            var black = Array(cellSize + 1).join("  ");
            var ascii2 = "";
            var line = "";
            for (y = 0; y < size2; y += 1) {
              r = Math.floor((y - min) / cellSize);
              line = "";
              for (x = 0; x < size2; x += 1) {
                p2 = 1;
                if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
                  p2 = 0;
                }
                line += p2 ? white : black;
              }
              for (r = 0; r < cellSize; r += 1) {
                ascii2 += line + "\n";
              }
            }
            return ascii2.substring(0, ascii2.length - 1);
          };
          _this.renderTo2dContext = function (context, cellSize) {
            cellSize = cellSize || 2;
            var length = _this.getModuleCount();
            for (var row = 0; row < length; row++) {
              for (var col = 0; col < length; col++) {
                context.fillStyle = _this.isDark(row, col) ? "black" : "white";
                context.fillRect(row * cellSize, col * cellSize, cellSize, cellSize);
              }
            }
          };
          return _this;
        };
        qrcode3.stringToBytesFuncs = {
          "default": function _default(s) {
            var bytes = [];
            for (var i = 0; i < s.length; i += 1) {
              var c = s.charCodeAt(i);
              bytes.push(c & 255);
            }
            return bytes;
          }
        };
        qrcode3.stringToBytes = qrcode3.stringToBytesFuncs["default"];
        qrcode3.createStringToBytes = function (unicodeData, numChars) {
          var unicodeMap = function () {
            var bin = base64DecodeInputStream(unicodeData);
            var read = function read() {
              var b = bin.read();
              if (b == -1) throw "eof";
              return b;
            };
            var count = 0;
            var unicodeMap2 = {};
            while (true) {
              var b0 = bin.read();
              if (b0 == -1) break;
              var b1 = read();
              var b2 = read();
              var b3 = read();
              var k = String.fromCharCode(b0 << 8 | b1);
              var v = b2 << 8 | b3;
              unicodeMap2[k] = v;
              count += 1;
            }
            if (count != numChars) {
              throw count + " != " + numChars;
            }
            return unicodeMap2;
          }();
          var unknownChar = "?".charCodeAt(0);
          return function (s) {
            var bytes = [];
            for (var i = 0; i < s.length; i += 1) {
              var c = s.charCodeAt(i);
              if (c < 128) {
                bytes.push(c);
              } else {
                var b = unicodeMap[s.charAt(i)];
                if (typeof b == "number") {
                  if ((b & 255) == b) {
                    bytes.push(b);
                  } else {
                    bytes.push(b >>> 8);
                    bytes.push(b & 255);
                  }
                } else {
                  bytes.push(unknownChar);
                }
              }
            }
            return bytes;
          };
        };
        var QRMode = {
          MODE_NUMBER: 1 << 0,
          MODE_ALPHA_NUM: 1 << 1,
          MODE_8BIT_BYTE: 1 << 2,
          MODE_KANJI: 1 << 3
        };
        var QRErrorCorrectionLevel = {
          L: 1,
          M: 0,
          Q: 3,
          H: 2
        };
        var QRMaskPattern = {
          PATTERN000: 0,
          PATTERN001: 1,
          PATTERN010: 2,
          PATTERN011: 3,
          PATTERN100: 4,
          PATTERN101: 5,
          PATTERN110: 6,
          PATTERN111: 7
        };
        var QRUtil = function () {
          var PATTERN_POSITION_TABLE = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90], [6, 28, 50, 72, 94], [6, 26, 50, 74, 98], [6, 30, 54, 78, 102], [6, 28, 54, 80, 106], [6, 32, 58, 84, 110], [6, 30, 58, 86, 114], [6, 34, 62, 90, 118], [6, 26, 50, 74, 98, 122], [6, 30, 54, 78, 102, 126], [6, 26, 52, 78, 104, 130], [6, 30, 56, 82, 108, 134], [6, 34, 60, 86, 112, 138], [6, 30, 58, 86, 114, 142], [6, 34, 62, 90, 118, 146], [6, 30, 54, 78, 102, 126, 150], [6, 24, 50, 76, 102, 128, 154], [6, 28, 54, 80, 106, 132, 158], [6, 32, 58, 84, 110, 136, 162], [6, 26, 54, 82, 110, 138, 166], [6, 30, 58, 86, 114, 142, 170]];
          var G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
          var G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
          var G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
          var _this = {};
          var getBCHDigit = function getBCHDigit(data) {
            var digit = 0;
            while (data != 0) {
              digit += 1;
              data >>>= 1;
            }
            return digit;
          };
          _this.getBCHTypeInfo = function (data) {
            var d = data << 10;
            while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
              d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
            }
            return (data << 10 | d) ^ G15_MASK;
          };
          _this.getBCHTypeNumber = function (data) {
            var d = data << 12;
            while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
              d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
            }
            return data << 12 | d;
          };
          _this.getPatternPosition = function (typeNumber2) {
            return PATTERN_POSITION_TABLE[typeNumber2 - 1];
          };
          _this.getMaskFunction = function (maskPattern) {
            switch (maskPattern) {
              case QRMaskPattern.PATTERN000:
                return function (i, j) {
                  return (i + j) % 2 == 0;
                };
              case QRMaskPattern.PATTERN001:
                return function (i, j) {
                  return i % 2 == 0;
                };
              case QRMaskPattern.PATTERN010:
                return function (i, j) {
                  return j % 3 == 0;
                };
              case QRMaskPattern.PATTERN011:
                return function (i, j) {
                  return (i + j) % 3 == 0;
                };
              case QRMaskPattern.PATTERN100:
                return function (i, j) {
                  return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0;
                };
              case QRMaskPattern.PATTERN101:
                return function (i, j) {
                  return i * j % 2 + i * j % 3 == 0;
                };
              case QRMaskPattern.PATTERN110:
                return function (i, j) {
                  return (i * j % 2 + i * j % 3) % 2 == 0;
                };
              case QRMaskPattern.PATTERN111:
                return function (i, j) {
                  return (i * j % 3 + (i + j) % 2) % 2 == 0;
                };
              default:
                throw "bad maskPattern:" + maskPattern;
            }
          };
          _this.getErrorCorrectPolynomial = function (errorCorrectLength) {
            var a = qrPolynomial([1], 0);
            for (var i = 0; i < errorCorrectLength; i += 1) {
              a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0));
            }
            return a;
          };
          _this.getLengthInBits = function (mode2, type) {
            if (1 <= type && type < 10) {
              switch (mode2) {
                case QRMode.MODE_NUMBER:
                  return 10;
                case QRMode.MODE_ALPHA_NUM:
                  return 9;
                case QRMode.MODE_8BIT_BYTE:
                  return 8;
                case QRMode.MODE_KANJI:
                  return 8;
                default:
                  throw "mode:" + mode2;
              }
            } else if (type < 27) {
              switch (mode2) {
                case QRMode.MODE_NUMBER:
                  return 12;
                case QRMode.MODE_ALPHA_NUM:
                  return 11;
                case QRMode.MODE_8BIT_BYTE:
                  return 16;
                case QRMode.MODE_KANJI:
                  return 10;
                default:
                  throw "mode:" + mode2;
              }
            } else if (type < 41) {
              switch (mode2) {
                case QRMode.MODE_NUMBER:
                  return 14;
                case QRMode.MODE_ALPHA_NUM:
                  return 13;
                case QRMode.MODE_8BIT_BYTE:
                  return 16;
                case QRMode.MODE_KANJI:
                  return 12;
                default:
                  throw "mode:" + mode2;
              }
            } else {
              throw "type:" + type;
            }
          };
          _this.getLostPoint = function (qrcode4) {
            var moduleCount = qrcode4.getModuleCount();
            var lostPoint = 0;
            for (var row = 0; row < moduleCount; row += 1) {
              for (var col = 0; col < moduleCount; col += 1) {
                var sameCount = 0;
                var dark = qrcode4.isDark(row, col);
                for (var r = -1; r <= 1; r += 1) {
                  if (row + r < 0 || moduleCount <= row + r) {
                    continue;
                  }
                  for (var c = -1; c <= 1; c += 1) {
                    if (col + c < 0 || moduleCount <= col + c) {
                      continue;
                    }
                    if (r == 0 && c == 0) {
                      continue;
                    }
                    if (dark == qrcode4.isDark(row + r, col + c)) {
                      sameCount += 1;
                    }
                  }
                }
                if (sameCount > 5) {
                  lostPoint += 3 + sameCount - 5;
                }
              }
            }
            ;
            for (var row = 0; row < moduleCount - 1; row += 1) {
              for (var col = 0; col < moduleCount - 1; col += 1) {
                var count = 0;
                if (qrcode4.isDark(row, col)) count += 1;
                if (qrcode4.isDark(row + 1, col)) count += 1;
                if (qrcode4.isDark(row, col + 1)) count += 1;
                if (qrcode4.isDark(row + 1, col + 1)) count += 1;
                if (count == 0 || count == 4) {
                  lostPoint += 3;
                }
              }
            }
            for (var row = 0; row < moduleCount; row += 1) {
              for (var col = 0; col < moduleCount - 6; col += 1) {
                if (qrcode4.isDark(row, col) && !qrcode4.isDark(row, col + 1) && qrcode4.isDark(row, col + 2) && qrcode4.isDark(row, col + 3) && qrcode4.isDark(row, col + 4) && !qrcode4.isDark(row, col + 5) && qrcode4.isDark(row, col + 6)) {
                  lostPoint += 40;
                }
              }
            }
            for (var col = 0; col < moduleCount; col += 1) {
              for (var row = 0; row < moduleCount - 6; row += 1) {
                if (qrcode4.isDark(row, col) && !qrcode4.isDark(row + 1, col) && qrcode4.isDark(row + 2, col) && qrcode4.isDark(row + 3, col) && qrcode4.isDark(row + 4, col) && !qrcode4.isDark(row + 5, col) && qrcode4.isDark(row + 6, col)) {
                  lostPoint += 40;
                }
              }
            }
            var darkCount = 0;
            for (var col = 0; col < moduleCount; col += 1) {
              for (var row = 0; row < moduleCount; row += 1) {
                if (qrcode4.isDark(row, col)) {
                  darkCount += 1;
                }
              }
            }
            var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
            lostPoint += ratio * 10;
            return lostPoint;
          };
          return _this;
        }();
        var QRMath = function () {
          var EXP_TABLE = new Array(256);
          var LOG_TABLE = new Array(256);
          for (var i = 0; i < 8; i += 1) {
            EXP_TABLE[i] = 1 << i;
          }
          for (var i = 8; i < 256; i += 1) {
            EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
          }
          for (var i = 0; i < 255; i += 1) {
            LOG_TABLE[EXP_TABLE[i]] = i;
          }
          var _this = {};
          _this.glog = function (n) {
            if (n < 1) {
              throw "glog(" + n + ")";
            }
            return LOG_TABLE[n];
          };
          _this.gexp = function (n) {
            while (n < 0) {
              n += 255;
            }
            while (n >= 256) {
              n -= 255;
            }
            return EXP_TABLE[n];
          };
          return _this;
        }();
        function qrPolynomial(num, shift) {
          if (typeof num.length == "undefined") {
            throw num.length + "/" + shift;
          }
          var _num = function () {
            var offset = 0;
            while (offset < num.length && num[offset] == 0) {
              offset += 1;
            }
            var _num2 = new Array(num.length - offset + shift);
            for (var i = 0; i < num.length - offset; i += 1) {
              _num2[i] = num[i + offset];
            }
            return _num2;
          }();
          var _this = {};
          _this.getAt = function (index2) {
            return _num[index2];
          };
          _this.getLength = function () {
            return _num.length;
          };
          _this.multiply = function (e) {
            var num2 = new Array(_this.getLength() + e.getLength() - 1);
            for (var i = 0; i < _this.getLength(); i += 1) {
              for (var j = 0; j < e.getLength(); j += 1) {
                num2[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i)) + QRMath.glog(e.getAt(j)));
              }
            }
            return qrPolynomial(num2, 0);
          };
          _this.mod = function (e) {
            if (_this.getLength() - e.getLength() < 0) {
              return _this;
            }
            var ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e.getAt(0));
            var num2 = new Array(_this.getLength());
            for (var i = 0; i < _this.getLength(); i += 1) {
              num2[i] = _this.getAt(i);
            }
            for (var i = 0; i < e.getLength(); i += 1) {
              num2[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i)) + ratio);
            }
            return qrPolynomial(num2, 0).mod(e);
          };
          return _this;
        }
        ;
        var QRRSBlock = function () {
          var RS_BLOCK_TABLE = [
          // L
          // M
          // Q
          // H
          // 1
          [1, 26, 19], [1, 26, 16], [1, 26, 13], [1, 26, 9],
          // 2
          [1, 44, 34], [1, 44, 28], [1, 44, 22], [1, 44, 16],
          // 3
          [1, 70, 55], [1, 70, 44], [2, 35, 17], [2, 35, 13],
          // 4
          [1, 100, 80], [2, 50, 32], [2, 50, 24], [4, 25, 9],
          // 5
          [1, 134, 108], [2, 67, 43], [2, 33, 15, 2, 34, 16], [2, 33, 11, 2, 34, 12],
          // 6
          [2, 86, 68], [4, 43, 27], [4, 43, 19], [4, 43, 15],
          // 7
          [2, 98, 78], [4, 49, 31], [2, 32, 14, 4, 33, 15], [4, 39, 13, 1, 40, 14],
          // 8
          [2, 121, 97], [2, 60, 38, 2, 61, 39], [4, 40, 18, 2, 41, 19], [4, 40, 14, 2, 41, 15],
          // 9
          [2, 146, 116], [3, 58, 36, 2, 59, 37], [4, 36, 16, 4, 37, 17], [4, 36, 12, 4, 37, 13],
          // 10
          [2, 86, 68, 2, 87, 69], [4, 69, 43, 1, 70, 44], [6, 43, 19, 2, 44, 20], [6, 43, 15, 2, 44, 16],
          // 11
          [4, 101, 81], [1, 80, 50, 4, 81, 51], [4, 50, 22, 4, 51, 23], [3, 36, 12, 8, 37, 13],
          // 12
          [2, 116, 92, 2, 117, 93], [6, 58, 36, 2, 59, 37], [4, 46, 20, 6, 47, 21], [7, 42, 14, 4, 43, 15],
          // 13
          [4, 133, 107], [8, 59, 37, 1, 60, 38], [8, 44, 20, 4, 45, 21], [12, 33, 11, 4, 34, 12],
          // 14
          [3, 145, 115, 1, 146, 116], [4, 64, 40, 5, 65, 41], [11, 36, 16, 5, 37, 17], [11, 36, 12, 5, 37, 13],
          // 15
          [5, 109, 87, 1, 110, 88], [5, 65, 41, 5, 66, 42], [5, 54, 24, 7, 55, 25], [11, 36, 12, 7, 37, 13],
          // 16
          [5, 122, 98, 1, 123, 99], [7, 73, 45, 3, 74, 46], [15, 43, 19, 2, 44, 20], [3, 45, 15, 13, 46, 16],
          // 17
          [1, 135, 107, 5, 136, 108], [10, 74, 46, 1, 75, 47], [1, 50, 22, 15, 51, 23], [2, 42, 14, 17, 43, 15],
          // 18
          [5, 150, 120, 1, 151, 121], [9, 69, 43, 4, 70, 44], [17, 50, 22, 1, 51, 23], [2, 42, 14, 19, 43, 15],
          // 19
          [3, 141, 113, 4, 142, 114], [3, 70, 44, 11, 71, 45], [17, 47, 21, 4, 48, 22], [9, 39, 13, 16, 40, 14],
          // 20
          [3, 135, 107, 5, 136, 108], [3, 67, 41, 13, 68, 42], [15, 54, 24, 5, 55, 25], [15, 43, 15, 10, 44, 16],
          // 21
          [4, 144, 116, 4, 145, 117], [17, 68, 42], [17, 50, 22, 6, 51, 23], [19, 46, 16, 6, 47, 17],
          // 22
          [2, 139, 111, 7, 140, 112], [17, 74, 46], [7, 54, 24, 16, 55, 25], [34, 37, 13],
          // 23
          [4, 151, 121, 5, 152, 122], [4, 75, 47, 14, 76, 48], [11, 54, 24, 14, 55, 25], [16, 45, 15, 14, 46, 16],
          // 24
          [6, 147, 117, 4, 148, 118], [6, 73, 45, 14, 74, 46], [11, 54, 24, 16, 55, 25], [30, 46, 16, 2, 47, 17],
          // 25
          [8, 132, 106, 4, 133, 107], [8, 75, 47, 13, 76, 48], [7, 54, 24, 22, 55, 25], [22, 45, 15, 13, 46, 16],
          // 26
          [10, 142, 114, 2, 143, 115], [19, 74, 46, 4, 75, 47], [28, 50, 22, 6, 51, 23], [33, 46, 16, 4, 47, 17],
          // 27
          [8, 152, 122, 4, 153, 123], [22, 73, 45, 3, 74, 46], [8, 53, 23, 26, 54, 24], [12, 45, 15, 28, 46, 16],
          // 28
          [3, 147, 117, 10, 148, 118], [3, 73, 45, 23, 74, 46], [4, 54, 24, 31, 55, 25], [11, 45, 15, 31, 46, 16],
          // 29
          [7, 146, 116, 7, 147, 117], [21, 73, 45, 7, 74, 46], [1, 53, 23, 37, 54, 24], [19, 45, 15, 26, 46, 16],
          // 30
          [5, 145, 115, 10, 146, 116], [19, 75, 47, 10, 76, 48], [15, 54, 24, 25, 55, 25], [23, 45, 15, 25, 46, 16],
          // 31
          [13, 145, 115, 3, 146, 116], [2, 74, 46, 29, 75, 47], [42, 54, 24, 1, 55, 25], [23, 45, 15, 28, 46, 16],
          // 32
          [17, 145, 115], [10, 74, 46, 23, 75, 47], [10, 54, 24, 35, 55, 25], [19, 45, 15, 35, 46, 16],
          // 33
          [17, 145, 115, 1, 146, 116], [14, 74, 46, 21, 75, 47], [29, 54, 24, 19, 55, 25], [11, 45, 15, 46, 46, 16],
          // 34
          [13, 145, 115, 6, 146, 116], [14, 74, 46, 23, 75, 47], [44, 54, 24, 7, 55, 25], [59, 46, 16, 1, 47, 17],
          // 35
          [12, 151, 121, 7, 152, 122], [12, 75, 47, 26, 76, 48], [39, 54, 24, 14, 55, 25], [22, 45, 15, 41, 46, 16],
          // 36
          [6, 151, 121, 14, 152, 122], [6, 75, 47, 34, 76, 48], [46, 54, 24, 10, 55, 25], [2, 45, 15, 64, 46, 16],
          // 37
          [17, 152, 122, 4, 153, 123], [29, 74, 46, 14, 75, 47], [49, 54, 24, 10, 55, 25], [24, 45, 15, 46, 46, 16],
          // 38
          [4, 152, 122, 18, 153, 123], [13, 74, 46, 32, 75, 47], [48, 54, 24, 14, 55, 25], [42, 45, 15, 32, 46, 16],
          // 39
          [20, 147, 117, 4, 148, 118], [40, 75, 47, 7, 76, 48], [43, 54, 24, 22, 55, 25], [10, 45, 15, 67, 46, 16],
          // 40
          [19, 148, 118, 6, 149, 119], [18, 75, 47, 31, 76, 48], [34, 54, 24, 34, 55, 25], [20, 45, 15, 61, 46, 16]];
          var qrRSBlock = function qrRSBlock(totalCount, dataCount) {
            var _this2 = {};
            _this2.totalCount = totalCount;
            _this2.dataCount = dataCount;
            return _this2;
          };
          var _this = {};
          var getRsBlockTable = function getRsBlockTable(typeNumber2, errorCorrectionLevel) {
            switch (errorCorrectionLevel) {
              case QRErrorCorrectionLevel.L:
                return RS_BLOCK_TABLE[(typeNumber2 - 1) * 4 + 0];
              case QRErrorCorrectionLevel.M:
                return RS_BLOCK_TABLE[(typeNumber2 - 1) * 4 + 1];
              case QRErrorCorrectionLevel.Q:
                return RS_BLOCK_TABLE[(typeNumber2 - 1) * 4 + 2];
              case QRErrorCorrectionLevel.H:
                return RS_BLOCK_TABLE[(typeNumber2 - 1) * 4 + 3];
              default:
                return void 0;
            }
          };
          _this.getRSBlocks = function (typeNumber2, errorCorrectionLevel) {
            var rsBlock = getRsBlockTable(typeNumber2, errorCorrectionLevel);
            if (typeof rsBlock == "undefined") {
              throw "bad rs block @ typeNumber:" + typeNumber2 + "/errorCorrectionLevel:" + errorCorrectionLevel;
            }
            var length = rsBlock.length / 3;
            var list = [];
            for (var i = 0; i < length; i += 1) {
              var count = rsBlock[i * 3 + 0];
              var totalCount = rsBlock[i * 3 + 1];
              var dataCount = rsBlock[i * 3 + 2];
              for (var j = 0; j < count; j += 1) {
                list.push(qrRSBlock(totalCount, dataCount));
              }
            }
            return list;
          };
          return _this;
        }();
        var qrBitBuffer = function qrBitBuffer() {
          var _buffer = [];
          var _length = 0;
          var _this = {};
          _this.getBuffer = function () {
            return _buffer;
          };
          _this.getAt = function (index2) {
            var bufIndex = Math.floor(index2 / 8);
            return (_buffer[bufIndex] >>> 7 - index2 % 8 & 1) == 1;
          };
          _this.put = function (num, length) {
            for (var i = 0; i < length; i += 1) {
              _this.putBit((num >>> length - i - 1 & 1) == 1);
            }
          };
          _this.getLengthInBits = function () {
            return _length;
          };
          _this.putBit = function (bit) {
            var bufIndex = Math.floor(_length / 8);
            if (_buffer.length <= bufIndex) {
              _buffer.push(0);
            }
            if (bit) {
              _buffer[bufIndex] |= 128 >>> _length % 8;
            }
            _length += 1;
          };
          return _this;
        };
        var qrNumber = function qrNumber(data) {
          var _mode = QRMode.MODE_NUMBER;
          var _data = data;
          var _this = {};
          _this.getMode = function () {
            return _mode;
          };
          _this.getLength = function (buffer) {
            return _data.length;
          };
          _this.write = function (buffer) {
            var data2 = _data;
            var i = 0;
            while (i + 2 < data2.length) {
              buffer.put(strToNum(data2.substring(i, i + 3)), 10);
              i += 3;
            }
            if (i < data2.length) {
              if (data2.length - i == 1) {
                buffer.put(strToNum(data2.substring(i, i + 1)), 4);
              } else if (data2.length - i == 2) {
                buffer.put(strToNum(data2.substring(i, i + 2)), 7);
              }
            }
          };
          var strToNum = function strToNum(s) {
            var num = 0;
            for (var i = 0; i < s.length; i += 1) {
              num = num * 10 + chatToNum(s.charAt(i));
            }
            return num;
          };
          var chatToNum = function chatToNum(c) {
            if ("0" <= c && c <= "9") {
              return c.charCodeAt(0) - "0".charCodeAt(0);
            }
            throw "illegal char :" + c;
          };
          return _this;
        };
        var qrAlphaNum = function qrAlphaNum(data) {
          var _mode = QRMode.MODE_ALPHA_NUM;
          var _data = data;
          var _this = {};
          _this.getMode = function () {
            return _mode;
          };
          _this.getLength = function (buffer) {
            return _data.length;
          };
          _this.write = function (buffer) {
            var s = _data;
            var i = 0;
            while (i + 1 < s.length) {
              buffer.put(getCode(s.charAt(i)) * 45 + getCode(s.charAt(i + 1)), 11);
              i += 2;
            }
            if (i < s.length) {
              buffer.put(getCode(s.charAt(i)), 6);
            }
          };
          var getCode = function getCode(c) {
            if ("0" <= c && c <= "9") {
              return c.charCodeAt(0) - "0".charCodeAt(0);
            } else if ("A" <= c && c <= "Z") {
              return c.charCodeAt(0) - "A".charCodeAt(0) + 10;
            } else {
              switch (c) {
                case " ":
                  return 36;
                case "$":
                  return 37;
                case "%":
                  return 38;
                case "*":
                  return 39;
                case "+":
                  return 40;
                case "-":
                  return 41;
                case ".":
                  return 42;
                case "/":
                  return 43;
                case ":":
                  return 44;
                default:
                  throw "illegal char :" + c;
              }
            }
          };
          return _this;
        };
        var qr8BitByte = function qr8BitByte(data) {
          var _mode = QRMode.MODE_8BIT_BYTE;
          var _data = data;
          var _bytes = qrcode3.stringToBytes(data);
          var _this = {};
          _this.getMode = function () {
            return _mode;
          };
          _this.getLength = function (buffer) {
            return _bytes.length;
          };
          _this.write = function (buffer) {
            for (var i = 0; i < _bytes.length; i += 1) {
              buffer.put(_bytes[i], 8);
            }
          };
          return _this;
        };
        var qrKanji = function qrKanji(data) {
          var _mode = QRMode.MODE_KANJI;
          var _data = data;
          var stringToBytes = qrcode3.stringToBytesFuncs["SJIS"];
          if (!stringToBytes) {
            throw "sjis not supported.";
          }
          !function (c, code) {
            var test = stringToBytes(c);
            if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
              throw "sjis not supported.";
            }
          }("友", 38726);
          var _bytes = stringToBytes(data);
          var _this = {};
          _this.getMode = function () {
            return _mode;
          };
          _this.getLength = function (buffer) {
            return ~~(_bytes.length / 2);
          };
          _this.write = function (buffer) {
            var data2 = _bytes;
            var i = 0;
            while (i + 1 < data2.length) {
              var c = (255 & data2[i]) << 8 | 255 & data2[i + 1];
              if (33088 <= c && c <= 40956) {
                c -= 33088;
              } else if (57408 <= c && c <= 60351) {
                c -= 49472;
              } else {
                throw "illegal char at " + (i + 1) + "/" + c;
              }
              c = (c >>> 8 & 255) * 192 + (c & 255);
              buffer.put(c, 13);
              i += 2;
            }
            if (i < data2.length) {
              throw "illegal char at " + (i + 1);
            }
          };
          return _this;
        };
        var byteArrayOutputStream = function byteArrayOutputStream() {
          var _bytes = [];
          var _this = {};
          _this.writeByte = function (b) {
            _bytes.push(b & 255);
          };
          _this.writeShort = function (i) {
            _this.writeByte(i);
            _this.writeByte(i >>> 8);
          };
          _this.writeBytes = function (b, off, len) {
            off = off || 0;
            len = len || b.length;
            for (var i = 0; i < len; i += 1) {
              _this.writeByte(b[i + off]);
            }
          };
          _this.writeString = function (s) {
            for (var i = 0; i < s.length; i += 1) {
              _this.writeByte(s.charCodeAt(i));
            }
          };
          _this.toByteArray = function () {
            return _bytes;
          };
          _this.toString = function () {
            var s = "";
            s += "[";
            for (var i = 0; i < _bytes.length; i += 1) {
              if (i > 0) {
                s += ",";
              }
              s += _bytes[i];
            }
            s += "]";
            return s;
          };
          return _this;
        };
        var base64EncodeOutputStream = function base64EncodeOutputStream() {
          var _buffer = 0;
          var _buflen = 0;
          var _length = 0;
          var _base64 = "";
          var _this = {};
          var writeEncoded = function writeEncoded(b) {
            _base64 += String.fromCharCode(encode(b & 63));
          };
          var encode = function encode(n) {
            if (n < 0) {} else if (n < 26) {
              return 65 + n;
            } else if (n < 52) {
              return 97 + (n - 26);
            } else if (n < 62) {
              return 48 + (n - 52);
            } else if (n == 62) {
              return 43;
            } else if (n == 63) {
              return 47;
            }
            throw "n:" + n;
          };
          _this.writeByte = function (n) {
            _buffer = _buffer << 8 | n & 255;
            _buflen += 8;
            _length += 1;
            while (_buflen >= 6) {
              writeEncoded(_buffer >>> _buflen - 6);
              _buflen -= 6;
            }
          };
          _this.flush = function () {
            if (_buflen > 0) {
              writeEncoded(_buffer << 6 - _buflen);
              _buffer = 0;
              _buflen = 0;
            }
            if (_length % 3 != 0) {
              var padlen = 3 - _length % 3;
              for (var i = 0; i < padlen; i += 1) {
                _base64 += "=";
              }
            }
          };
          _this.toString = function () {
            return _base64;
          };
          return _this;
        };
        var base64DecodeInputStream = function base64DecodeInputStream(str2) {
          var _str = str2;
          var _pos = 0;
          var _buffer = 0;
          var _buflen = 0;
          var _this = {};
          _this.read = function () {
            while (_buflen < 8) {
              if (_pos >= _str.length) {
                if (_buflen == 0) {
                  return -1;
                }
                throw "unexpected end of file./" + _buflen;
              }
              var c = _str.charAt(_pos);
              _pos += 1;
              if (c == "=") {
                _buflen = 0;
                return -1;
              } else if (c.match(/^\s$/)) {
                continue;
              }
              _buffer = _buffer << 6 | decode(c.charCodeAt(0));
              _buflen += 6;
            }
            var n = _buffer >>> _buflen - 8 & 255;
            _buflen -= 8;
            return n;
          };
          var decode = function decode(c) {
            if (65 <= c && c <= 90) {
              return c - 65;
            } else if (97 <= c && c <= 122) {
              return c - 97 + 26;
            } else if (48 <= c && c <= 57) {
              return c - 48 + 52;
            } else if (c == 43) {
              return 62;
            } else if (c == 47) {
              return 63;
            } else {
              throw "c:" + c;
            }
          };
          return _this;
        };
        var gifImage = function gifImage(width, height) {
          var _width = width;
          var _height = height;
          var _data = new Array(width * height);
          var _this = {};
          _this.setPixel = function (x, y, pixel) {
            _data[y * _width + x] = pixel;
          };
          _this.write = function (out) {
            out.writeString("GIF87a");
            out.writeShort(_width);
            out.writeShort(_height);
            out.writeByte(128);
            out.writeByte(0);
            out.writeByte(0);
            out.writeByte(0);
            out.writeByte(0);
            out.writeByte(0);
            out.writeByte(255);
            out.writeByte(255);
            out.writeByte(255);
            out.writeString(",");
            out.writeShort(0);
            out.writeShort(0);
            out.writeShort(_width);
            out.writeShort(_height);
            out.writeByte(0);
            var lzwMinCodeSize = 2;
            var raster = getLZWRaster(lzwMinCodeSize);
            out.writeByte(lzwMinCodeSize);
            var offset = 0;
            while (raster.length - offset > 255) {
              out.writeByte(255);
              out.writeBytes(raster, offset, 255);
              offset += 255;
            }
            out.writeByte(raster.length - offset);
            out.writeBytes(raster, offset, raster.length - offset);
            out.writeByte(0);
            out.writeString(";");
          };
          var bitOutputStream = function bitOutputStream(out) {
            var _out = out;
            var _bitLength = 0;
            var _bitBuffer = 0;
            var _this2 = {};
            _this2.write = function (data, length) {
              if (data >>> length != 0) {
                throw "length over";
              }
              while (_bitLength + length >= 8) {
                _out.writeByte(255 & (data << _bitLength | _bitBuffer));
                length -= 8 - _bitLength;
                data >>>= 8 - _bitLength;
                _bitBuffer = 0;
                _bitLength = 0;
              }
              _bitBuffer = data << _bitLength | _bitBuffer;
              _bitLength = _bitLength + length;
            };
            _this2.flush = function () {
              if (_bitLength > 0) {
                _out.writeByte(_bitBuffer);
              }
            };
            return _this2;
          };
          var getLZWRaster = function getLZWRaster(lzwMinCodeSize) {
            var clearCode = 1 << lzwMinCodeSize;
            var endCode = (1 << lzwMinCodeSize) + 1;
            var bitLength = lzwMinCodeSize + 1;
            var table = lzwTable();
            for (var i = 0; i < clearCode; i += 1) {
              table.add(String.fromCharCode(i));
            }
            table.add(String.fromCharCode(clearCode));
            table.add(String.fromCharCode(endCode));
            var byteOut = byteArrayOutputStream();
            var bitOut = bitOutputStream(byteOut);
            bitOut.write(clearCode, bitLength);
            var dataIndex = 0;
            var s = String.fromCharCode(_data[dataIndex]);
            dataIndex += 1;
            while (dataIndex < _data.length) {
              var c = String.fromCharCode(_data[dataIndex]);
              dataIndex += 1;
              if (table.contains(s + c)) {
                s = s + c;
              } else {
                bitOut.write(table.indexOf(s), bitLength);
                if (table.size() < 4095) {
                  if (table.size() == 1 << bitLength) {
                    bitLength += 1;
                  }
                  table.add(s + c);
                }
                s = c;
              }
            }
            bitOut.write(table.indexOf(s), bitLength);
            bitOut.write(endCode, bitLength);
            bitOut.flush();
            return byteOut.toByteArray();
          };
          var lzwTable = function lzwTable() {
            var _map = {};
            var _size = 0;
            var _this2 = {};
            _this2.add = function (key2) {
              if (_this2.contains(key2)) {
                throw "dup key:" + key2;
              }
              _map[key2] = _size;
              _size += 1;
            };
            _this2.size = function () {
              return _size;
            };
            _this2.indexOf = function (key2) {
              return _map[key2];
            };
            _this2.contains = function (key2) {
              return typeof _map[key2] != "undefined";
            };
            return _this2;
          };
          return _this;
        };
        var createDataURL = function createDataURL(width, height, getPixel) {
          var gif = gifImage(width, height);
          for (var y = 0; y < height; y += 1) {
            for (var x = 0; x < width; x += 1) {
              gif.setPixel(x, y, getPixel(x, y));
            }
          }
          var b = byteArrayOutputStream();
          gif.write(b);
          var base64 = base64EncodeOutputStream();
          var bytes = b.toByteArray();
          for (var i = 0; i < bytes.length; i += 1) {
            base64.writeByte(bytes[i]);
          }
          base64.flush();
          return "data:image/gif;base64," + base64;
        };
        return qrcode3;
      }();
      !function () {
        qrcode2.stringToBytesFuncs["UTF-8"] = function (s) {
          function toUTF8Array(str2) {
            var utf82 = [];
            for (var i = 0; i < str2.length; i++) {
              var charcode = str2.charCodeAt(i);
              if (charcode < 128) utf82.push(charcode);else if (charcode < 2048) {
                utf82.push(192 | charcode >> 6, 128 | charcode & 63);
              } else if (charcode < 55296 || charcode >= 57344) {
                utf82.push(224 | charcode >> 12, 128 | charcode >> 6 & 63, 128 | charcode & 63);
              } else {
                i++;
                charcode = 65536 + ((charcode & 1023) << 10 | str2.charCodeAt(i) & 1023);
                utf82.push(240 | charcode >> 18, 128 | charcode >> 12 & 63, 128 | charcode >> 6 & 63, 128 | charcode & 63);
              }
            }
            return utf82;
          }
          return toUTF8Array(s);
        };
      }();
      (function (factory) {
        if (typeof define === "function" && define.amd) {
          define([], factory);
        } else if (_typeof(exports) === "object") {
          module.exports = factory();
        }
      })(function () {
        return qrcode2;
      });
    }
  });

  // src/polyfills.js
  if (!Object.values) {
    Object.values = function (o) {
      return Object.keys(o).map(function (k) {
        return o[k];
      });
    };
  }
  if (!Object.entries) {
    Object.entries = function (o) {
      return Object.keys(o).map(function (k) {
        return [k, o[k]];
      });
    };
  }
  if (!String.prototype.padStart) {
    String.prototype.padStart = function (len, fill) {
      var s = String(this);
      fill = fill === void 0 ? " " : String(fill);
      while (s.length < len) s = fill + s;
      return s.slice(s.length - Math.max(len, String(this).length));
    };
  }
  if (window.NodeList && !NodeList.prototype.forEach) {
    NodeList.prototype.forEach = Array.prototype.forEach;
  }
  if (!Array.prototype.flat) {
    Array.prototype.flat = function () {
      return [].concat.apply([], this);
    };
  }
  if (!Array.prototype.includes) {
    Array.prototype.includes = function (v) {
      return this.indexOf(v) !== -1;
    };
  }
  if (!String.prototype.includes) {
    String.prototype.includes = function (v) {
      return this.indexOf(v) !== -1;
    };
  }

  // src/profiles.js
  var PREFIX = "mojatv.";
  function get(key2, fallback) {
    try {
      var v = localStorage.getItem(PREFIX + key2);
      return v == null ? fallback : JSON.parse(v);
    } catch (e) {
      return fallback;
    }
  }
  function set(key2, value) {
    try {
      if (value === void 0 || value === null) localStorage.removeItem(PREFIX + key2);else localStorage.setItem(PREFIX + key2, JSON.stringify(value));
    } catch (e) {}
  }
  var APP_LANGS = [{
    code: "pl",
    name: "Polski"
  }, {
    code: "en",
    name: "English"
  }, {
    code: "ar",
    name: "العربية"
  }];
  var COLORS = ["#e5484d", "#3e8ed0", "#30a46c", "#f5b84a", "#8e4ec6", "#d6409f"];
  var PER_PROFILE = ["favorites", "recent", "progress", "langFilter", "quality", "videoFix"];
  (function ensureProfiles() {
    var list = get("profiles", null);
    if (list && list.length) return;
    var id = "p1";
    set("profiles", [{
      id,
      name: "",
      lang: "pl",
      color: COLORS[0]
    }]);
    set("activeProfile", id);
    ["favorites", "recent", "progress"].forEach(function (k) {
      var v = get(k, null);
      if (v != null) set(k + "@" + id, v);
    });
    var settings = get("settings", null);
    if (settings && settings.langFilter) set("langFilter@" + id, settings.langFilter);
  })();
  function profiles() {
    return get("profiles", []);
  }
  function activeProfile() {
    var list = profiles();
    var id = get("activeProfile", null);
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }
  function pkey(key2) {
    return PER_PROFILE.indexOf(key2) >= 0 ? key2 + "@" + activeProfile().id + suffix(activePlaylistId()) : key2;
  }
  function suffix(playlistId) {
    return !playlistId || playlistId === "s1" ? "" : "@" + playlistId;
  }
  (function ensurePlaylists() {
    var src = get("source", null);
    if (get("playlists", null) || !src) return;
    set("playlists", [{
      id: "s1",
      name: "",
      source: src
    }]);
    set("source", null);
  })();
  function playlists() {
    return get("playlists", null) || [];
  }
  function activePlaylist(profileId) {
    var list = playlists();
    var id = get("playlist@" + (profileId || activeProfile().id), null);
    return list.filter(function (x) {
      return x.id === id;
    })[0] || list[0] || null;
  }
  function activePlaylistId(profileId) {
    var p2 = activePlaylist(profileId);
    return p2 ? p2.id : null;
  }
  function setPlaylist(profileId, playlistId) {
    set("playlist@" + profileId, playlistId);
  }
  function savePlaylist(p2) {
    var list = playlists();
    if (!p2.id) {
      var n = 1;
      while (list.some(function (x) {
        return x.id === "s" + n;
      })) n++;
      p2.id = "s" + n;
    }
    var found = false;
    list = list.map(function (x) {
      if (x.id !== p2.id) return x;
      found = true;
      return p2;
    });
    if (!found) list.push(p2);
    set("playlists", list);
    return p2.id;
  }
  function deletePlaylist(id) {
    profiles().forEach(function (pr) {
      var cur = activePlaylistId(pr.id);
      set("playlist@" + pr.id, cur === id ? null : cur);
      PER_PROFILE.forEach(function (k) {
        set(k + "@" + pr.id + suffix(id), null);
      });
    });
    set("playlistSettings@" + id, null);
    set("playlists", playlists().filter(function (x) {
      return x.id !== id;
    }));
  }
  function host(url) {
    return String(url || "").replace(/^https?:\/\//i, "").replace(/[/:?].*$/, "");
  }
  function playlistName(p2) {
    if (!p2) return "";
    return p2.name || host(p2.source.server || p2.source.m3uUrl) || "IPTV";
  }
  function playlistInfo(p2) {
    var s = p2.source;
    return s.type === "xtream" ? "Xtream · " + host(s.server) + " · " + s.username : "M3U · " + host(s.m3uUrl);
  }
  function saveProfile(p2) {
    var list = profiles();
    var found = false;
    list = list.map(function (x) {
      if (x.id === p2.id) {
        found = true;
        return p2;
      }
      return x;
    });
    if (!found) list.push(p2);
    set("profiles", list);
  }
  function newProfile(name, lang) {
    var list = profiles();
    var n = 1;
    while (list.some(function (x) {
      return x.id === "p" + n;
    })) n++;
    return {
      id: "p" + n,
      name: name || "",
      lang: lang || "pl",
      color: COLORS[(n - 1) % COLORS.length]
    };
  }
  function deleteProfile(id) {
    var list = profiles().filter(function (x) {
      return x.id !== id;
    });
    if (!list.length) return false;
    set("profiles", list);
    PER_PROFILE.forEach(function (k) {
      set(k + "@" + id, null);
      playlists().forEach(function (pl) {
        set(k + "@" + id + suffix(pl.id), null);
      });
    });
    set("playlist@" + id, null);
    if (get("activeProfile", null) === id) set("activeProfile", list[0].id);
    return true;
  }
  function setActive(id) {
    set("activeProfile", id);
  }
  function chosenThisSession() {
    try {
      return sessionStorage.getItem(PREFIX + "profileChosen") === "1";
    } catch (e) {
      return false;
    }
  }
  function markChosen(v) {
    try {
      if (v) sessionStorage.setItem(PREFIX + "profileChosen", "1");else sessionStorage.removeItem(PREFIX + "profileChosen");
    } catch (e) {}
  }

  // src/i18n/en.js
  var en_default = {
    "Serwer nie odpowiada jak panel Xtream. Sprawdź adres.": "The server doesn't respond like an Xtream panel. Check the address.",
    "Nieprawidłowy login lub hasło.": "Incorrect username or password.",
    "Bez nazwy": "Untitled",
    "Kanał {n}": "Channel {n}",
    "Film {n}": "Movie {n}",
    "Serial {n}": "Series {n}",
    "Odcinek {n}": "Episode {n}",
    "Inne": "Other",
    "Pod tym linkiem nie ma playlisty M3U.": "There is no M3U playlist at this link.",
    "Anuluj": "Cancel",
    "Ustawienia": "Settings",
    "Sezon {n}": "Season {n}",
    "Profil {n}": "Profile {n}",
    "Spróbuj ponownie": "Try again",
    "Wczytywanie kanałów, filmów i seriali…": "Loading channels, movies and series…",
    "Zamknąć MojaTV?": "Close MojaTV?",
    "Zamknij": "Close",
    "Łączenie…": "Connecting…",
    "Teraz gra": "Now playing",
    "Pauza": "Paused",
    "Błąd odtwarzania": "Playback error",
    "⏯ pauza · ⏹ stop": "⏯ pause · ⏹ stop",
    "Kanały": "Channels",
    "Transmisja została przerwana.": "The stream was interrupted.",
    "Brak połączenia z serwerem albo serwer odrzucił połączenie (np. limit urządzeń).": "No connection to the server, or the server refused the connection (e.g. device limit).",
    "Telewizor nie obsługuje formatu tego materiału.": "The TV doesn't support this video format.",
    "Nie udało się odtworzyć tego materiału.": "This video couldn't be played.",
    "Nie udało się odtworzyć ({code}).": "Playback failed ({code}).",
    "nieznany błąd": "unknown error",
    "Następny kanał": "Next channel",
    "Następny": "Next",
    "Wyjdź": "Exit",
    "Dodano do ulubionych": "Added to favourites",
    "Usunięto z ulubionych": "Removed from favourites",
    "Brak kanału o numerze {n}": "No channel number {n}",
    "▲▼ zmiana kanału · ◀▶ lista kanałów · cyfry: numer · czerwony: ulubione": "▲▼ change channel · ◀▶ channel list · digits: number · red: favourite",
    "◀▶ przewijanie 10 s · ⏪⏩ 1 min · OK pauza · czerwony: ulubione": "◀▶ skip 10 s · ⏪⏩ 1 min · OK pause · red: favourite",
    "Następnie": "Next",
    "Uzupełnij adres serwera i login.": "Enter the server address and username.",
    "Podaj pełny link do playlisty (http…).": "Enter the full playlist link (http…).",
    "Playlista jest pusta.": "The playlist is empty.",
    "Wystąpił nieznany błąd.": "An unknown error occurred.",
    "Brak połączenia z serwerem": "No connection to the server",
    "Nie można połączyć się z serwerem. Sprawdź adres (http/https, port) i internet.": "Can't connect to the server. Check the address (http/https, port) and your internet connection.",
    "Serwer odpowiada, ale nie przyjmuje logowania pod tym adresem{code}. Sprawdź dane i adres serwera albo użyj linku M3U.": "The server responds but doesn't accept sign-in at this address{code}. Check your details and the server address, or use an M3U link.",
    "Wszystkie": "All",
    "Więcej (+{n})": "More (+{n})",
    "Więcej…": "More…",
    "Języki": "Languages",
    "Playlista jeszcze się wczytuje…": "The playlist is still loading…",
    "Języki i kategorie": "Languages and categories",
    "Pokazuj języki": "Show languages",
    "OK zaznacza lub odznacza język. Gdy nic nie jest zaznaczone, widać wszystko.": "OK selects or clears a language. When nothing is selected, everything is shown.",
    "Język kategorii": "Category language",
    "Gdy kategoria ma zły język (albo żaden), wybierz ją i naciskaj OK: Automatycznie → Arabski → Polski → Bez oznaczenia.": "If a category has the wrong language (or none), select it and press OK to cycle: Automatic → Arabic → Polish → Untagged.",
    "Filmy, seriale i kanały bez własnego oznaczenia w nazwie dostają język swojej kategorii.": "Movies, series and channels without their own language tag get the language of their category.",
    "nie rozpoznano języka": "language not recognised",
    "auto": "auto",
    "Ulubione": "Favourites",
    "Ostatnio oglądane": "Recently watched",
    "Wszystkie kanały": "All channels",
    "Brak ulubionych kanałów.": "No favourite channels.",
    "Na liście kanałów naciśnij czerwony przycisk, żeby dodać.": "Press the red button on the channel list to add one.",
    "Brak kanałów.": "No channels.",
    "Wczytywanie programu…": "Loading TV guide…",
    "Program TV dostępny przy logowaniu Xtream.": "The TV guide is available with Xtream sign-in.",
    "OK – oglądaj · czerwony – ulubione": "OK – watch · red – favourite",
    "Brak programu dla tego kanału.": "No TV guide for this channel.",
    "Tej pozycji nie ma już w playliście": "This item is no longer in the playlist",
    "Kontynuuj oglądanie": "Continue watching",
    "Pozostało {time}": "{time} left",
    "Ulubione kanały": "Favourite channels",
    "Radio": "Radio",
    "Ulubione filmy i seriale": "Favourite movies and series",
    "Ulubione stacje radiowe": "Favourite radio stations",
    "Witaj w MojaTV": "Welcome to MojaTV",
    "Tu pojawią się ulubione kanały, ostatnio oglądane i „kontynuuj oglądanie”.": "Your favourite channels, recently watched and “continue watching” will appear here.",
    "Czerwony przycisk na pilocie dodaje do ulubionych.": "The red button on the remote adds to favourites.",
    "Telewizja": "Live TV",
    "Filmy": "Movies",
    "Seriale": "Series",
    "Szukaj stacji…": "Search stations…",
    "Z Twojej playlisty": "From your playlist",
    "Brak stacji.": "No stations.",
    "Nie udało się pobrać listy stacji.": "Couldn't load the station list.",
    "Brak ulubionych stacji. Czerwony przycisk dodaje do ulubionych.": "No favourite stations. The red button adds to favourites.",
    "Szukaj kanałów, filmów i seriali…": "Search channels, movies and series…",
    "Wpisz co najmniej 2 znaki (OK otwiera klawiaturę).": "Type at least 2 characters (OK opens the keyboard).",
    "Nic nie znaleziono.": "Nothing found.",
    "Seriale i show": "Series and shows",
    "Źródło": "Source",
    "Playlista M3U": "M3U playlist",
    "Adres": "Address",
    "Status konta": "Account status",
    "Ważne do": "Valid until",
    "Połączenia": "Connections",
    "Zawartość": "Content",
    "{live} kanałów · {movies} filmów · {series} seriali": "{live} channels · {movies} movies · {series} series",
    "MojaTV dla Samsung TV · odtwarza Twoje własne playlisty": "MojaTV for Samsung TV · plays your own playlists",
    "Profil": "Profile",
    "Odśwież playlistę": "Refresh playlist",
    "Odświeżam playlistę…": "Refreshing playlist…",
    "Format kanałów na żywo": "Live channel format",
    "Ukryj treści dla dorosłych": "Hide adult content",
    "Tak": "Yes",
    "Nie": "No",
    "Kategorie w zakładce Show": "Categories in the Show tab",
    "Wyczyść historię oglądania": "Clear watch history",
    "Historia wyczyszczona": "History cleared",
    "Zmień źródło (wyloguj)": "Change source (sign out)",
    "Zmienić źródło?": "Change source?",
    "Wylogujesz się z obecnej playlisty. Ulubione i historia zostaną zachowane.": "You'll be signed out of the current playlist. Favourites and history will be kept.",
    "Zmień": "Change",
    "TV": "TV",
    "Kategorie Show": "Show categories",
    "Wybierz automatycznie": "Choose automatically",
    "Wybór ręczny. OK zaznacza lub odznacza kategorię.": "Manual selection. OK selects or clears a category.",
    "Tryb automatyczny: zaznaczone są kategorie rozpoznane po nazwie. Zmiana dowolnej pozycji przełącza na wybór ręczny.": "Automatic mode: categories recognised by name are selected. Changing any item switches to manual selection.",
    "Dodaj swoją playlistę IPTV": "Add your IPTV playlist",
    "Telefonem (kod QR)": "With phone (QR code)",
    "Na telefonie otwórz <b>MojaTV → Ustawienia → Wyślij profil na telewizor</b>.": "On your phone open <b>MojaTV → Ustawienia → Wyślij profil na telewizor</b> (Settings → Send profile to TV).",
    "Wybierz profil i dotknij <b>Zeskanuj kod QR z telewizora</b>.": "Choose a profile and tap <b>Zeskanuj kod QR z telewizora</b> (Scan QR code from TV).",
    "Skieruj aparat na ten kod. Telewizor sam znajdzie telefon w sieci Wi‑Fi.": "Point the camera at this code. The TV will find your phone on the Wi‑Fi network.",
    "Adres serwera, np. http://serwer.com:8080": "Server address, e.g. http://server.com:8080",
    "Nazwa użytkownika": "Username",
    "Hasło": "Password",
    "Link do playlisty M3U (http://…)": "M3U playlist link (http://…)",
    "OK otwiera klawiaturę telewizora. Możesz też wpisać dane wcześniej w pliku js/defaults.js przed instalacją.": "OK opens the TV keyboard. You can also enter your details in js/defaults.js before installing.",
    "Zaloguj": "Sign in",
    "Odebrano profil {name} z telefonu. Wczytywanie kanałów…": "Received profile {name} from your phone. Loading channels…",
    "Nie udało się zalogować.": "Sign-in failed.",
    "Wciąż szukam telefonu… Sprawdź, czy telefon jest w tej samej sieci Wi‑Fi co telewizor{net} i czy ekran „Wyślij profil na telewizor” jest otwarty.": "Still looking for your phone… Make sure it's on the same Wi‑Fi network as the TV{net} and that the “Wyślij profil na telewizor” screen is open.",
    "Czekam na telefon… (adres telewizora: {ip})": "Waiting for your phone… (TV address: {ip})",
    "Czekam na telefon… Nie znam adresu telewizora, szukanie może potrwać dłużej.": "Waiting for your phone… The TV's address is unknown, so searching may take longer.",
    "Wczytywanie…": "Loading…",
    "Zarządzaj profilami": "Manage profiles",
    "Kto ogląda?": "Who's watching?",
    "Gotowe": "Done",
    "Dodaj profil": "Add profile",
    "Nowy profil": "New profile",
    "Edytuj profil": "Edit profile",
    "Nazwa profilu": "Profile name",
    "Język aplikacji": "App language",
    "Zapisz": "Save",
    "Usuń profil": "Delete profile",
    "Usunąć profil {name}?": "Delete profile {name}?",
    "Ulubione i historia tego profilu zostaną usunięte.": "This profile's favourites and history will be deleted.",
    "Usuń": "Delete",
    "Wszystkie filmy": "All movies",
    "Brak ulubionych filmów.": "No favourite movies.",
    "Brak filmów.": "No movies.",
    "Wszystkie seriale": "All series",
    "Brak ulubionych seriali.": "No favourite series.",
    "Brak seriali.": "No series.",
    "Nie znaleziono automatycznie kategorii z programami typu show.": "No show categories were found automatically.",
    "Wybierz je z listy kategorii Twojej playlisty.": "Choose them from your playlist's category list.",
    "Wybierz kategorie Show": "Choose Show categories",
    "filmy": "movies",
    "Zmień kategorie…": "Change categories…",
    "Brak pozycji w tej kategorii.": "No items in this category.",
    "W ulubionych": "In favourites",
    "Dodaj do ulubionych": "Add to favourites",
    "Wznów od {time}": "Resume from {time}",
    "Odtwórz": "Play",
    "Od początku": "From the beginning",
    "Reżyseria:": "Director:",
    "Obsada:": "Cast:",
    "Brak odcinków.": "No episodes.",
    "Nie udało się pobrać odcinków.": "Couldn't load episodes.",
    "Kontynuuj S{s}E{e}": "Continue S{s}E{e}",
    "Następny: S{s}E{e}": "Next: S{s}E{e}",
    "Serwer zwrócił błąd HTTP {n}": "The server returned HTTP error {n}",
    "Serwer nie odpowiada (przekroczony czas)": "The server isn't responding (timed out)",
    "Nieprawidłowa odpowiedź serwera": "Invalid server response",
    "{h} godz. {m} min": "{h} h {m} min",
    "{m} min": "{m} min",
    "Start": "Home",
    "Show": "Show",
    "Szukaj": "Search",
    "Polska": "Poland",
    "Oman": "Oman",
    "Egipt": "Egypt",
    "ZEA": "UAE",
    "Wlk. Brytania": "UK",
    "USA": "USA",
    "Niemcy": "Germany",
    "Arabski": "Arabic",
    "Polski": "Polish",
    "Angielski": "English",
    "Niemiecki": "German",
    "Francuski": "French",
    "Hiszpański": "Spanish",
    "Włoski": "Italian",
    "Turecki": "Turkish",
    "Rosyjski": "Russian",
    "Ukraiński": "Ukrainian",
    "Niderlandzki": "Dutch",
    "Portugalski": "Portuguese",
    "Indyjskie": "Indian",
    "Perski": "Persian",
    "Kurdyjski": "Kurdish",
    "Urdu": "Urdu",
    "Albański": "Albanian",
    "Grecki": "Greek",
    "Rumuński": "Romanian",
    "Bułgarski": "Bulgarian",
    "Bałkańskie (ex-YU)": "Balkan (ex-YU)",
    "Węgierski": "Hungarian",
    "Czeski": "Czech",
    "Słowacki": "Slovak",
    "Szwedzki": "Swedish",
    "Norweski": "Norwegian",
    "Duński": "Danish",
    "Fiński": "Finnish",
    "Hebrajski": "Hebrew",
    "Chiński": "Chinese",
    "Japoński": "Japanese",
    "Koreański": "Korean",
    "Filipińskie": "Filipino",
    "Afrykańskie": "African",
    "Latynoskie": "Latin American",
    "Bez oznaczenia": "Untagged",
    "Awatar": "Avatar",
    "Litera": "Letter",
    "Rybka": "Fish",
    "Rekin": "Shark",
    "Ośmiornica": "Octopus",
    "Krab": "Crab",
    "Żółwik": "Turtle",
    "Wieloryb": "Whale",
    "Rozdymka": "Pufferfish",
    "Meduza": "Jellyfish",
    "Robot": "Robot",
    "Potworek": "Monster",
    "Kosmita": "Alien",
    "Kotek": "Kitty",
    "Duszek": "Ghost",
    "Dinozaur": "Dinosaur",
    "Żabka": "Frog",
    "Sówka": "Owl",
    // odtwarzacz, wyszukiwarki w sekcjach, RDS
    "Poprzedni kanał": "Previous channel",
    "Poprzedni": "Previous",
    "Cofnij 10 s": "Back 10 s",
    "Dalej 10 s": "Forward 10 s",
    "Odcinki": "Episodes",
    "Dźwięk": "Audio",
    "Napisy": "Subtitles",
    "Cały ekran": "Full screen",
    "Dopasowany": "Fit",
    "Napisy {n}": "Subtitles {n}",
    "Ścieżka {n}": "Track {n}",
    "Wyłączone": "Off",
    "Telewizor nie pozwolił zmienić tej ścieżki.": "The TV did not allow changing this track.",
    "Szukaj we wszystkich kanałach…": "Search all channels…",
    "Szukaj w: {name}": "Search in: {name}",
    "Wybierz stację i naciśnij OK. Tutaj zobaczysz tytuł utworu.": "Choose a station and press OK. The song title will appear here.",
    "Teraz grają": "Now playing",
    "Stop": "Stop",
    "Na żywo": "Live",
    "Szukaj we wszystkich filmach…": "Search all movies…",
    "Szukaj we wszystkich serialach…": "Search all series…",
    "Szukaj w programach show…": "Search shows…",
    // playlisty i jakość
    "Najwyższa dostępna": "Highest available",
    "Do Full HD (bez 4K i RAW)": "Up to Full HD (no 4K or RAW)",
    "Do HD": "Up to HD",
    "Oszczędna (SD)": "Data saver (SD)",
    "Jakość kanałów na żywo": "Live channel quality",
    "Łącz wersje kanału (4K, FHD, HD…)": "Group channel versions (4K, FHD, HD…)",
    "Playlisty": "Playlists",
    "Zmień dane playlisty": "Change playlist details",
    "Dodaj kolejną playlistę": "Add another playlist",
    "Nazwa playlisty, np. Dom albo Sport (opcjonalnie)": "Playlist name, e.g. Home or Sport (optional)",
    "Zapisz playlistę": "Save playlist",
    "Wybierz playlistę dla tego profilu": "Choose a playlist for this profile",
    "Edytuj": "Edit",
    "Dodaj playlistę": "Add playlist",
    "Zmień profil": "Switch profile",
    "Edytuj playlistę": "Edit playlist",
    "Zmień dane logowania": "Change login details",
    "Usunąć playlistę {name}?": "Delete playlist {name}?",
    "Znikną też ulubione i historia zapisane dla tej playlisty we wszystkich profilach.": "Favourites and history saved for this playlist in all profiles will also be removed.",
    "Playlista": "Playlist",
    "Jakość": "Quality",
    "Automatycznie": "Automatic",
    "Standard": "Standard",
    "teraz": "now",
    "Kanał się zacina? Naciśnij OK i wybierz niższą jakość.": "Channel stuttering? Press OK and choose a lower quality.",
    "Ta wersja nie działa. Włączam: {q}": "This version isn't working. Switching to: {q}",
    "Napraw obraz": "Fix picture",
    "Obraz stanął — naprawiam…": "Picture froze — fixing…",
    "Film się nie wczytuje. Spróbuj ponownie za chwilę.": "The movie isn't loading. Try again in a moment.",
    "Ten kanał teraz nie działa — to problem strumienia u dostawcy.": "This channel isn't working right now — it's a problem with the provider's stream.",
    "Ta playlista nie ma programu TV.": "This playlist has no TV guide.",
    "Islandzki": "Icelandic",
    "Chorwacki": "Croatian",
    "Serbski": "Serbian",
    "Bośniacki": "Bosnian",
    "Słoweński": "Slovenian",
    "Macedoński": "Macedonian",
    "Litewski": "Lithuanian",
    "Łotewski": "Latvian",
    "Estoński": "Estonian",
    "Kataloński": "Catalan",
    "Baskijski": "Basque",
    "Galicyjski": "Galician",
    "Hindi": "Hindi",
    "Bengalski": "Bengali",
    "Tamilski": "Tamil",
    "Telugu": "Telugu",
    "Malajalam": "Malayalam",
    "Tajski": "Thai",
    "Wietnamski": "Vietnamese",
    "Indonezyjski": "Indonesian",
    "Malajski": "Malay",
    "Filipiński": "Filipino",
    "Gruziński": "Georgian",
    "Ormiański": "Armenian",
    "Azerski": "Azerbaijani",
    "Łaciński": "Latin",
    "Jakość: {q}": "Quality: {q}",
    "język nieoznaczony": "language not marked",
    "wymuszone": "forced",
    "Dostawca ma ten film tylko w tej wersji.": "Your provider has this movie only in this version."
  };

  // src/i18n/ar.js
  var ar_default = {
    "Serwer nie odpowiada jak panel Xtream. Sprawdź adres.": "الخادم لا يستجيب كلوحة Xtream. تحقّق من العنوان.",
    "Nieprawidłowy login lub hasło.": "اسم المستخدم أو كلمة المرور غير صحيحة.",
    "Bez nazwy": "بدون اسم",
    "Kanał {n}": "قناة {n}",
    "Film {n}": "فيلم {n}",
    "Serial {n}": "مسلسل {n}",
    "Odcinek {n}": "الحلقة {n}",
    "Inne": "أخرى",
    "Pod tym linkiem nie ma playlisty M3U.": "لا توجد قائمة تشغيل M3U في هذا الرابط.",
    "Anuluj": "إلغاء",
    "Ustawienia": "الإعدادات",
    "Sezon {n}": "الموسم {n}",
    "Profil {n}": "الملف {n}",
    "Spróbuj ponownie": "حاول مرة أخرى",
    "Wczytywanie kanałów, filmów i seriali…": "جارٍ تحميل القنوات والأفلام والمسلسلات…",
    "Zamknąć MojaTV?": "إغلاق MojaTV؟",
    "Zamknij": "إغلاق",
    "Łączenie…": "جارٍ الاتصال…",
    "Teraz gra": "يُبثّ الآن",
    "Pauza": "متوقف مؤقتًا",
    "Błąd odtwarzania": "خطأ في التشغيل",
    "⏯ pauza · ⏹ stop": "⏯ إيقاف مؤقت · ⏹ إيقاف",
    "Kanały": "القنوات",
    "Transmisja została przerwana.": "انقطع البث.",
    "Brak połączenia z serwerem albo serwer odrzucił połączenie (np. limit urządzeń).": "لا يوجد اتصال بالخادم، أو رفض الخادم الاتصال (مثل تجاوز حدّ الأجهزة).",
    "Telewizor nie obsługuje formatu tego materiału.": "التلفاز لا يدعم صيغة هذا المحتوى.",
    "Nie udało się odtworzyć tego materiału.": "تعذّر تشغيل هذا المحتوى.",
    "Nie udało się odtworzyć ({code}).": "تعذّر التشغيل ({code}).",
    "nieznany błąd": "خطأ غير معروف",
    "Następny kanał": "القناة التالية",
    "Następny": "التالي",
    "Wyjdź": "خروج",
    "Dodano do ulubionych": "أُضيف إلى المفضلة",
    "Usunięto z ulubionych": "أُزيل من المفضلة",
    "Brak kanału o numerze {n}": "لا توجد قناة بالرقم {n}",
    "▲▼ zmiana kanału · ◀▶ lista kanałów · cyfry: numer · czerwony: ulubione": "▲▼ تغيير القناة · ◀▶ قائمة القنوات · الأرقام: رقم القناة · الأحمر: المفضلة",
    "◀▶ przewijanie 10 s · ⏪⏩ 1 min · OK pauza · czerwony: ulubione": "◀▶ تقديم/ترجيع 10 ث · ⏪⏩ دقيقة · OK إيقاف مؤقت · الأحمر: المفضلة",
    "Następnie": "التالي",
    "Uzupełnij adres serwera i login.": "أدخل عنوان الخادم واسم المستخدم.",
    "Podaj pełny link do playlisty (http…).": "أدخل الرابط الكامل لقائمة التشغيل (http…).",
    "Playlista jest pusta.": "قائمة التشغيل فارغة.",
    "Wystąpił nieznany błąd.": "حدث خطأ غير معروف.",
    "Brak połączenia z serwerem": "لا يوجد اتصال بالخادم",
    "Nie można połączyć się z serwerem. Sprawdź adres (http/https, port) i internet.": "تعذّر الاتصال بالخادم. تحقّق من العنوان (http/https، المنفذ) ومن الإنترنت.",
    "Serwer odpowiada, ale nie przyjmuje logowania pod tym adresem{code}. Sprawdź dane i adres serwera albo użyj linku M3U.": "الخادم يستجيب لكنه لا يقبل تسجيل الدخول على هذا العنوان{code}. تحقّق من البيانات وعنوان الخادم أو استخدم رابط M3U.",
    "Wszystkie": "الكل",
    "Więcej (+{n})": "المزيد (+{n})",
    "Więcej…": "المزيد…",
    "Języki": "اللغات",
    "Playlista jeszcze się wczytuje…": "قائمة التشغيل ما زالت قيد التحميل…",
    "Języki i kategorie": "اللغات والفئات",
    "Pokazuj języki": "اللغات المعروضة",
    "OK zaznacza lub odznacza język. Gdy nic nie jest zaznaczone, widać wszystko.": "زر OK يحدّد اللغة أو يلغي تحديدها. عند عدم تحديد أي لغة يُعرض كل شيء.",
    "Język kategorii": "لغة الفئة",
    "Gdy kategoria ma zły język (albo żaden), wybierz ją i naciskaj OK: Automatycznie → Arabski → Polski → Bez oznaczenia.": "إذا كانت لغة الفئة خاطئة (أو غير محددة)، اخترها واضغط OK للتبديل: تلقائي ← العربية ← البولندية ← بدون تصنيف.",
    "Filmy, seriale i kanały bez własnego oznaczenia w nazwie dostają język swojej kategorii.": "الأفلام والمسلسلات والقنوات التي لا تحمل وسم لغة في اسمها تأخذ لغة فئتها.",
    "nie rozpoznano języka": "لم يتم التعرّف على اللغة",
    "auto": "تلقائي",
    "Ulubione": "المفضلة",
    "Ostatnio oglądane": "شوهد مؤخرًا",
    "Wszystkie kanały": "كل القنوات",
    "Brak ulubionych kanałów.": "لا توجد قنوات مفضلة.",
    "Na liście kanałów naciśnij czerwony przycisk, żeby dodać.": "اضغط الزر الأحمر في قائمة القنوات لإضافة قناة.",
    "Brak kanałów.": "لا توجد قنوات.",
    "Wczytywanie programu…": "جارٍ تحميل دليل البرامج…",
    "Program TV dostępny przy logowaniu Xtream.": "دليل البرامج متاح عند تسجيل الدخول عبر Xtream.",
    "OK – oglądaj · czerwony – ulubione": "OK – مشاهدة · الأحمر – المفضلة",
    "Brak programu dla tego kanału.": "لا يوجد دليل برامج لهذه القناة.",
    "Tej pozycji nie ma już w playliście": "لم يعد هذا العنصر موجودًا في قائمة التشغيل",
    "Kontynuuj oglądanie": "متابعة المشاهدة",
    "Pozostało {time}": "متبقٍّ {time}",
    "Ulubione kanały": "القنوات المفضلة",
    "Radio": "الراديو",
    "Ulubione filmy i seriale": "الأفلام والمسلسلات المفضلة",
    "Ulubione stacje radiowe": "محطات الراديو المفضلة",
    "Witaj w MojaTV": "مرحبًا بك في MojaTV",
    "Tu pojawią się ulubione kanały, ostatnio oglądane i „kontynuuj oglądanie”.": "ستظهر هنا القنوات المفضلة وما شوهد مؤخرًا و«متابعة المشاهدة».",
    "Czerwony przycisk na pilocie dodaje do ulubionych.": "الزر الأحمر في جهاز التحكم يضيف إلى المفضلة.",
    "Telewizja": "التلفزيون",
    "Filmy": "الأفلام",
    "Seriale": "المسلسلات",
    "Szukaj stacji…": "ابحث عن محطة…",
    "Z Twojej playlisty": "من قائمة التشغيل",
    "Brak stacji.": "لا توجد محطات.",
    "Nie udało się pobrać listy stacji.": "تعذّر تحميل قائمة المحطات.",
    "Brak ulubionych stacji. Czerwony przycisk dodaje do ulubionych.": "لا توجد محطات مفضلة. الزر الأحمر يضيف إلى المفضلة.",
    "Szukaj kanałów, filmów i seriali…": "ابحث عن قنوات وأفلام ومسلسلات…",
    "Wpisz co najmniej 2 znaki (OK otwiera klawiaturę).": "اكتب حرفين على الأقل (زر OK يفتح لوحة المفاتيح).",
    "Nic nie znaleziono.": "لم يتم العثور على نتائج.",
    "Seriale i show": "المسلسلات والبرامج",
    "Źródło": "المصدر",
    "Playlista M3U": "قائمة تشغيل M3U",
    "Adres": "العنوان",
    "Status konta": "حالة الحساب",
    "Ważne do": "صالح حتى",
    "Połączenia": "الاتصالات",
    "Zawartość": "المحتوى",
    "{live} kanałów · {movies} filmów · {series} seriali": "{live} قناة · {movies} فيلم · {series} مسلسل",
    "MojaTV dla Samsung TV · odtwarza Twoje własne playlisty": "MojaTV لتلفاز Samsung · يشغّل قوائم التشغيل الخاصة بك",
    "Profil": "الملف الشخصي",
    "Odśwież playlistę": "تحديث قائمة التشغيل",
    "Odświeżam playlistę…": "جارٍ تحديث قائمة التشغيل…",
    "Format kanałów na żywo": "صيغة البث المباشر",
    "Ukryj treści dla dorosłych": "إخفاء محتوى البالغين",
    "Tak": "نعم",
    "Nie": "لا",
    "Kategorie w zakładce Show": "فئات تبويب البرامج",
    "Wyczyść historię oglądania": "مسح سجل المشاهدة",
    "Historia wyczyszczona": "تم مسح السجل",
    "Zmień źródło (wyloguj)": "تغيير المصدر (تسجيل الخروج)",
    "Zmienić źródło?": "تغيير المصدر؟",
    "Wylogujesz się z obecnej playlisty. Ulubione i historia zostaną zachowane.": "سيتم تسجيل خروجك من قائمة التشغيل الحالية. ستبقى المفضلة والسجل محفوظة.",
    "Zmień": "تغيير",
    "TV": "التلفزيون",
    "Kategorie Show": "فئات البرامج",
    "Wybierz automatycznie": "اختيار تلقائي",
    "Wybór ręczny. OK zaznacza lub odznacza kategorię.": "اختيار يدوي. زر OK يحدّد الفئة أو يلغي تحديدها.",
    "Tryb automatyczny: zaznaczone są kategorie rozpoznane po nazwie. Zmiana dowolnej pozycji przełącza na wybór ręczny.": "الوضع التلقائي: الفئات المحددة تم التعرّف عليها من أسمائها. تغيير أي عنصر ينقلك إلى الاختيار اليدوي.",
    "Dodaj swoją playlistę IPTV": "أضف قائمة تشغيل IPTV الخاصة بك",
    "Telefonem (kod QR)": "بالهاتف (رمز QR)",
    "Na telefonie otwórz <b>MojaTV → Ustawienia → Wyślij profil na telewizor</b>.": "على هاتفك افتح <b>MojaTV ← Ustawienia ← Wyślij profil na telewizor</b> (الإعدادات ← إرسال الملف إلى التلفاز).",
    "Wybierz profil i dotknij <b>Zeskanuj kod QR z telewizora</b>.": "اختر الملف واضغط <b>Zeskanuj kod QR z telewizora</b> (مسح رمز QR من التلفاز).",
    "Skieruj aparat na ten kod. Telewizor sam znajdzie telefon w sieci Wi‑Fi.": "وجّه الكاميرا نحو هذا الرمز. سيعثر التلفاز على هاتفك في شبكة Wi‑Fi تلقائيًا.",
    "Adres serwera, np. http://serwer.com:8080": "عنوان الخادم، مثل http://server.com:8080",
    "Nazwa użytkownika": "اسم المستخدم",
    "Hasło": "كلمة المرور",
    "Link do playlisty M3U (http://…)": "رابط قائمة تشغيل M3U (http://…)",
    "OK otwiera klawiaturę telewizora. Możesz też wpisać dane wcześniej w pliku js/defaults.js przed instalacją.": "زر OK يفتح لوحة مفاتيح التلفاز. يمكنك أيضًا إدخال البيانات مسبقًا في ملف js/defaults.js قبل التثبيت.",
    "Zaloguj": "تسجيل الدخول",
    "Odebrano profil {name} z telefonu. Wczytywanie kanałów…": "تم استلام الملف {name} من الهاتف. جارٍ تحميل القنوات…",
    "Nie udało się zalogować.": "تعذّر تسجيل الدخول.",
    "Wciąż szukam telefonu… Sprawdź, czy telefon jest w tej samej sieci Wi‑Fi co telewizor{net} i czy ekran „Wyślij profil na telewizor” jest otwarty.": "ما زلت أبحث عن الهاتف… تأكّد أن الهاتف على شبكة Wi‑Fi نفسها التي يتصل بها التلفاز{net} وأن شاشة «Wyślij profil na telewizor» مفتوحة.",
    "Czekam na telefon… (adres telewizora: {ip})": "بانتظار الهاتف… (عنوان التلفاز: {ip})",
    "Czekam na telefon… Nie znam adresu telewizora, szukanie może potrwać dłużej.": "بانتظار الهاتف… عنوان التلفاز غير معروف، لذا قد يستغرق البحث وقتًا أطول.",
    "Wczytywanie…": "جارٍ التحميل…",
    "Zarządzaj profilami": "إدارة الملفات الشخصية",
    "Kto ogląda?": "من يشاهد؟",
    "Gotowe": "تم",
    "Dodaj profil": "إضافة ملف",
    "Nowy profil": "ملف جديد",
    "Edytuj profil": "تعديل الملف",
    "Nazwa profilu": "اسم الملف",
    "Język aplikacji": "لغة التطبيق",
    "Zapisz": "حفظ",
    "Usuń profil": "حذف الملف",
    "Usunąć profil {name}?": "حذف الملف {name}؟",
    "Ulubione i historia tego profilu zostaną usunięte.": "سيتم حذف المفضلة والسجل الخاصين بهذا الملف.",
    "Usuń": "حذف",
    "Wszystkie filmy": "كل الأفلام",
    "Brak ulubionych filmów.": "لا توجد أفلام مفضلة.",
    "Brak filmów.": "لا توجد أفلام.",
    "Wszystkie seriale": "كل المسلسلات",
    "Brak ulubionych seriali.": "لا توجد مسلسلات مفضلة.",
    "Brak seriali.": "لا توجد مسلسلات.",
    "Nie znaleziono automatycznie kategorii z programami typu show.": "لم يتم العثور تلقائيًا على فئات البرامج.",
    "Wybierz je z listy kategorii Twojej playlisty.": "اخترها من قائمة فئات قائمة التشغيل.",
    "Wybierz kategorie Show": "اختر فئات البرامج",
    "filmy": "أفلام",
    "Zmień kategorie…": "تغيير الفئات…",
    "Brak pozycji w tej kategorii.": "لا توجد عناصر في هذه الفئة.",
    "W ulubionych": "في المفضلة",
    "Dodaj do ulubionych": "إضافة إلى المفضلة",
    "Wznów od {time}": "استئناف من {time}",
    "Odtwórz": "تشغيل",
    "Od początku": "من البداية",
    "Reżyseria:": "إخراج:",
    "Obsada:": "طاقم التمثيل:",
    "Brak odcinków.": "لا توجد حلقات.",
    "Nie udało się pobrać odcinków.": "تعذّر تحميل الحلقات.",
    "Kontynuuj S{s}E{e}": "متابعة S{s}E{e}",
    "Następny: S{s}E{e}": "التالي: S{s}E{e}",
    "Serwer zwrócił błąd HTTP {n}": "أعاد الخادم خطأ HTTP {n}",
    "Serwer nie odpowiada (przekroczony czas)": "الخادم لا يستجيب (انتهت المهلة)",
    "Nieprawidłowa odpowiedź serwera": "استجابة غير صالحة من الخادم",
    "{h} godz. {m} min": "{h} س {m} د",
    "{m} min": "{m} د",
    "Start": "الرئيسية",
    "Show": "البرامج",
    "Szukaj": "بحث",
    "Polska": "بولندا",
    "Oman": "عُمان",
    "Egipt": "مصر",
    "ZEA": "الإمارات",
    "Wlk. Brytania": "بريطانيا",
    "USA": "أمريكا",
    "Niemcy": "ألمانيا",
    "Arabski": "العربية",
    "Polski": "البولندية",
    "Angielski": "الإنجليزية",
    "Niemiecki": "الألمانية",
    "Francuski": "الفرنسية",
    "Hiszpański": "الإسبانية",
    "Włoski": "الإيطالية",
    "Turecki": "التركية",
    "Rosyjski": "الروسية",
    "Ukraiński": "الأوكرانية",
    "Niderlandzki": "الهولندية",
    "Portugalski": "البرتغالية",
    "Indyjskie": "الهندية",
    "Perski": "الفارسية",
    "Kurdyjski": "الكردية",
    "Urdu": "الأردية",
    "Albański": "الألبانية",
    "Grecki": "اليونانية",
    "Rumuński": "الرومانية",
    "Bułgarski": "البلغارية",
    "Bałkańskie (ex-YU)": "البلقانية (يوغوسلافيا السابقة)",
    "Węgierski": "المجرية",
    "Czeski": "التشيكية",
    "Słowacki": "السلوفاكية",
    "Szwedzki": "السويدية",
    "Norweski": "النرويجية",
    "Duński": "الدنماركية",
    "Fiński": "الفنلندية",
    "Hebrajski": "العبرية",
    "Chiński": "الصينية",
    "Japoński": "اليابانية",
    "Koreański": "الكورية",
    "Filipińskie": "الفلبينية",
    "Afrykańskie": "الأفريقية",
    "Latynoskie": "اللاتينية",
    "Bez oznaczenia": "بدون تصنيف",
    "Awatar": "الصورة الرمزية",
    "Litera": "حرف",
    "Rybka": "سمكة",
    "Rekin": "قرش",
    "Ośmiornica": "أخطبوط",
    "Krab": "سلطعون",
    "Żółwik": "سلحفاة",
    "Wieloryb": "حوت",
    "Rozdymka": "سمكة منتفخة",
    "Meduza": "قنديل البحر",
    "Robot": "روبوت",
    "Potworek": "وحش صغير",
    "Kosmita": "كائن فضائي",
    "Kotek": "قطة",
    "Duszek": "شبح لطيف",
    "Dinozaur": "ديناصور",
    "Żabka": "ضفدع",
    "Sówka": "بومة",
    // odtwarzacz, wyszukiwarki w sekcjach, RDS
    "Poprzedni kanał": "القناة السابقة",
    "Poprzedni": "السابق",
    "Cofnij 10 s": "رجوع 10 ث",
    "Dalej 10 s": "تقديم 10 ث",
    "Odcinki": "الحلقات",
    "Dźwięk": "الصوت",
    "Napisy": "الترجمة",
    "Cały ekran": "ملء الشاشة",
    "Dopasowany": "ملائم",
    "Napisy {n}": "ترجمة {n}",
    "Ścieżka {n}": "مسار {n}",
    "Wyłączone": "إيقاف",
    "Telewizor nie pozwolił zmienić tej ścieżki.": "لم يسمح التلفزيون بتغيير هذا المسار.",
    "Szukaj we wszystkich kanałach…": "ابحث في كل القنوات…",
    "Szukaj w: {name}": "ابحث في: {name}",
    "Wybierz stację i naciśnij OK. Tutaj zobaczysz tytuł utworu.": "اختر محطة واضغط OK. سيظهر اسم الأغنية هنا.",
    "Teraz grają": "يُعزف الآن",
    "Stop": "إيقاف",
    "Na żywo": "مباشر",
    "Szukaj we wszystkich filmach…": "ابحث في كل الأفلام…",
    "Szukaj we wszystkich serialach…": "ابحث في كل المسلسلات…",
    "Szukaj w programach show…": "ابحث في البرامج…",
    // playlisty i jakość
    "Najwyższa dostępna": "أعلى جودة متاحة",
    "Do Full HD (bez 4K i RAW)": "حتى Full HD (بدون 4K وRAW)",
    "Do HD": "حتى HD",
    "Oszczędna (SD)": "موفّرة (SD)",
    "Jakość kanałów na żywo": "جودة القنوات المباشرة",
    "Łącz wersje kanału (4K, FHD, HD…)": "دمج نسخ القناة (4K، FHD، HD…)",
    "Playlisty": "قوائم التشغيل",
    "Zmień dane playlisty": "تغيير بيانات القائمة",
    "Dodaj kolejną playlistę": "أضف قائمة أخرى",
    "Nazwa playlisty, np. Dom albo Sport (opcjonalnie)": "اسم القائمة، مثل المنزل أو الرياضة (اختياري)",
    "Zapisz playlistę": "حفظ القائمة",
    "Wybierz playlistę dla tego profilu": "اختر قائمة لهذا الملف",
    "Edytuj": "تعديل",
    "Dodaj playlistę": "إضافة قائمة",
    "Zmień profil": "تبديل الملف",
    "Edytuj playlistę": "تعديل القائمة",
    "Zmień dane logowania": "تغيير بيانات الدخول",
    "Usunąć playlistę {name}?": "حذف القائمة {name}؟",
    "Znikną też ulubione i historia zapisane dla tej playlisty we wszystkich profilach.": "ستُحذف أيضًا المفضلة والسجل لهذه القائمة في كل الملفات.",
    "Playlista": "قائمة التشغيل",
    "Jakość": "الجودة",
    "Automatycznie": "تلقائي",
    "Standard": "عادية",
    "teraz": "الآن",
    "Kanał się zacina? Naciśnij OK i wybierz niższą jakość.": "القناة تتقطع؟ اضغط OK واختر جودة أقل.",
    "Ta wersja nie działa. Włączam: {q}": "هذه النسخة لا تعمل. جارٍ التبديل إلى: {q}",
    "Napraw obraz": "إصلاح الصورة",
    "Obraz stanął — naprawiam…": "توقفت الصورة — جارٍ الإصلاح…",
    "Film się nie wczytuje. Spróbuj ponownie za chwilę.": "لا يتم تحميل الفيلم. حاول بعد قليل.",
    "Ten kanał teraz nie działa — to problem strumienia u dostawcy.": "هذه القناة لا تعمل الآن — المشكلة من مصدر البث.",
    "Ta playlista nie ma programu TV.": "لا يوجد دليل برامج لهذه القائمة.",
    "Islandzki": "الآيسلندية",
    "Chorwacki": "الكرواتية",
    "Serbski": "الصربية",
    "Bośniacki": "البوسنية",
    "Słoweński": "السلوفينية",
    "Macedoński": "المقدونية",
    "Litewski": "الليتوانية",
    "Łotewski": "اللاتفية",
    "Estoński": "الإستونية",
    "Kataloński": "الكتالونية",
    "Baskijski": "الباسكية",
    "Galicyjski": "الجاليكية",
    "Hindi": "الهندية",
    "Bengalski": "البنغالية",
    "Tamilski": "التاميلية",
    "Telugu": "التيلوغوية",
    "Malajalam": "المالايالامية",
    "Tajski": "التايلاندية",
    "Wietnamski": "الفيتنامية",
    "Indonezyjski": "الإندونيسية",
    "Malajski": "الملايوية",
    "Filipiński": "الفلبينية",
    "Gruziński": "الجورجية",
    "Ormiański": "الأرمنية",
    "Azerski": "الأذربيجانية",
    "Łaciński": "اللاتينية",
    "Jakość: {q}": "الجودة: {q}",
    "język nieoznaczony": "اللغة غير محددة",
    "wymuszone": "إجبارية",
    "Dostawca ma ten film tylko w tej wersji.": "هذا الفيلم متوفر لدى المزوّد بهذه النسخة فقط."
  };

  // src/i18n.js
  var p = activeProfile();
  var LANG = p && p.lang || "pl";
  var RTL = LANG === "ar";
  var NEXT = RTL ? "‹" : "›";
  var DICT = LANG === "en" ? en_default : LANG === "ar" ? ar_default : null;
  function t(pl, vars) {
    var s = DICT && DICT[pl] || pl;
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) {
        return vars[k] != null ? vars[k] : m;
      });
    }
    return s;
  }
  function applyDocumentLang() {
    var root2 = document.documentElement;
    root2.setAttribute("lang", LANG);
    root2.setAttribute("dir", RTL ? "rtl" : "ltr");
    if (RTL) root2.classList.add("rtl");
  }
  function profileName(prof) {
    if (!prof) return "";
    return prof.name || t("Profil {n}", {
      n: String(prof.id).replace(/\D/g, "") || "1"
    });
  }

  // src/util.js
  function HttpError(status, message) {
    var e = new Error(message || (status ? t("Serwer zwrócił błąd HTTP {n}", {
      n: status
    }) : t("Brak połączenia z serwerem")));
    e.isHttp = true;
    e.status = status;
    return e;
  }
  function httpText(url, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var xhr = new XMLHttpRequest();
      xhr.open("GET", url, true);
      xhr.timeout = timeoutMs || 6e4;
      xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.responseText || "");else reject(HttpError(xhr.status));
      };
      xhr.onerror = function () {
        reject(HttpError(0));
      };
      xhr.ontimeout = function () {
        reject(HttpError(0, t("Serwer nie odpowiada (przekroczony czas)")));
      };
      xhr.send();
    });
  }
  function httpJson(url, timeoutMs) {
    return httpText(url, timeoutMs).then(function (txt) {
      var s = txt.trim();
      if (!s) return null;
      try {
        return JSON.parse(s);
      } catch (e) {
        var err = new Error(t("Nieprawidłowa odpowiedź serwera"));
        err.notJson = true;
        throw err;
      }
    });
  }
  var PREFIX2 = "mojatv.";
  var store = {
    get: function get(key2, fallback) {
      try {
        var v = localStorage.getItem(PREFIX2 + key2);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) {
        return fallback;
      }
    },
    set: function set(key2, value) {
      try {
        if (value === void 0 || value === null) localStorage.removeItem(PREFIX2 + key2);else localStorage.setItem(PREFIX2 + key2, JSON.stringify(value));
      } catch (e) {}
    }
  };
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  var PL = {
    "ą": "a",
    "ć": "c",
    "ę": "e",
    "ł": "l",
    "ń": "n",
    "ó": "o",
    "ś": "s",
    "ź": "z",
    "ż": "z"
  };
  function normalize(s) {
    var t2 = String(s || "").toLowerCase();
    if (t2.normalize) t2 = t2.normalize("NFD").replace(/[̀-ͯ]/g, "");
    return t2.replace(/[ąćęłńóśźż]/g, function (c) {
      return PL[c];
    });
  }
  function pad2(n) {
    return n < 10 ? "0" + n : "" + n;
  }
  function formatTime(ms) {
    var d = new Date(ms);
    return pad2(d.getHours()) + ":" + pad2(d.getMinutes());
  }
  function formatClock(ms) {
    var s = Math.max(0, Math.floor(ms / 1e3));
    var h = Math.floor(s / 3600);
    var m = Math.floor(s % 3600 / 60);
    var sec = s % 60;
    return (h > 0 ? h + ":" + pad2(m) : m) + ":" + pad2(sec);
  }
  function formatDuration(ms) {
    var min = Math.max(0, Math.round(ms / 6e4));
    var h = Math.floor(min / 60);
    return h > 0 ? t("{h} godz. {m} min", {
      h,
      m: min % 60
    }) : t("{m} min", {
      m: min
    });
  }
  function formatRating(r) {
    if (r == null || r === "") return null;
    var d = parseFloat(String(r).replace(",", "."));
    if (isNaN(d)) return String(r).slice(0, 4);
    if (d <= 0) return null;
    if (d > 10) d = d / 10;
    return "★ " + d.toFixed(1);
  }
  function debounce(fn, ms) {
    var t2 = null;
    return function () {
      var args = arguments;
      var self = this;
      clearTimeout(t2);
      t2 = setTimeout(function () {
        fn.apply(self, args);
      }, ms);
    };
  }
  function str(o, key2) {
    if (!o) return null;
    var v = o[key2];
    if (v === void 0 || v === null) return null;
    v = String(v).trim();
    return v === "" || v === "null" ? null : v;
  }
  function b64decode(s) {
    if (!s) return s;
    try {
      var bin = atob(s);
      var bytes = [];
      for (var i = 0; i < bin.length; i++) bytes.push("%" + ("0" + bin.charCodeAt(i).toString(16)).slice(-2));
      return decodeURIComponent(bytes.join("")).trim();
    } catch (e) {
      return s;
    }
  }

  // src/nav.js
  var KEYS = {
    37: "left",
    38: "up",
    39: "right",
    40: "down",
    13: "enter",
    10009: "back",
    27: "back",
    8: "backspace",
    10252: "playpause",
    415: "play",
    19: "pause",
    413: "stop",
    417: "ff",
    412: "rw",
    427: "chup",
    428: "chdown",
    33: "chup",
    34: "chdown",
    403: "red",
    404: "green",
    405: "yellow",
    406: "blue",
    457: "info",
    10073: "chlist",
    65376: "imedone",
    65385: "imecancel"
  };
  for (d = 0; d <= 9; d++) KEYS[48 + d] = "d" + d;
  var d;
  var layers = [];
  var _current = null;
  function top() {
    return layers[layers.length - 1];
  }
  function visible(el2) {
    if (!el2 || !el2.isConnected && !document.body.contains(el2)) return false;
    if (el2.offsetParent === null && getComputedStyle(el2).position !== "fixed") return false;
    var r = el2.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  var nav = {
    /** Nowa warstwa (ekran albo okno nad ekranem). */
    push: function push(root2, opts) {
      if (_current) _current.classList.remove("focused");
      layers.push({
        root: root2,
        focused: null,
        groups: {},
        onBack: opts && opts.onBack
      });
      _current = null;
    },
    pop: function pop() {
      var l = layers.pop();
      if (_current) _current.classList.remove("focused");
      _current = null;
      var t2 = top();
      if (t2 && t2.focused && document.body.contains(t2.focused)) nav.focus(t2.focused, true);
      return l;
    },
    /** Zastępuje całą zawartość (ekran główny). */
    reset: function reset(root2, opts) {
      layers = [];
      _current = null;
      nav.push(root2, opts);
    },
    layerCount: function layerCount() {
      return layers.length;
    },
    setBack: function setBack(fn) {
      var t2 = top();
      if (t2) t2.onBack = fn;
    },
    current: function current() {
      return _current;
    },
    focus: function focus(el2, noScroll) {
      if (!el2) return;
      var t2 = top();
      if (_current && _current !== el2) _current.classList.remove("focused");
      if (document.activeElement && document.activeElement !== el2 && document.activeElement.blur) {
        document.activeElement.blur();
      }
      _current = el2;
      el2.classList.add("focused");
      if (t2) {
        t2.focused = el2;
        var g = el2.getAttribute("data-group");
        if (g) t2.groups[g] = el2;
      }
      if (!noScroll) ensureVisible(el2);
      if (el2.onFocus) el2.onFocus();
    },
    /** Podświetla pierwszy element (albo zapamiętany w grupie). */
    focusFirst: function focusFirst(root2, group) {
      var t2 = top();
      if (group && t2 && t2.groups[group] && visible(t2.groups[group])) return nav.focus(t2.groups[group]);
      var scope = root2 || t2 && t2.root || document.body;
      var list = scope.querySelectorAll(".f");
      for (var i = 0; i < list.length; i++) if (visible(list[i])) return nav.focus(list[i]);
    },
    rememberedIn: function rememberedIn(group) {
      var t2 = top();
      var el2 = t2 && t2.groups[group];
      return el2 && visible(el2) ? el2 : null;
    },
    move: function move(dir) {
      var t2 = top();
      if (!t2) return false;
      if (!_current || !visible(_current)) {
        nav.focusFirst();
        return true;
      }
      var best = findNext(t2.root, _current, dir);
      if (!best) return false;
      var g = best.getAttribute("data-group");
      if (g && g !== _current.getAttribute("data-group")) {
        if (t2.groups[g] && visible(t2.groups[g])) best = t2.groups[g];else {
          var marked = t2.root.querySelector('[data-group="' + g + '"].active, [data-group="' + g + '"].sel');
          if (marked && visible(marked)) best = marked;
        }
      }
      nav.focus(best);
      return true;
    },
    handleKey: function handleKey(name) {
      var t2 = top();
      if (!t2) return false;
      if (_current && _current.onKey && _current.onKey(name)) return true;
      if (name === "left" || name === "right" || name === "up" || name === "down") return nav.move(name);
      if (name === "enter") {
        if (!_current) {
          nav.focusFirst();
          return true;
        }
        if (_current.tagName === "INPUT") {
          _current.focus();
          return true;
        }
        if (_current.onEnter) _current.onEnter();else _current.click();
        return true;
      }
      if (name === "back" && t2.onBack) {
        t2.onBack();
        return true;
      }
      return false;
    }
  };
  function findNext(root2, from, dir) {
    var a = from.getBoundingClientRect();
    var ax = a.left + a.width / 2,
      ay = a.top + a.height / 2;
    var list = root2.querySelectorAll(".f");
    var cands = [];
    var minPrimary = Infinity;
    for (var i = 0; i < list.length; i++) {
      var el2 = list[i];
      if (el2 === from || !visible(el2)) continue;
      var b = el2.getBoundingClientRect();
      var bx = b.left + b.width / 2,
        by = b.top + b.height / 2;
      var primary, overlap, secondary;
      if (dir === "left") {
        if (b.right > a.left + 1 && (bx >= ax - 1 || b.bottom <= a.top || b.top >= a.bottom)) continue;
        primary = Math.max(0, a.left - b.right);
        overlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        secondary = Math.abs(by - ay);
      } else if (dir === "right") {
        if (b.left < a.right - 1 && (bx <= ax + 1 || b.bottom <= a.top || b.top >= a.bottom)) continue;
        primary = Math.max(0, b.left - a.right);
        overlap = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        secondary = Math.abs(by - ay);
      } else if (dir === "up") {
        if (b.bottom > a.top + 1 && by >= ay - 1) continue;
        primary = Math.max(0, a.top - b.bottom);
        overlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        secondary = Math.abs(bx - ax);
      } else {
        if (b.top < a.bottom - 1 && by <= ay + 1) continue;
        primary = Math.max(0, b.top - a.bottom);
        overlap = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        secondary = Math.abs(bx - ax);
      }
      cands.push({
        el: el2,
        primary,
        secondary: overlap > 0 ? secondary * 0.5 : secondary + 200
      });
      if (primary < minPrimary) minPrimary = primary;
    }
    var best = null,
      bestScore = Infinity;
    for (var j = 0; j < cands.length; j++) {
      var c = cands[j];
      if (c.primary > minPrimary + 40) continue;
      var score = c.secondary + c.primary * 0.1;
      if (score < bestScore) {
        bestScore = score;
        best = c.el;
      }
    }
    return best;
  }
  function ensureVisible(el2) {
    var p2 = el2.parentElement;
    while (p2 && p2 !== document.body) {
      var cls = p2.classList;
      if (cls.contains("scroll")) {
        var pr = p2.getBoundingClientRect(),
          er = el2.getBoundingClientRect();
        var margin = Math.min(140, pr.height / 4);
        if (er.top < pr.top + margin) p2.scrollTop -= pr.top + margin - er.top;else if (er.bottom > pr.bottom - margin) p2.scrollTop += er.bottom - (pr.bottom - margin);
      }
      if (cls.contains("hscroll")) {
        var hr = p2.getBoundingClientRect(),
          ehr = el2.getBoundingClientRect();
        var hm = Math.min(120, hr.width / 5);
        if (ehr.left < hr.left + hm) p2.scrollLeft -= hr.left + hm - ehr.left;else if (ehr.right > hr.right - hm) p2.scrollLeft += ehr.right - (hr.right - hm);
      }
      p2 = p2.parentElement;
    }
  }

  // src/dom.js
  function el(html) {
    var t2 = document.createElement("div");
    t2.innerHTML = html.trim();
    return t2.firstChild;
  }
  var ICON_PATHS = {
    home: "M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z",
    live: "M21 6h-7.59l3.29-3.29L16 2l-4 4-4-4-.71.71L10.59 6H3c-1.1 0-2 .89-2 2v12c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.11-.9-2-2-2zm0 14H3V8h18v12zM9 10v8l7-4z",
    movie: "M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z",
    series: "M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 12.5v-9l6 4.5-6 4.5z",
    show: "M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z",
    radio: "M3.24 6.15C2.51 6.43 2 7.17 2 8v12c0 1.1.89 2 2 2h16c1.11 0 2-.9 2-2V8c0-1.11-.89-2-2-2H8.3l8.26-3.34L15.88 1 3.24 6.15zM7 20c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm13-8h-2v-2h-2v2H4V8h16v4z",
    search: "M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
    settings: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
    star: "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
    play: "M8 5v14l11-7z",
    pause: "M6 19h4V5H6v14zm8-14v14h4V5h-4z",
    stop: "M6 6h12v12H6z",
    back10: "M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z",
    fwd10: "M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z",
    prev: "M6 6h2v12H6zm3.5 6l8.5 6V6z",
    next: "M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z",
    list: "M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z",
    audio: "M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z",
    subs: "M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM4 12h4v2H4v-2zm10 6H4v-2h10v2zm6 0h-4v-2h4v2zm0-4H10v-2h10v2z",
    quality: "M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-8 12H9.5v-2h-2v2H6V9h1.5v2.5h2V9H11v6zm7-1c0 .55-.45 1-1 1h-4V9h4c.55 0 1 .45 1 1v4zm-3.5-.5h2v-3h-2v3z",
    aspect: "M19 12h-2v3h-3v2h5v-5zM7 9h3V7H5v5h2V9zm14-6H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H3V5h18v14z",
    restart: "M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"
  };
  function icon(name, cls) {
    return '<svg class="ic ' + (cls || "") + '" viewBox="0 0 24 24"><path d="' + ICON_PATHS[name] + '"/></svg>';
  }
  function img(url, fallback, cls) {
    var initials = esc(String(fallback || "").trim().slice(0, 2).toUpperCase());
    if (!url) return '<div class="ph ' + (cls || "") + '"><span>' + initials + "</span></div>";
    return '<div class="ph ' + (cls || "") + '"><span>' + initials + '</span><img src="' + esc(url) + `" onload="this.parentNode.className+=' loaded'" onerror="this.parentNode.removeChild(this)"></div>`;
  }
  function lazyList(container, items, render2, batch) {
    batch = batch || 60;
    var shown = 0;
    function more() {
      var end = Math.min(items.length, shown + batch);
      var frag = document.createDocumentFragment();
      for (var i = shown; i < end; i++) {
        var node = render2(items[i], i);
        (function (idx, n) {
          var prev = n.onFocus;
          n.onFocus = function () {
            if (idx >= shown - Math.ceil(batch / 3) && shown < items.length) more();
            if (prev) prev.call(n);
          };
        })(i, node);
        frag.appendChild(node);
      }
      shown = end;
      container.appendChild(frag);
    }
    container.innerHTML = "";
    if (items.length) more();
    return {
      /** Doładowuje elementy aż do podanego indeksu i go zwraca. */
      nodeAt: function nodeAt(i) {
        while (i >= shown && shown < items.length) more();
        return container.children[i] || null;
      }
    };
  }
  var toastTimer = null;
  function toast(text2) {
    var t2 = document.getElementById("toast");
    if (!t2) {
      t2 = el('<div id="toast"></div>');
      document.body.appendChild(t2);
    }
    t2.textContent = text2;
    t2.className = "show";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t2.className = "";
    }, 2500);
  }
  function confirmDialog(title, text2, okLabel) {
    return new Promise(function (resolve) {
      var d = el('<div class="modal"><div class="modal-box"><h2>' + esc(title) + "</h2><p>" + esc(text2) + '</p><div class="row-btns"><div class="btn f" data-v="1">' + esc(okLabel || "OK") + '</div><div class="btn f" data-v="0">' + t("Anuluj") + "</div></div></div></div>");
      document.getElementById("app").appendChild(d);
      function close(v) {
        nav.pop();
        d.parentNode.removeChild(d);
        resolve(v);
      }
      nav.push(d, {
        onBack: function onBack() {
          close(false);
        }
      });
      d.querySelectorAll(".btn").forEach(function (b) {
        b.onEnter = function () {
          close(b.getAttribute("data-v") === "1");
        };
      });
      nav.focusFirst(d);
    });
  }

  // src/api.js
  function normalizeServer(raw) {
    var s = String(raw || "").trim();
    if (!s) return s;
    if (!/^https?:\/\//i.test(s)) s = "http://" + s;
    ["/player_api.php", "/get.php", "/xmltv.php"].forEach(function (m) {
      var i = s.indexOf(m);
      if (i > 0) s = s.slice(0, i);
    });
    return s.replace(/\/+$/, "");
  }
  function credentialsFromUrl(url) {
    var u = String(url || "").trim();
    var m = u.match(/^(https?:\/\/[^/?#]+)[^?]*\?(.*)$/i);
    if (!m) return null;
    var params = {};
    m[2].split("&").forEach(function (p2) {
      var kv = p2.split("=");
      if (kv.length >= 2) {
        try {
          params[kv[0]] = decodeURIComponent(kv.slice(1).join("=").replace(/\+/g, " "));
        } catch (e) {
          params[kv[0]] = kv.slice(1).join("=");
        }
      }
    });
    if (!params.username || !params.password) return null;
    return {
      type: "xtream",
      server: m[1],
      username: params.username,
      password: params.password
    };
  }
  function videoSize(info) {
    var v = info.video || {};
    var w = parseInt(v.width || v.coded_width, 10),
      h = parseInt(v.height || v.coded_height, 10);
    return w > 0 && h > 0 ? {
      w,
      h
    } : null;
  }
  function Xtream(cfg) {
    var base = normalizeServer(cfg.server);
    var user = String(cfg.username || "").trim();
    var pass = String(cfg.password || "").trim();
    var auth = "username=" + encodeURIComponent(user) + "&password=" + encodeURIComponent(pass);
    function api(action, extra) {
      return base + "/player_api.php?" + auth + (action ? "&action=" + action : "") + (extra || "");
    }
    function list(json) {
      return Array.isArray(json) ? json : [];
    }
    function firstImage(v) {
      if (Array.isArray(v)) {
        for (var i = 0; i < v.length; i++) if (/^https?:/.test(v[i])) return v[i];
        return null;
      }
      return typeof v === "string" && /^https?:/.test(v) ? v : null;
    }
    var self = {
      base,
      liveUrl: function liveUrl(id, ext) {
        return base + "/live/" + user + "/" + pass + "/" + id + "." + ext;
      },
      movieUrl: function movieUrl(id, ext) {
        return base + "/movie/" + user + "/" + pass + "/" + id + "." + ext;
      },
      episodeUrl: function episodeUrl(id, ext) {
        return base + "/series/" + user + "/" + pass + "/" + id + "." + ext;
      },
      m3uUrl: function m3uUrl(fmt) {
        return base + "/get.php?" + auth + "&type=m3u_plus&output=" + fmt;
      },
      xmltvUrl: function xmltvUrl() {
        return base + "/xmltv.php?" + auth;
      },
      login: function login() {
        return httpJson(api(), 3e4).then(function (root2) {
          var info = root2 && root2.user_info;
          if (!info) {
            var e = new Error(t("Serwer nie odpowiada jak panel Xtream. Sprawdź adres."));
            e.notXtream = true;
            throw e;
          }
          if (String(info.auth) !== "1") {
            var a = new Error(t("Nieprawidłowy login lub hasło."));
            a.auth = true;
            throw a;
          }
          var exp = parseInt(str(info, "exp_date"), 10);
          return {
            status: str(info, "status"),
            expiresAt: isNaN(exp) ? null : exp * 1e3,
            maxConnections: str(info, "max_connections"),
            activeConnections: str(info, "active_cons"),
            isTrial: str(info, "is_trial") === "1"
          };
        });
      },
      categories: function categories(action) {
        return httpJson(api(action)).then(function (j) {
          return list(j).filter(function (o) {
            return o && str(o, "category_id");
          }).map(function (o) {
            return {
              id: str(o, "category_id"),
              name: str(o, "category_name") || t("Bez nazwy")
            };
          });
        });
      },
      live: function live(ext) {
        return httpJson(api("get_live_streams"), 12e4).then(function (j) {
          return list(j).filter(function (o) {
            return o && str(o, "stream_id");
          }).map(function (o) {
            var id = str(o, "stream_id");
            return {
              id,
              name: str(o, "name") || t("Kanał {n}", {
                n: id
              }),
              logo: str(o, "stream_icon"),
              categoryId: str(o, "category_id") || "",
              epgId: str(o, "epg_channel_id"),
              url: self.liveUrl(id, ext),
              num: parseInt(str(o, "num"), 10) || 0
            };
          });
        });
      },
      movies: function movies() {
        return httpJson(api("get_vod_streams"), 12e4).then(function (j) {
          return list(j).filter(function (o) {
            return o && str(o, "stream_id");
          }).map(function (o) {
            var id = str(o, "stream_id");
            var r = str(o, "rating");
            return {
              id,
              name: str(o, "name") || t("Film {n}", {
                n: id
              }),
              poster: str(o, "stream_icon"),
              categoryId: str(o, "category_id") || "",
              rating: r === "0" ? null : r,
              url: self.movieUrl(id, str(o, "container_extension") || "mp4"),
              added: parseInt(str(o, "added"), 10) || 0
            };
          });
        });
      },
      series: function series() {
        return httpJson(api("get_series"), 12e4).then(function (j) {
          return list(j).filter(function (o) {
            return o && str(o, "series_id");
          }).map(function (o) {
            var id = str(o, "series_id");
            var r = str(o, "rating");
            var date = str(o, "releaseDate") || str(o, "release_date");
            return {
              id,
              name: str(o, "name") || t("Serial {n}", {
                n: id
              }),
              poster: str(o, "cover"),
              categoryId: str(o, "category_id") || "",
              rating: r === "0" ? null : r,
              plot: str(o, "plot"),
              genre: str(o, "genre"),
              year: date ? date.slice(0, 4) : null
            };
          });
        });
      },
      movieDetail: function movieDetail(movie) {
        return httpJson(api("get_vod_info", "&vod_id=" + movie.id)).then(function (root2) {
          var info = root2 && root2.info || {};
          var date = str(info, "releasedate") || str(info, "release_date");
          var r = str(info, "rating");
          return {
            plot: str(info, "plot") || str(info, "description"),
            cast: str(info, "cast") || str(info, "actors"),
            director: str(info, "director"),
            genre: str(info, "genre"),
            year: date ? date.slice(0, 4) : null,
            duration: str(info, "duration"),
            backdrop: firstImage(info.backdrop_path) || str(info, "movie_image"),
            rating: r && r !== "0" ? r : movie.rating,
            size: videoSize(info)
          };
        });
      },
      seriesDetail: function seriesDetail(series) {
        return httpJson(api("get_series_info", "&series_id=" + series.id)).then(function (root2) {
          root2 = root2 || {};
          var info = root2.info || {};
          var seasons = {};
          function add2(o, hint) {
            var id = str(o, "id");
            if (!id) return;
            var season = parseInt(str(o, "season"), 10) || hint;
            var arr = seasons[season] || (seasons[season] = []);
            var num = parseInt(str(o, "episode_num"), 10) || arr.length + 1;
            var ei = o.info || {};
            arr.push({
              id,
              season,
              number: num,
              title: str(o, "title") || t("Odcinek {n}", {
                n: num
              }),
              plot: str(ei, "plot"),
              image: str(ei, "movie_image"),
              duration: str(ei, "duration"),
              url: self.episodeUrl(id, str(o, "container_extension") || "mp4")
            });
          }
          var eps = root2.episodes;
          if (Array.isArray(eps)) {
            eps.forEach(function (x, i) {
              if (Array.isArray(x)) x.forEach(function (o) {
                add2(o, i + 1);
              });else if (x) add2(x, 1);
            });
          } else if (eps && _typeof(eps) === "object") {
            Object.keys(eps).forEach(function (k) {
              (eps[k] || []).forEach(function (o) {
                add2(o, parseInt(k, 10) || 1);
              });
            });
          }
          Object.keys(seasons).forEach(function (k) {
            seasons[k].sort(function (a, b) {
              return a.number - b.number;
            });
          });
          var date = str(info, "releaseDate") || str(info, "release_date");
          return {
            plot: str(info, "plot") || series.plot,
            cast: str(info, "cast"),
            genre: str(info, "genre") || series.genre,
            year: date ? date.slice(0, 4) : series.year,
            backdrop: firstImage(info.backdrop_path) || str(info, "cover"),
            seasons
          };
        });
      },
      shortEpg: function shortEpg(streamId, limit) {
        return httpJson(api("get_short_epg", "&stream_id=" + streamId + "&limit=" + (limit || 6)), 2e4).then(function (root2) {
          var arr = root2 && root2.epg_listings || [];
          return arr.map(function (o) {
            var start = parseInt(str(o, "start_timestamp"), 10);
            var end = parseInt(str(o, "stop_timestamp") || str(o, "end_timestamp"), 10);
            if (isNaN(start) || isNaN(end)) return null;
            return {
              title: b64decode(str(o, "title")) || "",
              description: b64decode(str(o, "description")),
              start: start * 1e3,
              end: end * 1e3
            };
          }).filter(Boolean);
        });
      }
    };
    return self;
  }
  var ATTR = /([A-Za-z0-9_-]+)="([^"]*)"/g;
  var VIDEO_EXT = [".mp4", ".mkv", ".avi", ".mov", ".m4v", ".wmv", ".flv"];
  var EPISODE = /^(.*?)[\s._\-|:]*[Ss](\d{1,2})[\s._-]*[Ee](\d{1,3})/;
  function attrs(line) {
    var out = {};
    var m;
    ATTR.lastIndex = 0;
    while (m = ATTR.exec(line)) out[m[1].toLowerCase()] = m[2];
    return out;
  }
  function nameOf(line) {
    var from = line.indexOf(":");
    var m;
    ATTR.lastIndex = 0;
    while (m = ATTR.exec(line)) from = m.index + m[0].length - 1;
    var comma = line.indexOf(",", from + 1);
    return comma >= 0 ? line.slice(comma + 1).trim() : "";
  }
  function parseM3u(text2) {
    var lines = text2.split(/\r?\n/);
    var entries = [];
    var epgUrl = null;
    var info = null;
    var group = null;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      if (line.indexOf("#EXTM3U") === 0) {
        var a = attrs(line);
        epgUrl = a["x-tvg-url"] || a["url-tvg"] || a["tvg-url"] || null;
        if (epgUrl) epgUrl = epgUrl.split(",")[0].trim() || null;
      } else if (line.indexOf("#EXTINF") === 0) {
        info = line;
        group = null;
      } else if (line.indexOf("#EXTGRP:") === 0) {
        group = line.slice(8).trim();
      } else if (line.charAt(0) === "#") {} else if (info) {
        var at = attrs(info);
        entries.push({
          name: nameOf(info) || at["tvg-name"] || t("Bez nazwy"),
          url: line,
          group: at["group-title"] && at["group-title"].trim() || group || t("Inne"),
          logo: at["tvg-logo"] || null,
          tvgId: at["tvg-id"] || null
        });
        info = null;
        group = null;
      }
    }
    return {
      epgUrl,
      entries
    };
  }
  function isVideoFile(url) {
    var p2 = url.split("?")[0].toLowerCase();
    return VIDEO_EXT.some(function (e) {
      return p2.slice(-e.length) === e;
    });
  }
  function isRadioName(name) {
    var n = String(name || "");
    return /radio/i.test(n) || n.indexOf("راديو") >= 0 || n.indexOf("إذاع") >= 0;
  }
  function isSeriesEntry(e) {
    return e.url.indexOf("/series/") >= 0 || isVideoFile(e.url) && EPISODE.test(e.name);
  }
  function isMovieEntry(e) {
    return !isSeriesEntry(e) && (e.url.indexOf("/movie/") >= 0 || isVideoFile(e.url));
  }
  function hashId(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i) | 0;
    return (h >>> 0).toString(16);
  }
  function catalogFromM3u(playlist) {
    var liveCats = [],
      movieCats = [],
      seriesCats = [];
    var seenL = {},
      seenM = {},
      seenS = {};
    var live = [],
      movies = [],
      seriesMap = {},
      seriesList = [],
      episodes = {};
    playlist.entries.forEach(function (e, idx) {
      var id = hashId(e.url) + "-" + idx;
      if (isSeriesEntry(e)) {
        var m = e.name.match(EPISODE);
        var title = m ? m[1].replace(/[-|:.\s]+$/, "").trim() || e.group : e.name;
        var season = m ? parseInt(m[2], 10) || 1 : 1;
        var number = m ? parseInt(m[3], 10) || idx + 1 : idx + 1;
        var sid = "m" + hashId(normalize(title));
        if (!seriesMap[sid]) {
          seriesMap[sid] = {
            id: sid,
            name: title,
            poster: e.logo,
            categoryId: e.group,
            rating: null,
            plot: null,
            genre: null,
            year: null
          };
          seriesList.push(seriesMap[sid]);
          if (!seenS[e.group]) {
            seenS[e.group] = 1;
            seriesCats.push({
              id: e.group,
              name: e.group
            });
          }
        }
        (episodes[sid] || (episodes[sid] = [])).push({
          id,
          season,
          number,
          title: e.name,
          plot: null,
          image: e.logo,
          duration: null,
          url: e.url
        });
      } else if (isMovieEntry(e)) {
        if (!seenM[e.group]) {
          seenM[e.group] = 1;
          movieCats.push({
            id: e.group,
            name: e.group
          });
        }
        movies.push({
          id,
          name: e.name,
          poster: e.logo,
          categoryId: e.group,
          rating: null,
          url: e.url,
          added: 0
        });
      } else {
        if (!seenL[e.group]) {
          seenL[e.group] = 1;
          liveCats.push({
            id: e.group,
            name: e.group
          });
        }
        live.push({
          id,
          name: e.name,
          logo: e.logo,
          categoryId: e.group,
          epgId: e.tvgId || e.name,
          url: e.url,
          num: 0
        });
      }
    });
    return {
      liveCategories: liveCats,
      live,
      movieCategories: movieCats,
      movies,
      seriesCategories: seriesCats,
      series: seriesList,
      m3uEpisodes: episodes,
      epgUrl: playlist.epgUrl
    };
  }
  function fetchM3u(url) {
    return httpText(url, 18e4).then(function (text2) {
      var body = text2.replace(/^﻿/, "").trim();
      if (body.indexOf("#EXTM3U") !== 0 && body.indexOf("#EXTINF") < 0) {
        var e = new Error(t("Pod tym linkiem nie ma playlisty M3U."));
        e.notM3u = true;
        throw e;
      }
      return parseM3u(body);
    });
  }
  var RADIO_HOSTS = ["https://de1.api.radio-browser.info", "https://nl1.api.radio-browser.info", "https://at1.api.radio-browser.info", "https://fi1.api.radio-browser.info"];
  function radioGet(path, i) {
    i = i || 0;
    return httpJson(RADIO_HOSTS[i] + path, 2e4).then(function (arr) {
      return (Array.isArray(arr) ? arr : []).map(function (o) {
        var url = str(o, "url_resolved") || str(o, "url");
        if (!url) return null;
        var tags = str(o, "tags");
        return {
          id: str(o, "stationuuid") || url,
          name: str(o, "name") || "Radio",
          url,
          logo: str(o, "favicon"),
          country: str(o, "countrycode"),
          tags: tags ? tags.split(",").slice(0, 3).join(" · ") : null
        };
      }).filter(Boolean);
    }, function (err) {
      if (i + 1 < RADIO_HOSTS.length) return radioGet(path, i + 1);
      throw err;
    });
  }
  var RadioBrowser = {
    top: function top(country) {
      return radioGet("/json/stations/bycountrycodeexact/" + country + "?order=clickcount&reverse=true&hidebroken=true&limit=150");
    },
    search: function search(q2) {
      return radioGet("/json/stations/search?name=" + encodeURIComponent(q2) + "&order=clickcount&reverse=true&hidebroken=true&limit=80");
    }
  };

  // src/lang.js
  var FEATURED = ["ar", "pl"];
  var NONE = "?";
  var NAMES = {
    ar: "Arabski",
    pl: "Polski",
    en: "Angielski",
    de: "Niemiecki",
    fr: "Francuski",
    es: "Hiszpański",
    it: "Włoski",
    tr: "Turecki",
    ru: "Rosyjski",
    ua: "Ukraiński",
    nl: "Niderlandzki",
    pt: "Portugalski",
    in: "Indyjskie",
    fa: "Perski",
    ku: "Kurdyjski",
    ur: "Urdu",
    al: "Albański",
    gr: "Grecki",
    ro: "Rumuński",
    bg: "Bułgarski",
    yu: "Bałkańskie (ex-YU)",
    hu: "Węgierski",
    cz: "Czeski",
    sk: "Słowacki",
    se: "Szwedzki",
    no: "Norweski",
    dk: "Duński",
    fi: "Fiński",
    he: "Hebrajski",
    zh: "Chiński",
    ja: "Japoński",
    ko: "Koreański",
    ph: "Filipińskie",
    af: "Afrykańskie",
    lat: "Latynoskie"
  };
  NAMES[NONE] = "Bez oznaczenia";
  function langName(code) {
    return NAMES[code] ? t(NAMES[code]) : String(code).toUpperCase();
  }
  var CODES = {};
  function add(code, words) {
    words.split(" ").forEach(function (w) {
      CODES[w] = code;
    });
  }
  add("ar", "AR ARA ARB ARAB ARABIC ARABIA ARABE ARABI ARABY KSA UAE SA AE EG MA DZ TN LB IQ KW QA OM JO SY YE LY SD PS BH GULF KHALEEJ KHALIJI MAGHREB EGYPT SAUDI OMAN");
  add("pl", "PL POL POLSKA POLSKI POLSKIE POLISH POLAND");
  add("en", "EN ENG UK GB US USA ENGLISH CA AU IE NZ");
  add("de", "DE GER DEU GERMAN DEUTSCH AT CH");
  add("fr", "FR FRA FRENCH FRANCE BE");
  add("es", "ES ESP SPA SPANISH ESPANOL");
  add("it", "IT ITA ITALIAN ITALIA");
  add("tr", "TR TUR TURK TURKISH TURKIYE");
  add("ru", "RU RUS RUSSIAN");
  add("ua", "UA UKR UKRAINE");
  add("nl", "NL NED DUTCH");
  add("pt", "PT POR BR PORTUGAL BRAZIL BRASIL");
  add("in", "IN IND HINDI INDIA PUNJABI TAMIL");
  add("fa", "IR FA PER PERSIAN FARSI IRAN");
  add("ku", "KU KUR KURD KURDISH");
  add("ur", "PK URDU PAKISTAN");
  add("al", "AL ALB ALBANIA");
  add("gr", "GR GRE GREEK");
  add("ro", "RO ROM ROMANIA");
  add("bg", "BG BUL BULGARIA");
  add("yu", "EXYU YU SRB RS HR BA MK SI SERBIA CROATIA");
  add("hu", "HU HUN HUNGARY");
  add("cz", "CZ CZE");
  add("sk", "SK SVK");
  add("se", "SE SWE SWEDEN");
  add("no", "NO NOR NORWAY");
  add("dk", "DK DEN DENMARK");
  add("fi", "FI FIN FINLAND");
  add("he", "IL HEB ISRAEL");
  add("zh", "CN CHN CHINA CHINESE");
  add("ja", "JP JPN JAPAN");
  add("ko", "KR KOR KOREA");
  add("ph", "PH FILIPINO PHILIPPINES");
  add("af", "AFR AFRICA");
  add("lat", "LAT LATINO LATAM");
  var SEP = "#[](){}|┃│▎▏║:-–—_•★⭐✦»«>/";
  var BRACKETS = /[[\](){}|┃│▎▏║]/g;
  function isSep(ch) {
    return SEP.indexOf(ch) >= 0;
  }
  function codeOf(word) {
    if (!word) return null;
    var up = word.toUpperCase();
    var code = CODES[up];
    if (!code) return null;
    if (word.length <= 3 && word !== up) return null;
    return code;
  }
  function leadingCode(s) {
    var i = 0;
    while (i < s.length && (isSep(s.charAt(i)) || s.charAt(i) === " ")) i++;
    var start = i;
    var paren = s.slice(0, start).indexOf("(") >= 0;
    var limit = Math.min(s.length, start + 24);
    for (; i < limit; i++) {
      var ch = s.charAt(i);
      if (ch === ")" && paren) break;
      if (isSep(ch) && ch !== "(" && ch !== ")") break;
    }
    var head;
    if (i < limit) head = s.slice(start, i);else {
      var first = s.slice(start).split(/\s+/)[0] || "";
      var fc = first.length >= 2 && first.length <= 3 && s.slice(start).indexOf(" ") > 0 ? codeOf(first) : null;
      return fc && FEATURED.indexOf(fc) >= 0 ? fc : null;
    }
    var words = head.replace(BRACKETS, " ").trim().split(/[\s.]+/).filter(Boolean);
    if (!words.length || words.length > 3) return null;
    var found = null;
    for (var w = 0; w < words.length; w++) {
      var c = codeOf(words[w]);
      if (c) {
        if (!found) found = c;
      } else if (!QUALIFIER.test(words[w])) return null;
    }
    return found;
  }
  var QUALIFIER = /^(HD|FHD|UHD|SD|4K|8K|VIP|VOD|TV|LIVE|NEW|HEVC|H265|PPV|24\/7|RAW|PLUS|PREMIUM|MULTI|SUB|DUB|SUBS|SERIES|MOVIES|FILM|FILMY|SERIALE|KINO|NOWE|\d+)$/i;
  function trailingCode(s) {
    var m = /[[(|┃│▎:\-–—]\s*([A-Za-z]{2,8})\s*[\])|┃│▎]?\s*$/.exec(s);
    if (m) return codeOf(m[1]);
    m = /\S\s+([A-Z]{2,3})\s*$/.exec(s);
    return m ? codeOf(m[1]) : null;
  }
  var AR_SCRIPT = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
  var PL_LETTERS = /[ąćęłńśźżĄĆĘŁŃŚŹŻ]/;
  var AR_WORDS = /(^|[^a-z])(arabic|arabia|arab|mbc|rotana|shahid|aljazeera|al jazeera|alarabiya|al arabiya|ssc|alkass)([^a-z]|$)/;
  var PL_WORDS = /(^|[^a-z])(polska|polski|polskie|polsku|polish|poland|lektor|napisy|dubbing|tvp|polsat|tvn)([^a-z]|$)/;
  function taggedLang(name) {
    var s = String(name || "").trim();
    if (!s) return null;
    return leadingCode(s) || trailingCode(s);
  }
  function hintedLang(name) {
    var s = String(name || "");
    if (AR_SCRIPT.test(s)) return "ar";
    if (PL_LETTERS.test(s)) return "pl";
    var low = s.toLowerCase();
    if (AR_WORDS.test(low)) return "ar";
    if (PL_WORDS.test(low)) return "pl";
    return null;
  }
  function tagSection(section, categories, items, overrides) {
    var catTag = {},
      catHint = {},
      catOverride = {};
    categories.forEach(function (c) {
      var o = overrides && overrides[section + ":" + c.id];
      if (o) catOverride[c.id] = o;
      catTag[c.id] = taggedLang(c.name);
      catHint[c.id] = hintedLang(c.name);
      c.autoLang = catTag[c.id] || catHint[c.id] || null;
      c.lang = o || c.autoLang || NONE;
    });
    items.forEach(function (x) {
      var cid = x.categoryId;
      x.lang = taggedLang(x.name) || catOverride[cid] || catTag[cid] || hintedLang(x.name) || catHint[cid] || NONE;
    });
  }
  function languageCounts(items) {
    var m = {};
    items.forEach(function (x) {
      m[x.lang] = (m[x.lang] || 0) + 1;
    });
    var codes = Object.keys(m).filter(function (c) {
      return FEATURED.indexOf(c) < 0 && c !== NONE;
    });
    codes.sort(function (a, b) {
      return m[b] - m[a];
    });
    return FEATURED.concat(codes).concat([NONE]).map(function (c) {
      return {
        code: c,
        name: langName(c),
        count: m[c] || 0
      };
    });
  }
  function passes(filter, lang) {
    return !filter || !filter.length || filter.indexOf(lang) >= 0;
  }

  // src/quality.js
  var SUPER = /[\u00b2\u00b3\u00b9\u02b0-\u02ff\u1d2c-\u1d6a\u1d78\u1d9b-\u1dbf\u2070-\u209c\u2c7c\u2c7d]+/g;
  var EDGE = "(^|[\\s|:\\-–—_.,()\\[\\]{}•★⭐✦»«>#/┃│▎▏║*])";
  var END = "(?=$|[\\s|:\\-–—_.,()\\[\\]{}•★⭐✦»«>#/┃│▎▏║*])";
  function re(words) {
    return new RegExp(EDGE + "(?:" + words + ")" + END, "gi");
  }
  var RES = [{
    q: "8K",
    rank: 8,
    re: re("8K|4320p")
  }, {
    q: "4K",
    rank: 7,
    re: re("4K|UHD|2160p|ULTRA ?HD")
  }, {
    q: "FHD",
    rank: 4,
    re: re("FHD|FULL ?HD|1080[pi]?")
  }, {
    q: "HD",
    rank: 3,
    re: re("HD|720p")
  }, {
    q: "SD",
    rank: 1,
    re: re("SD|576[pi]|480p|360p|LQ|LOW")
  }];
  var RAW = re("RAW");
  var HEVC = re("HEVC|H\\.?265|X265");
  var FPS = re("(?:50|60) ?FPS");
  function parseQuality(raw) {
    var s = String(raw || "");
    SUPER.lastIndex = 0;
    if (SUPER.test(s)) s = s.replace(SUPER, function (x) {
      return " " + (x.normalize ? x.normalize("NFKC") : x) + " ";
    });
    var found = null,
      raw_ = false,
      hevc = false,
      fps = false;
    function cut(rx, keep) {
      var hit = false;
      rx.lastIndex = 0;
      var out = s.replace(rx, function (m, edge, off) {
        if (keep && keep(off, m, edge)) return m;
        hit = true;
        return edge;
      });
      if (hit && !/[^\s|:\-–—_.,()[\]{}•★⭐✦»«>#/┃│▎▏║*]/.test(out)) return false;
      if (hit) s = out;
      return hit;
    }
    RES.forEach(function (r) {
      var hit = cut(r.re, r.q === "SD" ? function (off, m, edge) {
        return !s.slice(0, off + edge.length).trim();
      } : null);
      if (hit && !found) found = r;
    });
    raw_ = cut(RAW, function (off) {
      return /wwe\s*$/i.test(s.slice(0, off));
    });
    hevc = cut(HEVC);
    fps = cut(FPS);
    var label = [found && !(raw_ && found.rank < 7) ? found.q : "", raw_ ? "RAW" : "", hevc ? "HEVC" : "", fps ? "60fps" : ""].filter(Boolean).join(" ");
    var rank = raw_ ? found && found.rank >= 7 ? found.rank + 0.5 : 5 : found ? found.rank : hevc ? 3 : 2;
    if (fps) rank += 0.2;
    if (hevc) rank -= 0.05;
    if (!label) return {
      name: String(raw || ""),
      label: "",
      rank
    };
    var name = s.replace(/\(\s*\)|\[\s*\]|\{\s*\}|\|\s*\|/g, " ").replace(/\s+/g, " ").replace(/\s+([)\]])/g, "$1").replace(/([[(])\s+/g, "$1").replace(/^[\s\-–—:|_.,]+|[\s\-–—:|_.,]+$/g, "");
    return {
      name: name || String(raw),
      label,
      rank
    };
  }
  function groupKey(name) {
    return normalize(name).replace(/[\s|:\-–—_.,()[\]{}•★⭐✦»«>#/┃│▎▏║*]+/g, " ").trim();
  }
  function indexQuality(channels) {
    var groups = {},
      byId = {};
    channels.forEach(function (ch) {
      var p2 = parseQuality(ch.name);
      ch.q = p2.label;
      ch.rank = p2.rank;
      ch.base = p2.name;
      ch.gk = groupKey(p2.name) || "id " + ch.id;
      byId[ch.id] = ch;
      (groups[ch.gk] || (groups[ch.gk] = [])).push(ch);
    });
    Object.keys(groups).forEach(function (k) {
      if (groups[k].length > 1) groups[k] = groups[k].map(function (c, i) {
        return [c, i];
      }).sort(function (a, b) {
        return b[0].rank - a[0].rank || a[1] - b[1];
      }).map(function (x) {
        return x[0];
      });
    });
    return {
      groups,
      byId
    };
  }
  var LIMITS = {
    best: 99,
    fhd: 4.5,
    hd: 3.5,
    sd: 1.5
  };
  function pickVariant(list, limit, allowed, remembered) {
    var pool = allowed ? list.filter(function (c) {
      return allowed.indexOf(c.id) >= 0;
    }) : list;
    if (!pool.length) pool = list;
    var own = pool.filter(function (c) {
      return c.id === remembered;
    })[0];
    if (own) return own;
    var max = LIMITS[limit] || LIMITS.best;
    return pool.filter(function (c) {
      return c.rank <= max;
    })[0] || pool[pool.length - 1];
  }
  function variantNames(list, noName) {
    var seen = {};
    return list.map(function (c) {
      var n = c.q || noName;
      seen[n] = (seen[n] || 0) + 1;
      return seen[n] > 1 ? n + " (" + seen[n] + ")" : n;
    });
  }
  function reCase(words) {
    return new RegExp(EDGE + "(?:" + words + ")" + END, "g");
  }
  var MRES = [{
    q: "8K",
    rank: 8,
    re: reCase("8[Kk]|4320p")
  }, {
    q: "4K",
    rank: 7,
    re: reCase("4[Kk]|UHD|2160p|ULTRA ?HD|Ultra ?HD")
  }, {
    q: "FHD",
    rank: 4,
    re: reCase("FHD|FULL ?HD|Full ?HD|1080[pi]")
  }, {
    q: "HD",
    rank: 3,
    re: reCase("HD|720p")
  }, {
    q: "SD",
    rank: 1,
    re: reCase("SD|576p|480p|360p")
  }];
  var MEXTRA = [{
    q: "HDR",
    add: 0.3,
    re: reCase("HDR10\\+?|HDR|DOLBY VISION|Dolby Vision")
  }, {
    q: "HEVC",
    add: -0.05,
    re: reCase("HEVC|[HhXx]\\.?265")
  }, {
    q: "60fps",
    add: 0.2,
    re: reCase("(?:50|60) ?(?:FPS|fps)")
  }];
  function parseMovie(raw, categoryName) {
    var s = plain(raw),
      found = null,
      extra = [];
    function cut(rx) {
      rx.lastIndex = 0;
      var out = s.replace(rx, "$1");
      if (out === s || !normalize(out).replace(/^\s*[[(|]?\s*[a-z]{2,3}\s*[\])|:–-]+/, "").replace(/\b(19|20)\d\d\b/g, "").replace(/[\s|:\-–—_.,()[\]{}•★⭐✦»«>#/┃│▎▏║*]+/g, "")) return false;
      s = out;
      return true;
    }
    MRES.forEach(function (r) {
      if (cut(r.re) && !found) found = r;
    });
    MEXTRA.forEach(function (r) {
      if (cut(r.re)) extra.push(r);
    });
    if (!found && categoryName) {
      var c = plain(categoryName);
      found = MRES.filter(function (r) {
        r.re.lastIndex = 0;
        return r.re.test(c);
      })[0] || null;
    }
    return {
      key: groupKey(s),
      label: [found ? found.q : ""].concat(extra.map(function (r) {
        return r.q;
      })).filter(Boolean).join(" "),
      rank: extra.reduce(function (n, r) {
        return n + r.add;
      }, found ? found.rank : 2)
    };
  }
  function plain(raw) {
    return String(raw || "").replace(SUPER, function (x) {
      return " " + (x.normalize ? x.normalize("NFKC") : x) + " ";
    });
  }
  function _movieVersions(movie, movies, catName) {
    var me = parseMovie(movie.name, catName[movie.categoryId]);
    var keyWords = me.key.split(" ");
    var word = plain(movie.name).toLowerCase().split(/[\s|:\-–—_.,()[\]{}•★⭐✦»«>#/┃│▎▏║*]+/).filter(function (w) {
      return keyWords.indexOf(normalize(w)) >= 0;
    }).sort(function (a, b) {
      return b.length - a.length;
    })[0] || "";
    var out = [],
      langs = {};
    function known(l) {
      return l && l !== "?";
    }
    movies.forEach(function (m) {
      if (m.id !== movie.id && (m.lang !== movie.lang && known(m.lang) && known(movie.lang) || m.name.toLowerCase().indexOf(word) < 0)) return;
      var p2 = m.id === movie.id ? me : parseMovie(m.name, catName[m.categoryId]);
      if (p2.key !== me.key) return;
      if (known(m.lang)) langs[m.lang] = 1;
      out.push({
        id: m.id,
        q: p2.label,
        rank: p2.rank,
        movie: m,
        gk: "film " + me.key
      });
    });
    if (Object.keys(langs).length > 1) out = out.filter(function (v) {
      return v.movie.lang === movie.lang;
    });
    return out.map(function (c, i) {
      return [c, i];
    }).sort(function (a, b) {
      return b[0].rank - a[0].rank || a[1] - b[1];
    }).map(function (x) {
      return x[0];
    });
  }

  // src/xmltv.js
  var HORIZON = 12 * 36e5;
  function nameKey(name) {
    var n = parseQuality(name).name.replace(/^\s*[[(|]?\s*[A-Z]{2,3}\s*[\])|:\-–]+\s*/, "");
    return normalize(n).replace(/[^\w\u0600-\u06ff+]+/g, "").replace(/_/g, "");
  }
  function xmltvTime(s) {
    var m = /^\s*(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)?\s*([+-])?(\d\d)?:?(\d\d)?/.exec(s || "");
    if (!m) return NaN;
    var utc = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0));
    return m[7] ? utc - (m[7] === "-" ? -1 : 1) * ((+m[8] || 0) * 60 + (+m[9] || 0)) * 6e4 : utc;
  }
  function text(s) {
    return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (m, d) {
      return String.fromCharCode(+d);
    }).replace(/&amp;/g, "&").trim();
  }
  function attr(tag, name) {
    var m = new RegExp("\\b" + name + `=(?:"([^"]*)"|'([^']*)')`).exec(tag);
    return m ? m[1] || m[2] || "" : "";
  }
  function inner(block, tag) {
    var m = new RegExp("<" + tag + "(?:\\s[^>]*)?>([\\s\\S]*?)</" + tag + ">").exec(block);
    return m ? text(m[1]) : "";
  }
  function xmltvParser(ids, names, now) {
    var buf = "",
      out = {},
      alias = {};
    function programme(block) {
      var tag = block.slice(0, block.indexOf(">") + 1);
      var ch = text(attr(tag, "channel")).toLowerCase();
      if (!ids[ch] && !alias[ch]) return;
      var start = xmltvTime(attr(tag, "start")),
        end = xmltvTime(attr(tag, "stop"));
      if (!(end > now) || !(start < now + HORIZON)) return;
      (out[ch] || (out[ch] = [])).push({
        title: inner(block, "title"),
        description: inner(block, "desc").slice(0, 300),
        start,
        end
      });
    }
    function channel(block) {
      var id = text(attr(block, "id")).toLowerCase();
      var rx = /<display-name(?:\s[^>]*)?>([\s\S]*?)<\/display-name>/g,
        m;
      while (id && (m = rx.exec(block))) {
        var k = nameKey(text(m[1]));
        if (k && names[k]) (alias[id] || (alias[id] = [])).push(k);
      }
    }
    return {
      feed: function feed(chunk) {
        buf += chunk;
        var pos = 0;
        for (;;) {
          var p2 = buf.indexOf("<programme", pos),
            c = buf.indexOf("<channel", pos);
          if (p2 < 0 && c < 0) {
            pos = Math.max(pos, buf.length - 12);
            break;
          }
          var isChannel = c >= 0 && (p2 < 0 || c < p2);
          var from = isChannel ? c : p2,
            close = isChannel ? "</channel>" : "</programme>";
          var end = buf.indexOf(close, from);
          if (end < 0) {
            pos = from;
            break;
          }
          end += close.length;
          var block = buf.slice(from, end);
          if (isChannel) channel(block);else programme(block);
          pos = end;
        }
        buf = buf.slice(pos);
        if (buf.length > 2e6) buf = "";
      },
      result: function result() {
        Object.keys(out).forEach(function (k) {
          out[k].sort(function (a, b) {
            return a.start - b.start;
          });
        });
        Object.keys(alias).forEach(function (id) {
          if (out[id]) alias[id].forEach(function (k) {
            if (!out["name:" + k]) out["name:" + k] = out[id];
          });
        });
        return out;
      }
    };
  }
  function _loadXmltv(url, ids, names) {
    if (!window.fetch || !window.ReadableStream || !window.TextDecoder) return Promise.reject(new Error("fetch"));
    return fetch(url).then(function (res) {
      if (!res.ok || !res.body) throw new Error("HTTP " + res.status);
      var parser = xmltvParser(ids, names, Date.now());
      var reader2 = res.body.getReader();
      return reader2.read().then(function (first) {
        if (first.done) return {};
        var gz = first.value[0] === 31 && first.value[1] === 139;
        if (gz) {
          if (!window.DecompressionStream) throw new Error("gzip");
          var raw = reader2;
          var src = new ReadableStream({
            start: function start(c) {
              c.enqueue(first.value);
            },
            pull: function pull(c) {
              return raw.read().then(function (r) {
                if (r.done) c.close();else c.enqueue(r.value);
              });
            }
          });
          reader2 = src.pipeThrough(new window.DecompressionStream("gzip")).getReader();
          first = null;
        }
        var dec = new TextDecoder("utf-8");
        function take(r) {
          if (r.done) return parser.result();
          parser.feed(dec.decode(r.value, {
            stream: true
          }));
          return new Promise(function (ok) {
            setTimeout(ok, 0);
          }).then(function () {
            return reader2.read();
          }).then(take);
        }
        return first ? take(first) : reader2.read().then(take);
      });
    });
  }

  // src/repo.js
  var listeners = [];
  var PLAYLIST = activePlaylist();
  function playlistSettings() {
    var id = PLAYLIST ? PLAYLIST.id : "s1";
    var old = id === "s1" ? store.get("settings", {}) : {};
    return store.get("playlistSettings@" + id, null) || {
      showCategories: old.showCategories || null,
      langOverrides: old.langOverrides || {}
    };
  }
  var repo = {
    source: PLAYLIST ? PLAYLIST.source : null,
    playlistId: PLAYLIST ? PLAYLIST.id : null,
    settings: Object.assign({
      liveFormat: "ts",
      hideAdult: true,
      radioCountry: "PL",
      liveQuality: "best",
      groupQuality: true,
      showCategories: null,
      // filtr języków na sekcję (null = wszystko) i ręczne poprawki języka kategorii ("movie:12": "pl")
      langFilter: {
        live: null,
        movies: null,
        series: null
      },
      langOverrides: {}
    }, store.get("settings", {}), migrateAdult(), playlistSettings(), {
      langFilter: store.get(pkey("langFilter"), null) || {
        live: null,
        movies: null,
        series: null
      }
    }),
    // ulubione, historia, postęp oglądania i filtr języków — osobno dla każdego profilu (profiles.js)
    favorites: store.get(pkey("favorites"), []),
    recent: store.get(pkey("recent"), []),
    progress: store.get(pkey("progress"), {}),
    /** Jakość wybrana ręcznie w odtwarzaczu: klucz grupy → id kanału. */
    quality: store.get(pkey("quality"), {}),
    /** Kanały, którym pomógł drugi format strumienia (HLS zamiast TS): id → 1. */
    videoFix: store.get(pkey("videoFix"), {}),
    setVideoFix: function setVideoFix(id, on) {
      if (!!this.videoFix[id] === !!on) return;
      if (on) this.videoFix[id] = 1;else delete this.videoFix[id];
      store.set(pkey("videoFix"), this.videoFix);
    },
    /** Kanały pogrupowane w wersje jakości (quality.js). */
    qIndex: {
      groups: {},
      byId: {}
    },
    account: null,
    catalog: null,
    /** Pełny katalog (przed filtrem języków). */
    fullCatalog: null,
    loading: false,
    error: null,
    epgCache: {},
    detailCache: {},
    onChange: function onChange(fn) {
      listeners.push(fn);
    },
    emit: function emit(what) {
      listeners.forEach(function (fn) {
        fn(what);
      });
    },
    saveSettings: function saveSettings() {
      var shared = Object.assign({}, this.settings);
      delete shared.langFilter;
      delete shared.showCategories;
      delete shared.langOverrides;
      store.set("playlistSettings@" + (this.playlistId || "s1"), {
        showCategories: this.settings.showCategories,
        langOverrides: this.settings.langOverrides
      });
      store.set("settings", shared);
      store.set(pkey("langFilter"), this.settings.langFilter);
    },
    api: function api() {
      return this.source && this.source.type === "xtream" ? Xtream(this.source) : null;
    },
    // ---------------- Logowanie ----------------
    /**
     * Sprawdza dane (z automatycznymi próbami http i M3U) i zapisuje playlistę.
     * opts: { add: true } — kolejna playlista, { id } — zmiana danych istniejącej; wtedy aplikację trzeba uruchomić od nowa.
     * Bez opts (pierwsze logowanie) od razu wczytuje katalog.
     */
    signIn: function signIn(input, opts) {
      opts = opts || {};
      var self = this;
      var p2;
      if (input.type === "xtream") {
        if (!input.server || !input.username) return Promise.reject(new Error(t("Uzupełnij adres serwera i login.")));
        p2 = connectXtream(Object.assign({}, input, {
          server: normalizeServer(input.server)
        }), self);
      } else {
        if (!/^https?:\/\//i.test(input.m3uUrl || "")) return Promise.reject(new Error(t("Podaj pełny link do playlisty (http…).")));
        p2 = Promise.resolve(input);
      }
      if (opts.add || opts.id) {
        return p2.then(function (cfg) {
          if (cfg.type !== "m3u") return cfg;
          return fetchM3u(cfg.m3uUrl).then(function (pl) {
            if (!pl.entries.length) throw new Error(t("Playlista jest pusta."));
            return cfg;
          }, function (e) {
            throw new Error(friendlyError(e));
          });
        }).then(function (cfg) {
          setPlaylist(activeProfile().id, savePlaylist({
            id: opts.id,
            name: opts.name || "",
            source: cfg
          }));
        });
      }
      return p2.then(function (cfg) {
        self.source = cfg;
        self.playlistId = savePlaylist({
          id: self.playlistId,
          name: opts.name || "",
          source: cfg
        });
        return self.load(true);
      }).then(function () {
        if (self.error) throw new Error(self.error);
      });
    },
    // ---------------- Katalog ----------------
    load: function load(force) {
      var self = this;
      if (!self.source) return Promise.resolve();
      if (self.catalog && !force) return Promise.resolve();
      if (self._loading) return self._loading;
      self.loading = true;
      self.error = null;
      self.emit("loading");
      var cfg = self.source;
      var job;
      if (cfg.type === "xtream") {
        var api = Xtream(cfg);
        job = Promise.all([api.login().catch(function () {
          return null;
        }), api.categories("get_live_categories"), api.live(self.settings.liveFormat), api.categories("get_vod_categories"), api.movies(), api.categories("get_series_categories"), api.series()]).then(function (r) {
          if (r[0]) self.account = r[0];
          return {
            liveCategories: r[1],
            live: r[2],
            movieCategories: r[3],
            movies: r[4].sort(function (a, b) {
              return b.added - a.added;
            }),
            seriesCategories: r[5],
            series: r[6],
            m3uEpisodes: {},
            epgUrl: null
          };
        });
      } else {
        job = fetchM3u(cfg.m3uUrl).then(function (pl) {
          if (!pl.entries.length) throw new Error(t("Playlista jest pusta."));
          return catalogFromM3u(pl);
        });
      }
      self._loading = job.then(function (cat) {
        if (self.settings.hideAdult) cat = withoutAdult(cat);
        var radioCats = {};
        cat.liveCategories.forEach(function (c) {
          if (isRadioName(c.name)) radioCats[c.id] = 1;
        });
        cat.radioChannels = cat.live.filter(function (ch) {
          return radioCats[ch.categoryId];
        });
        self.fullCatalog = cat;
        self.qIndex = indexQuality(cat.live);
        self.xmltv = null;
        self._xmltvAt = self._shortEmpty = 0;
        self._shortOk = false;
        self.epgCache = {};
        if (cfg.type !== "xtream") self.loadXmltv();
        self.catalog = self.filteredCatalog();
        self.detailCache = {};
      }).catch(function (e) {
        self.error = friendlyError(e);
      }).then(function () {
        self.loading = false;
        self._loading = null;
        self.emit("catalog");
      });
      return self._loading;
    },
    findMovie: function findMovie(id) {
      return this.catalog ? this.catalog.movies.find(function (m) {
        return m.id === id;
      }) : null;
    },
    findSeries: function findSeries(id) {
      return this.catalog ? this.catalog.series.find(function (s) {
        return s.id === id;
      }) : null;
    },
    movieDetail: function movieDetail(movie) {
      var key2 = "m" + movie.id;
      var self = this;
      if (self.detailCache[key2]) return Promise.resolve(self.detailCache[key2]);
      var api = self.api();
      var empty = {
        rating: movie.rating
      };
      var p2 = api ? api.movieDetail(movie).catch(function () {
        return empty;
      }) : Promise.resolve(empty);
      return p2.then(function (d) {
        self.detailCache[key2] = d;
        return d;
      });
    },
    seriesDetail: function seriesDetail(series) {
      var key2 = "s" + series.id;
      var self = this;
      if (self.detailCache[key2]) return Promise.resolve(self.detailCache[key2]);
      var api = self.api();
      var p2;
      if (api) {
        p2 = api.seriesDetail(series);
      } else {
        var eps = self.catalog && self.catalog.m3uEpisodes[series.id] || [];
        var seasons = {};
        eps.forEach(function (e) {
          (seasons[e.season] || (seasons[e.season] = [])).push(e);
        });
        Object.keys(seasons).forEach(function (k) {
          seasons[k].sort(function (a, b) {
            return a.number - b.number;
          });
        });
        p2 = Promise.resolve({
          seasons
        });
      }
      return p2.then(function (d) {
        self.detailCache[key2] = d;
        return d;
      });
    },
    // ---------------- Program TV ----------------
    /** Program z XMLTV: identyfikator kanału albo "name:nazwa" → lista audycji. */
    xmltv: null,
    _xmltvAt: 0,
    _shortEmpty: 0,
    _shortOk: false,
    hasEpg: function hasEpg() {
      return !!(this.api() || this.xmltv || this.xmltvUrl());
    },
    xmltvUrl: function xmltvUrl() {
      var s = this.source;
      if (!s) return null;
      return s.epgUrl || (s.type === "xtream" ? Xtream(s).xmltvUrl() : this.fullCatalog && this.fullCatalog.epgUrl) || null;
    },
    /** Wczytuje XMLTV w tle (najwyżej raz na 3 godziny). */
    loadXmltv: function loadXmltv() {
      var self = this;
      var url = self.xmltvUrl();
      if (!url || !self.fullCatalog || Date.now() - self._xmltvAt < 3 * 36e5) return;
      self._xmltvAt = Date.now();
      var ids = {},
        names = {};
      self.fullCatalog.live.forEach(function (ch) {
        if (ch.epgId) ids[ch.epgId.toLowerCase()] = 1;
        names[nameKey(ch.name)] = 1;
      });
      delete names[""];
      self._xmltvJob = _loadXmltv(url, ids, names).then(function (map) {
        self._xmltvJob = null;
        self.xmltv = map;
        self.epgCache = {};
        self.emit("epg");
      }, function () {
        self._xmltvJob = null;
      });
    },
    fromXmltv: function fromXmltv(item2) {
      var m = this.xmltv;
      if (!m) return [];
      var list = item2.epgId && m[item2.epgId.toLowerCase()];
      if (!list) this.variants(item2).some(function (v) {
        list = v.epgId && m[v.epgId.toLowerCase()];
        return list;
      });
      return (list || m["name:" + nameKey(item2.title)] || []).filter(function (p2) {
        return p2.end > Date.now();
      });
    },
    /** Program dla kanału: krótkie EPG z serwera Xtream, a gdy go nie ma — XMLTV. Pamiętane 10 minut. */
    programs: function programs(item2) {
      var self = this;
      if (!item2 || item2.kind !== "live") return Promise.resolve([]);
      var api = self.api();
      if (!api) return (self._xmltvJob || Promise.resolve()).then(function () {
        return self.fromXmltv(item2);
      });
      var id = item2.key.slice(5);
      var c = self.epgCache[id];
      var now = Date.now();
      var fresh = function fresh(list) {
        return list.filter(function (p2) {
          return p2.end > Date.now();
        });
      };
      if (c && now - c.at < 6e5 && (!c.list.length || fresh(c.list).length)) return Promise.resolve(fresh(c.list));
      if (self.epgWait[id]) return self.epgWait[id];
      var ask2 = self._shortEmpty >= 6 && !self._shortOk ? Promise.resolve([]) : api.shortEpg(id, 6).then(fresh).then(function (list) {
        if (list.length) {
          self._shortOk = true;
          return list;
        }
        var other = self.variants(item2).filter(function (v) {
          return v.id !== id && v.epgId;
        })[0];
        return other ? api.shortEpg(other.id, 6).then(fresh, function () {
          return [];
        }) : list;
      }).catch(function () {
        return [];
      });
      return self.epgWait[id] = ask2.then(function (list) {
        delete self.epgWait[id];
        if (!list.length) {
          if (++self._shortEmpty >= 3) self.loadXmltv();
          list = self.fromXmltv(item2);
        } else self._shortOk = true;
        self.epgCache[id] = {
          at: Date.now(),
          list
        };
        return list;
      });
    },
    epgWait: {},
    // ---------------- Ulubione / historia / postęp ----------------
    /** Ten sam kanał w innej jakości to wciąż ten sam ulubiony. */
    sameKey: function sameKey(a, b) {
      if (a === b) return true;
      if (!this.settings.groupQuality || a.indexOf("live:") !== 0 || b.indexOf("live:") !== 0) return false;
      var x = this.qIndex.byId[a.slice(5)],
        y = this.qIndex.byId[b.slice(5)];
      return !!(x && y && x.gk === y.gk);
    },
    isFavorite: function isFavorite(key2) {
      var self = this;
      return this.favorites.some(function (f) {
        return self.sameKey(f.key, key2);
      });
    },
    toggleFavorite: function toggleFavorite(item2) {
      var self = this;
      var rest = this.favorites.filter(function (f) {
        return !self.sameKey(f.key, item2.key);
      });
      var added = rest.length === this.favorites.length;
      this.favorites = added ? [item2].concat(rest) : rest;
      store.set(pkey("favorites"), this.favorites);
      return added;
    },
    addRecent: function addRecent(item2) {
      if (item2.kind !== "live" && item2.kind !== "radio") return;
      var self = this;
      this.recent = [item2].concat(this.recent.filter(function (r) {
        return !self.sameKey(r.key, item2.key);
      })).slice(0, 30);
      store.set(pkey("recent"), this.recent);
    },
    saveProgress: function saveProgress(item2, pos, dur) {
      if (item2.kind === "live" || item2.kind === "radio" || !(dur > 0)) return;
      this.progress[item2.key] = {
        item: item2,
        pos,
        dur,
        at: Date.now()
      };
      var keys = Object.keys(this.progress);
      if (keys.length > 300) {
        var self = this;
        keys.sort(function (a, b) {
          return self.progress[a].at - self.progress[b].at;
        });
        keys.slice(0, keys.length - 300).forEach(function (k) {
          delete self.progress[k];
        });
      }
      store.set(pkey("progress"), this.progress);
    },
    progressOf: function progressOf(key2) {
      var p2 = this.progress[key2];
      if (!p2) return null;
      return {
        pos: p2.pos,
        dur: p2.dur,
        at: p2.at,
        item: p2.item,
        fraction: p2.dur > 0 ? Math.min(1, p2.pos / p2.dur) : 0,
        finished: p2.dur > 0 && p2.pos >= p2.dur * 0.95
      };
    },
    clearHistory: function clearHistory() {
      this.progress = {};
      this.recent = [];
      store.set(pkey("progress"), {});
      store.set(pkey("recent"), []);
    },
    // ---------------- Jakość kanałów ----------------
    /** Wszystkie wersje kanału, od najlepszej. */
    variants: function variants(item2) {
      var ch = item2 && item2.kind === "live" ? this.qIndex.byId[item2.key.slice(5)] : null;
      return ch ? this.qIndex.groups[ch.gk] : [];
    },
    /** Wersja do odtworzenia: wybrana ręcznie, a jak nie — według ustawienia jakości. */
    variantFor: function variantFor(item2) {
      var list = this.variants(item2);
      if (!list.length) return null;
      var picked = this.quality[list[0].gk];
      if (!this.settings.groupQuality) return this.qIndex.byId[item2.key.slice(5)];
      return pickVariant(list, this.settings.liveQuality, item2.ids, picked);
    },
    /** id = null → z powrotem automatycznie. */
    rememberVariant: function rememberVariant(gk, id) {
      if (id) this.quality[gk] = id;else delete this.quality[gk];
      store.set(pkey("quality"), this.quality);
    },
    // ---------------- Jakość filmów ----------------
    /** Wersje tego samego filmu (4K, FHD…), od najlepszej. */
    movieVersions: function movieVersions(id) {
      var c = this.fullCatalog;
      var m = c && c.movies.find(function (x) {
        return x.id === id;
      });
      if (!m) return [];
      if (this._mv && this._mv.cat === this.catalog && this._mv.id === id) return this._mv.list;
      var names = {};
      c.movieCategories.forEach(function (x) {
        names[x.id] = x.name;
      });
      this._mv = {
        cat: this.catalog,
        id,
        list: _movieVersions(m, c.movies, names)
      };
      return this._mv.list;
    },
    /** Wersja do odtworzenia: wybrana wcześniej, a jak nie — ta, którą otwarto. */
    movieVersionFor: function movieVersionFor(id) {
      var list = this.movieVersions(id);
      var picked = list.length ? this.quality[list[0].gk] : null;
      return list.filter(function (v) {
        return v.id === picked;
      })[0] || list.filter(function (v) {
        return v.id === id;
      })[0] || null;
    },
    /** Miejsce oglądania filmu, niezależnie od wersji. */
    movieProgress: function movieProgress(id) {
      var self = this,
        best = this.progressOf("movie:" + id);
      this.movieVersions(id).forEach(function (v) {
        var p2 = self.progressOf("movie:" + v.id);
        if (p2 && (!best || p2.at > best.at)) best = p2;
      });
      return best;
    },
    dropProgress: function dropProgress(key2) {
      if (!this.progress[key2]) return;
      delete this.progress[key2];
      store.set(pkey("progress"), this.progress);
    },
    // ---------------- Języki ----------------
    /** Katalog po filtrze języków (pozycje dostają pole .lang). */
    filteredCatalog: function filteredCatalog() {
      var c = this.fullCatalog;
      if (!c) return null;
      var ov = this.settings.langOverrides || {};
      tagSection("live", c.liveCategories, c.live, ov);
      tagSection("movie", c.movieCategories, c.movies, ov);
      tagSection("series", c.seriesCategories, c.series, ov);
      var f = this.settings.langFilter || {};
      function sect(cats, items, filter) {
        if (!filter || !filter.length) return {
          cats,
          items
        };
        var kept = items.filter(function (x) {
          return passes(filter, x.lang);
        });
        var used = {};
        kept.forEach(function (x) {
          used[x.categoryId] = 1;
        });
        return {
          cats: cats.filter(function (x) {
            return used[x.id];
          }),
          items: kept
        };
      }
      var l = sect(c.liveCategories, c.live, f.live);
      var m = sect(c.movieCategories, c.movies, f.movies);
      var s = sect(c.seriesCategories, c.series, f.series);
      return Object.assign({}, c, {
        liveCategories: l.cats,
        live: l.items,
        movieCategories: m.cats,
        movies: m.items,
        seriesCategories: s.cats,
        series: s.items
      });
    },
    /** Ponowne przefiltrowanie (bez pobierania playlisty). silent = bez odświeżania ekranu. */
    applyLanguages: function applyLanguages(silent) {
      this.saveSettings();
      if (!this.fullCatalog) return;
      this.catalog = this.filteredCatalog();
      if (!silent) this.emit("catalog");
    },
    /** section: "live" | "movies" | "series" */
    langFilter: function langFilter(section) {
      var f = (this.settings.langFilter || {})[section];
      return f && f.length ? f : null;
    },
    setLangFilter: function setLangFilter(section, codes, silent) {
      if (!this.settings.langFilter) this.settings.langFilter = {};
      this.settings.langFilter[section] = codes && codes.length ? codes.slice() : null;
      this.applyLanguages(silent);
    },
    /** Ręczny język kategorii (code = null → automatycznie). */
    setCategoryLang: function setCategoryLang(section, catId, code, silent) {
      var ov = this.settings.langOverrides || (this.settings.langOverrides = {});
      var key2 = sectionPrefix(section) + ":" + catId;
      if (code) ov[key2] = code;else delete ov[key2];
      this.applyLanguages(silent);
    },
    /** Kategorie i pozycje sekcji przed filtrem. */
    sectionAll: function sectionAll(section) {
      var c = this.fullCatalog;
      if (!c) return {
        cats: [],
        items: []
      };
      if (section === "live") return {
        cats: c.liveCategories,
        items: c.live
      };
      if (section === "movies") return {
        cats: c.movieCategories,
        items: c.movies
      };
      return {
        cats: c.seriesCategories,
        items: c.series
      };
    },
    langStats: function langStats(section) {
      return languageCounts(this.sectionAll(section).items);
    },
    // ---------------- Show ----------------
    allShowCandidates: function allShowCandidates() {
      var c = this.catalog;
      if (!c) return [];
      return c.movieCategories.map(function (x) {
        return {
          key: "movie:" + x.id,
          id: x.id,
          name: x.name,
          isSeries: false
        };
      }).concat(c.seriesCategories.map(function (x) {
        return {
          key: "series:" + x.id,
          id: x.id,
          name: x.name,
          isSeries: true
        };
      }));
    },
    autoShowKeys: function autoShowKeys() {
      return this.allShowCandidates().filter(function (cat) {
        var n = normalize(cat.name);
        return SHOW_WORDS.some(function (w) {
          return n.indexOf(w) >= 0;
        });
      }).map(function (c) {
        return c.key;
      });
    },
    showCategories: function showCategories() {
      var keys = this.settings.showCategories || this.autoShowKeys();
      return this.allShowCandidates().filter(function (c) {
        return keys.indexOf(c.key) >= 0;
      });
    },
    // ---------------- Wyszukiwanie ----------------
    search: function search(q2) {
      var c = this.catalog;
      var n = normalize(q2.trim());
      if (!c || n.length < 2) return {
        live: [],
        movies: [],
        series: []
      };
      function pick(arr) {
        var out = [];
        for (var i = 0; i < arr.length && out.length < 40; i++) if (normalize(arr[i].name).indexOf(n) >= 0) out.push(arr[i]);
        return out;
      }
      return {
        live: pick(c.live),
        movies: pick(c.movies),
        series: pick(c.series)
      };
    }
  };
  function sectionPrefix(section) {
    return section === "movies" ? "movie" : section;
  }
  var SHOW_WORDS = ["show", "program", "reality", "talk", "rozrywk", "entertain", "dokument", "documentar", "kabaret", "stand-up", "stand up", "standup", "teleturniej", "quiz", "magazyn", "lifestyle", "kulinar", "cooking", "travel", "podroz", "variety", "برامج", "منوعات", "وثائقي", "عروض"];
  var ADULT = ["xxx", "adult", "18+", "+18", "18 +", "+ 18", "(18)", "[18]", "porn", "erotic", "erotik", "erotyk", "dla doroslych", "doroslych", "for adults", "playboy", "hustler", "brazzers", "dorcel", "redlight", "red light", "private tv", "vivid", "penthouse", "babes", "blue hustler", "xxl tv", "nsfw", "للكبار"];
  function migrateAdult() {
    var saved = store.get("settings", {});
    if (saved.adultHiddenByDefault) return {};
    saved.hideAdult = true;
    saved.adultHiddenByDefault = true;
    store.set("settings", saved);
    return {
      hideAdult: true,
      adultHiddenByDefault: true
    };
  }
  function isAdult(name) {
    var n = normalize(name);
    return ADULT.some(function (w) {
      return n.indexOf(w) >= 0;
    });
  }
  function withoutAdult(c) {
    function split(cats) {
      var blocked = {};
      var kept = cats.filter(function (x) {
        if (isAdult(x.name)) {
          blocked[x.id] = 1;
          return false;
        }
        return true;
      });
      return {
        kept,
        blocked
      };
    }
    var l = split(c.liveCategories),
      m = split(c.movieCategories),
      s = split(c.seriesCategories);
    return Object.assign({}, c, {
      liveCategories: l.kept,
      live: c.live.filter(function (x) {
        return !l.blocked[x.categoryId] && !isAdult(x.name);
      }),
      movieCategories: m.kept,
      movies: c.movies.filter(function (x) {
        return !m.blocked[x.categoryId] && !isAdult(x.name);
      }),
      seriesCategories: s.kept,
      series: c.series.filter(function (x) {
        return !s.blocked[x.categoryId] && !isAdult(x.name);
      })
    });
  }
  function friendlyError(e) {
    if (!e) return t("Wystąpił nieznany błąd.");
    if (e.isHttp && e.status === 0) return e.message === t("Brak połączenia z serwerem") ? t("Nie można połączyć się z serwerem. Sprawdź adres (http/https, port) i internet.") : e.message;
    return e.message || t("Wystąpił nieznany błąd.");
  }
  function connectXtream(cfg, self) {
    var servers = [cfg.server];
    if (/^https:\/\//i.test(cfg.server)) servers.push("http://" + cfg.server.slice(8));
    var reachable = null;
    var lastError = null;
    function tryServer(i) {
      if (i >= servers.length) return fallbackM3u();
      var candidate = Object.assign({}, cfg, {
        server: servers[i]
      });
      return Xtream(candidate).login().then(function (acc) {
        self.account = acc;
        return candidate;
      }, function (e) {
        lastError = e;
        if (e.auth) throw e;
        if (e.isHttp && e.status > 0 || e.notXtream || e.notJson) reachable = reachable || servers[i];
        return tryServer(i + 1);
      });
    }
    function fallbackM3u() {
      if (!reachable) throw new Error(friendlyError(lastError));
      var api = Xtream(Object.assign({}, cfg, {
        server: reachable
      }));
      var url = api.m3uUrl(self.settings.liveFormat);
      return httpText(url, 6e4).then(function (txt) {
        if (txt.replace(/^﻿/, "").trim().indexOf("#EXTM3U") !== 0) throw new Error("x");
        return Object.assign({}, cfg, {
          type: "m3u",
          server: reachable,
          m3uUrl: url,
          epgUrl: cfg.epgUrl || api.xmltvUrl()
        });
      }).catch(function () {
        var code = lastError && lastError.isHttp && lastError.status ? " (HTTP " + lastError.status + ")" : "";
        throw new Error(t("Serwer odpowiada, ale nie przyjmuje logowania pod tym adresem{code}. Sprawdź dane i adres serwera albo użyj linku M3U.", {
          code
        }));
      });
    }
    return tryServer(0);
  }

  // src/items.js
  function liveItem(ch) {
    return {
      key: "live:" + ch.id,
      kind: "live",
      title: ch.name,
      url: ch.url,
      image: ch.logo,
      epgId: ch.epgId,
      quals: ch.q ? [ch.q] : []
    };
  }
  function liveItems(channels) {
    if (!repo.settings.groupQuality) return channels.map(liveItem);
    var out = [],
      seen = {};
    channels.forEach(function (ch) {
      var it = seen[ch.gk];
      if (!it) {
        it = seen[ch.gk] = liveItem(ch);
        it.title = ch.base || ch.name;
        it.ids = [];
        it.found = [];
        out.push(it);
      }
      it.ids.push(ch.id);
      it.found.push(ch);
      if (!it.image && ch.logo) it.image = ch.logo;
    });
    out.forEach(function (it) {
      var quals = [];
      it.found.sort(function (a, b) {
        return b.rank - a.rank;
      }).forEach(function (c) {
        if (c.q && quals.indexOf(c.q) < 0) quals.push(c.q);
      });
      it.quals = quals;
      delete it.found;
    });
    return out;
  }
  function freshLive(item2) {
    var list = repo.variants(item2);
    if (!list.length) return item2;
    if (!repo.settings.groupQuality) return liveItem(repo.qIndex.byId[item2.key.slice(5)]);
    var it = liveItems(list)[0];
    it.key = item2.key;
    delete it.ids;
    return it;
  }
  function qualityTags(item2) {
    var q2 = item2.quals || [];
    return q2.length ? '<span class="qtags">' + q2.slice(0, 3).map(function (x) {
      return "<i" + (/4K|8K|RAW/.test(x) ? ' class="top"' : "") + ">" + esc(x) + "</i>";
    }).join("") + "</span>" : "";
  }
  function movieItem(m) {
    return {
      key: "movie:" + m.id,
      kind: "movie",
      title: m.name,
      url: m.url,
      image: m.poster
    };
  }
  function seriesItem(s) {
    return {
      key: "series:" + s.id,
      kind: "series",
      title: s.name,
      url: "",
      image: s.poster
    };
  }
  function episodeItem(ep, s) {
    var se = "S" + String(ep.season).padStart(2, "0") + "E" + String(ep.number).padStart(2, "0");
    return {
      key: "episode:" + ep.id,
      kind: "episode",
      title: s.name,
      url: ep.url,
      image: ep.image || s.poster,
      subtitle: se + " · " + ep.title,
      parentId: s.id
    };
  }
  function radioItem(st) {
    return {
      key: "radio:" + st.id,
      kind: "radio",
      title: st.name,
      url: st.url,
      image: st.logo,
      subtitle: st.tags,
      country: st.country
    };
  }
  function catalogGate(main2, onRetryFocus) {
    if (repo.catalog) return true;
    if (repo.error && !repo.loading) {
      main2.innerHTML = "";
      var box2 = el('<div class="center-msg"><p>' + esc(repo.error) + '</p><div class="row-btns"><div class="btn f">' + t("Spróbuj ponownie") + "</div></div></div>");
      box2.querySelector(".btn").onEnter = function () {
        repo.load(true);
      };
      main2.appendChild(box2);
      if (onRetryFocus) nav.focusFirst(box2);
      return false;
    }
    main2.innerHTML = '<div class="center-msg"><div class="spinner"></div><p>' + t("Wczytywanie kanałów, filmów i seriali…") + "</p></div>";
    if (!repo.loading) repo.load();
    return false;
  }

  // src/rds.js
  var SCAN_LIMIT = 4e5;
  function decodeBytes(bytes, legacy) {
    try {
      return new TextDecoder("utf-8", {
        fatal: true
      }).decode(bytes);
    } catch (e) {
      try {
        return new TextDecoder(legacy || "windows-1250").decode(bytes);
      } catch (e2) {
        return "";
      }
    }
  }
  function parseIcy(block) {
    var m = /StreamTitle='([\s\S]*?)';/.exec(block) || /StreamTitle='([^\0]*?)'?\0*$/.exec(block);
    return m ? cleanTitle(m[1]) : null;
  }
  function cleanTitle(s) {
    var x = String(s || "").replace(/\0/g, "");
    var inner2 = /\btext="([^"]+)"/.exec(x);
    if (inner2) x = x.split(/\s*-?\s*text="/)[0] + " - " + inner2[1];
    x = x.replace(/&amp;/g, "&").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ").trim();
    x = x.replace(/^[-–\s]+|[-–\s]+$/g, "");
    if (x.length < 2 || /^https?:\/\//i.test(x) || /^(unknown|n\/a|advert:?)$/i.test(x)) return "";
    return x.replace(/ - /, " – ");
  }
  function icyReader(metaint, onBlock) {
    var left = metaint,
      need = 0,
      buf = null,
      got = 0,
      tail = new Uint8Array(0);
    var MARK = [83, 116, 114, 101, 97, 109, 84, 105, 116, 108, 101, 61, 39];
    function scan(chunk) {
      var all = new Uint8Array(tail.length + chunk.length);
      all.set(tail);
      all.set(chunk, tail.length);
      var from = 0;
      for (var i = 0; i + MARK.length < all.length; i++) {
        var ok = true;
        for (var k = 0; k < MARK.length; k++) if (all[i + k] !== MARK[k]) {
          ok = false;
          break;
        }
        if (!ok) continue;
        var end = -1;
        for (var j = i + MARK.length; j + 1 < all.length && j < i + 4080; j++) if (all[j] === 39 && all[j + 1] === 59) {
          end = j + 2;
          break;
        }
        if (end < 0) {
          tail = all.slice(i, i + 4080);
          return;
        }
        onBlock(all.slice(i, end));
        i = end;
        from = end;
      }
      tail = all.slice(Math.max(from, all.length - MARK.length));
    }
    return function (chunk) {
      if (!metaint) return scan(chunk);
      var p2 = 0;
      while (p2 < chunk.length) {
        if (need) {
          var n = Math.min(need - got, chunk.length - p2);
          buf.set(chunk.subarray(p2, p2 + n), got);
          got += n;
          p2 += n;
          if (got === need) {
            onBlock(buf);
            need = 0;
            left = metaint;
          }
        } else if (left > 0) {
          var s = Math.min(left, chunk.length - p2);
          left -= s;
          p2 += s;
        } else {
          need = chunk[p2++] * 16;
          got = 0;
          if (need) buf = new Uint8Array(need);else left = metaint;
        }
      }
    };
  }
  function hlsTitle(text2) {
    var lines = text2.split(/\r?\n/).filter(function (l) {
      return l.indexOf("#EXTINF") === 0;
    });
    for (var i = lines.length - 1; i >= 0; i--) {
      var a = /artist="([^"]+)"/i.exec(lines[i]),
        b = /title="([^"]+)"/i.exec(lines[i]);
      if (b) return cleanTitle((a ? a[1] + " - " : "") + b[1]);
      var rest = lines[i].slice(lines[i].indexOf(",") + 1).trim();
      if (rest.indexOf(" - ") > 0) return cleanTitle(rest);
    }
    return "";
  }
  function origin(url) {
    var m = /^(https?:\/\/[^/?#]+)([^?#]*)/i.exec(url);
    return m ? {
      base: m[1],
      path: m[2] || "/"
    } : null;
  }
  function statusTitle(json, path) {
    if (json && json.icestats) {
      var src = [].concat(json.icestats.source || []);
      var hit = src.filter(function (s) {
        return s.listenurl && s.listenurl.replace(/^https?:\/\/[^/]+/, "") === path;
      })[0] || (src.length === 1 ? src[0] : null);
      if (!hit) return "";
      return cleanTitle((hit.artist ? hit.artist + " - " : "") + (hit.title || hit.yp_currently_playing || ""));
    }
    if (json && json.streams) {
      var st = json.streams.filter(function (s) {
        return s.streampath === path;
      })[0] || (json.streams.length === 1 ? json.streams[0] : null);
      return st ? cleanTitle(st.songtitle) : "";
    }
    return json && json.songtitle ? cleanTitle(json.songtitle) : "";
  }
  function watchRds(url, legacy, onText) {
    var stopped = false,
      timer = null,
      ctrl = null,
      last = null;
    function emit(x) {
      if (stopped || x == null || x === last) return;
      last = x;
      onText(x);
    }
    function later(fn, ms) {
      if (!stopped) timer = setTimeout(fn, ms);
    }
    function hls(u) {
      if (stopped) return;
      httpText(u, 1e4).then(function (text2) {
        if (text2.indexOf("#EXT-X-STREAM-INF") >= 0) {
          var line = text2.split(/\r?\n/).filter(function (l) {
            return l && l.charAt(0) !== "#";
          })[0];
          return line ? hls(new URL(line, u).href) : null;
        }
        emit(hlsTitle(text2) || null);
        later(function () {
          hls(u);
        }, 12e3);
      }).catch(function () {
        later(function () {
          hls(u);
        }, 3e4);
      });
    }
    function status() {
      var o = origin(url);
      if (!o || stopped) return;
      var urls = [o.base + "/status-json.xsl", o.base + "/statistics?json=1", o.base + "/stats?sid=1&json=1"];
      (function next(i) {
        if (stopped) return;
        if (i >= urls.length) return;
        httpText(urls[i], 8e3).then(function (txt) {
          var title = statusTitle(JSON.parse(txt), o.path);
          if (!title) return next(i + 1);
          emit(title);
          later(function () {
            next(i);
          }, 2e4);
        }).catch(function () {
          next(i + 1);
        });
      })(0);
    }
    function icy() {
      if (stopped) return;
      if (!window.fetch || !window.AbortController || !window.ReadableStream || !window.TextDecoder) return status();
      ctrl = new AbortController();
      var found = false,
        read = 0;
      fetch(url, {
        headers: {
          "Icy-MetaData": "1"
        },
        signal: ctrl.signal,
        cache: "no-store"
      }).then(function (res) {
        if (!res.ok || !res.body) throw new Error("HTTP " + res.status);
        var feed = icyReader(parseInt(res.headers.get("icy-metaint"), 10) || 0, function (block) {
          var x = parseIcy(decodeBytes(block, legacy));
          if (x === null) return;
          if (x) found = true;
          emit(x);
        });
        var reader2 = res.body.getReader();
        return function pump2() {
          return reader2.read().then(function (r) {
            if (stopped) return;
            if (r.done) {
              later(icy, 15e3);
              return;
            }
            read += r.value.length;
            feed(r.value);
            if (!found && read > SCAN_LIMIT) {
              ctrl.abort();
              status();
              return;
            }
            return pump2();
          });
        }();
      }).catch(function () {
        if (stopped) return;
        if (found) later(icy, 15e3);else status();
      });
    }
    if (/\.m3u8(\?|$)/i.test(url)) hls(url);else icy();
    return function () {
      stopped = true;
      clearTimeout(timer);
      if (ctrl) try {
        ctrl.abort();
      } catch (e) {}
    };
  }

  // src/rowepg.js
  var queue = [];
  var running = 0;
  function pump() {
    while (running < 3 && queue.length) {
      var job = queue.shift();
      if (!document.body.contains(job.box)) continue;
      running++;
      (function (j) {
        var done = function done() {
          running--;
          pump();
        };
        repo.programs(j.item).then(function (list) {
          draw(j.box, list);
          done();
        }, done);
      })(job);
    }
  }
  function nowNext(list) {
    var now = Date.now();
    return {
      cur: list.filter(function (p2) {
        return p2.start <= now && p2.end > now;
      })[0],
      next: list.filter(function (p2) {
        return p2.start > now;
      })[0]
    };
  }
  function draw(box2, list) {
    var x = nowNext(list),
      html = "";
    if (x.cur) {
      var pct = Math.round((Date.now() - x.cur.start) / (x.cur.end - x.cur.start) * 100);
      html = '<div class="re-now">' + formatTime(x.cur.start) + "  " + esc(x.cur.title) + '</div><div class="re-bar"><div style="width:' + pct + '%"></div></div>';
    } else if (x.next) html = '<div class="re-now">' + esc(t("Następnie")) + " " + formatTime(x.next.start) + "  " + esc(x.next.title) + "</div>";
    if (box2._epg !== html) {
      box2._epg = html;
      box2.innerHTML = html;
    }
  }
  function requestEpg(box2, item2) {
    if (repo.hasEpg() && item2.kind === "live") {
      queue.push({
        box: box2,
        item: item2
      });
      pump();
    }
  }
  function listEpg(container, items) {
    var timer = null;
    container._epgItems = items;
    function update() {
      if (!document.body.contains(container) || container._epgItems !== items) {
        clearInterval(tick);
        return;
      }
      var a = container.children[0],
        b = container.children[1];
      if (!a || !repo.hasEpg()) return;
      var pitch = b ? b.offsetTop - a.offsetTop : 96;
      if (!(pitch > 10)) return;
      var from = Math.max(0, Math.floor((container.scrollTop - a.offsetTop + container.offsetTop) / pitch) - 1);
      var to = Math.min(container.children.length, from + Math.ceil(container.clientHeight / pitch) + 3);
      var wanted = [];
      for (var i = from; i < to; i++) {
        var box2 = container.children[i] && container.children[i].querySelector(".row-epg");
        if (box2 && items[i]) wanted.push({
          box: box2,
          item: items[i]
        });
      }
      queue = queue.filter(function (j) {
        return !container.contains(j.box);
      }).concat(wanted);
      pump();
    }
    function soon() {
      clearTimeout(timer);
      timer = setTimeout(update, 250);
    }
    if (container._epgScroll) container.removeEventListener("scroll", container._epgScroll);
    container._epgScroll = soon;
    container.addEventListener("scroll", soon);
    clearInterval(container._epgTick);
    var tick = container._epgTick = setInterval(update, 6e4);
    container._epgUpdate = soon;
    soon();
  }
  repo.onChange(function (what) {
    if (what !== "epg") return;
    document.querySelectorAll(".chan-list, .p-list-items").forEach(function (c) {
      if (c._epgUpdate) c._epgUpdate();
    });
  });

  // src/tracks.js
  var LANGS = {
    "Polski": "pl pol",
    "Angielski": "en eng",
    "Arabski": "ar ara",
    "Niemiecki": "de ger deu",
    "Francuski": "fr fre fra",
    "Hiszpański": "es spa",
    "Włoski": "it ita",
    "Portugalski": "pt por",
    "Rosyjski": "ru rus",
    "Ukraiński": "uk ukr",
    "Turecki": "tr tur",
    "Niderlandzki": "nl dut nld",
    "Szwedzki": "sv swe",
    "Norweski": "no nor nb nob nn nno",
    "Duński": "da dan",
    "Fiński": "fi fin",
    "Islandzki": "is ice isl",
    "Czeski": "cs cze ces",
    "Słowacki": "sk slo slk",
    "Węgierski": "hu hun",
    "Rumuński": "ro rum ron",
    "Bułgarski": "bg bul",
    "Chorwacki": "hr hrv scr",
    "Serbski": "sr srp scc",
    "Bośniacki": "bs bos",
    "Słoweński": "sl slv",
    "Macedoński": "mk mac mkd",
    "Albański": "sq alb sqi",
    "Grecki": "el gre ell",
    "Litewski": "lt lit",
    "Łotewski": "lv lav",
    "Estoński": "et est",
    "Kataloński": "ca cat",
    "Baskijski": "eu baq eus",
    "Galicyjski": "gl glg",
    "Hebrajski": "he heb iw",
    "Perski": "fa per fas",
    "Kurdyjski": "ku kur",
    "Urdu": "ur urd",
    "Hindi": "hi hin",
    "Bengalski": "bn ben",
    "Tamilski": "ta tam",
    "Telugu": "te tel",
    "Malajalam": "ml mal",
    "Chiński": "zh chi zho cmn yue",
    "Japoński": "ja jpn",
    "Koreański": "ko kor",
    "Tajski": "th tha",
    "Wietnamski": "vi vie",
    "Indonezyjski": "id ind in",
    "Malajski": "ms may msa",
    "Filipiński": "tl tgl fil",
    "Gruziński": "ka geo kat",
    "Ormiański": "hy arm hye",
    "Azerski": "az aze",
    "Łaciński": "la lat"
  };
  var BY_CODE = {};
  Object.keys(LANGS).forEach(function (n) {
    LANGS[n].split(" ").forEach(function (c) {
      BY_CODE[c] = n;
    });
  });
  function trackLang(code) {
    var c = String(code || "").replace(/[^\w-]/g, "").toLowerCase();
    if (!c || /^(und|unk|undefined|unknown|none|null|mis|mul|zxx|qaa|xxx)$/.test(c)) return "";
    var p2 = c.split(/[-_]/);
    var n = BY_CODE[p2[0]];
    if (!n) return c.length > 3 ? c.charAt(0).toUpperCase() + c.slice(1) : c.toUpperCase();
    return t(n) + (p2[1] ? " (" + p2[1].toUpperCase() + ")" : "");
  }
  function parseExtra(s) {
    if (s && _typeof(s) === "object") return s;
    try {
      return JSON.parse(s) || {};
    } catch (e) {}
    var out = {};
    String(s || "").replace(/["']?(\w+)["']?\s*[:=]\s*["']?([^"',}]*)/g, function (_, k, v) {
      out[k] = v.trim();
      return "";
    });
    return out;
  }
  function field(e, re2) {
    var k = Object.keys(e).filter(function (x) {
      return re2.test(x) && e[x] !== null && String(e[x]).trim();
    })[0];
    return k ? String(e[k]).trim() : "";
  }
  function channelsName(n) {
    n = Number(n) || 0;
    return n === 1 ? "mono" : n === 2 ? "stereo" : n === 6 ? "5.1" : n === 8 ? "7.1" : "";
  }
  function trackRows(type, list, file) {
    var extra = matchFile(type, list, file);
    var seen = {};
    return list.map(function (x, i) {
      var f = extra[i] || {};
      var lang = trackLang(x.lang) || trackLang(f.lang);
      var name = lang || (type === "TEXT" ? t("Napisy {n}", {
        n: i + 1
      }) : t("Ścieżka {n}", {
        n: i + 1
      }));
      var title = String(f.name || "").trim();
      if (f.forced && !/forced|wymusz/i.test(title)) title = (title ? title + " · " : "") + t("wymuszone");
      if (title && title.toLowerCase() !== name.toLowerCase()) name += " · " + title;
      seen[name] = (seen[name] || 0) + 1;
      if (seen[name] > 1) name += " (" + seen[name] + ")";
      var note = [type === "AUDIO" ? channelsName(x.channels || f.channels) : "", lang || title ? "" : t("język nieoznaczony")].filter(Boolean).join(" · ");
      return {
        index: x.index,
        name,
        note
      };
    });
  }
  function matchFile(type, list, file) {
    var a = file ? type === "TEXT" ? file.text : file.audio : [];
    if (a.length !== list.length && type === "TEXT") a = a.filter(function (x) {
      return !x.picture;
    });
    return a.length === list.length ? a : [];
  }
  function rangeGet(url, from, len) {
    return new Promise(function (resolve, reject) {
      var x = new XMLHttpRequest();
      x.open("GET", url, true);
      x.responseType = "arraybuffer";
      x.timeout = 15e3;
      x.setRequestHeader("Range", "bytes=" + from + "-" + (from + len - 1));
      x.onreadystatechange = function () {
        if (x.readyState === 2 && x.status !== 206) {
          x.abort();
          reject(new Error("range"));
        }
      };
      x.onload = function () {
        resolve(new Uint8Array(x.response));
      };
      x.onerror = x.ontimeout = function () {
        reject(new Error("net"));
      };
      x.send();
    });
  }
  function reader(url, get2) {
    var parts = [],
      asked = 0;
    return function (from, len) {
      var p2 = parts.filter(function (q2) {
        return from >= q2.from && from + len <= q2.from + q2.data.length;
      })[0];
      if (p2) return Promise.resolve(p2.data.subarray(from - p2.from, from - p2.from + len));
      if (++asked > 14 || len > 15e5) return Promise.reject(new Error("limit"));
      return get2(url, from, Math.max(len, asked === 1 ? 262144 : 65536)).then(function (d) {
        parts.push({
          from,
          data: d
        });
        return d.subarray(0, Math.min(len, d.length));
      });
    };
  }
  function readTracks(url, get2) {
    var read = reader(url, get2 || rangeGet);
    return read(0, 16).then(function (b) {
      if (b[0] === 26 && b[1] === 69 && b[2] === 223 && b[3] === 163) return mkv(read);
      if (/^(ftyp|moov|mdat|free|skip|wide)$/.test(ascii(b, 4, 4))) return mp4(read, 0, 0);
      throw new Error("format");
    });
  }
  function ascii(b, at, n) {
    var s = "";
    for (var i = at; i < at + n && i < b.length; i++) s += String.fromCharCode(b[i]);
    return s;
  }
  function utf8(b) {
    var s = ascii(b, 0, b.length).replace(/\0+$/, "");
    try {
      return decodeURIComponent(escape(s));
    } catch (e) {
      return s;
    }
  }
  function uint(b, at, n) {
    var v = 0;
    for (var i = 0; i < n; i++) v = v * 256 + (b[at + i] || 0);
    return v;
  }
  function ebml(b, at) {
    var f = b[at],
      n = 1,
      m = 128;
    while (n <= 4 && !(f & m)) {
      n++;
      m >>= 1;
    }
    if (n > 4) return null;
    var id = uint(b, at, n),
      p2 = at + n,
      k = 1;
    f = b[p2];
    m = 128;
    while (k <= 8 && !(f & m)) {
      k++;
      m >>= 1;
    }
    if (k > 8) return null;
    var size2 = f & m - 1,
      ones = size2 === m - 1;
    for (var i = 1; i < k; i++) {
      size2 = size2 * 256 + b[p2 + i];
      if (b[p2 + i] !== 255) ones = false;
    }
    return {
      id,
      size: ones ? -1 : size2,
      len: n + k
    };
  }
  function children(b, fn) {
    for (var at = 0; at < b.length;) {
      var e = ebml(b, at);
      if (!e || e.size < 0) return;
      fn(e.id, b.subarray(at + e.len, at + e.len + e.size));
      at += e.len + e.size;
    }
  }
  function mkv(read) {
    function step(at, n) {
      if (n > 40) throw new Error("brak ścieżek");
      return read(at, 12).then(function (b) {
        var e = ebml(b, 0);
        if (!e || e.id === 524531317) throw new Error("brak ścieżek");
        if (e.id === 408125543) return step(at + e.len, n + 1);
        if (e.id === 374648427) return read(at + e.len, e.size).then(mkvTracks);
        if (e.size < 0) throw new Error("rozmiar");
        return step(at + e.len + e.size, n + 1);
      });
    }
    return step(0, 0);
  }
  function mkvTracks(b) {
    var out = {
      audio: [],
      text: [],
      video: null
    };
    children(b, function (id, entry) {
      if (id !== 174) return;
      var type = 0,
        lang = "eng",
        bcp = "",
        x = {
          name: "",
          codec: ""
        },
        w = 0,
        h = 0;
      children(entry, function (i, d) {
        if (i === 131) type = uint(d, 0, d.length);else if (i === 2274716) lang = utf8(d);else if (i === 2274717) bcp = utf8(d);else if (i === 21358) x.name = utf8(d);else if (i === 134) x.codec = utf8(d);else if (i === 21930) x.forced = !!uint(d, 0, d.length);else if (i === 224) children(d, function (j, v) {
          if (j === 176) w = uint(v, 0, v.length);
          if (j === 186) h = uint(v, 0, v.length);
        });else if (i === 225) children(d, function (j, v) {
          if (j === 159) x.channels = uint(v, 0, v.length);
        });
      });
      x.lang = bcp || lang;
      if (type === 1 && !out.video && w && h) out.video = {
        w,
        h
      };
      if (type === 2) out.audio.push(x);
      if (type === 17) {
        x.picture = !/^S_TEXT/.test(x.codec);
        out.text.push(x);
      }
    });
    return out;
  }
  function box(b, at) {
    var size2 = uint(b, at, 4),
      len = 8;
    if (size2 === 1) {
      size2 = uint(b, at + 8, 8);
      len = 16;
    }
    return {
      type: ascii(b, at + 4, 4),
      size: size2,
      len
    };
  }
  function mp4(read, at, n) {
    if (n > 12) throw new Error("brak moov");
    return read(at, 16).then(function (b) {
      var x = box(b, 0);
      if (x.size < 8) throw new Error("brak moov");
      if (x.type !== "moov") return mp4(read, at + x.size, n + 1);
      var out = {
        audio: [],
        text: [],
        video: null
      };
      function next(p2) {
        if (p2 + 8 > at + x.size) return out;
        return read(p2, 8).then(function (h) {
          var c = box(h, 0);
          if (c.size < 8) return out;
          if (c.type !== "trak") return next(p2 + c.size);
          return read(p2 + 8, Math.min(c.size - 8, 4096)).then(function (d) {
            mp4Track(d, out);
            return next(p2 + c.size);
          });
        });
      }
      return next(at + x.len);
    });
  }
  function mp4Track(b, out) {
    var w = 0,
      h = 0,
      lang = "",
      kind = "";
    (function walk(from, to) {
      for (var p2 = from; p2 + 8 <= to;) {
        var c = box(b, p2),
          s = p2 + c.len,
          e = p2 + c.size;
        if (c.size < 8) return;
        if (c.type === "tkhd" && e <= b.length) {
          w = uint(b, e - 8, 2);
          h = uint(b, e - 4, 2);
        } else if (c.type === "mdia") walk(s, Math.min(e, b.length));else if (c.type === "mdhd") {
          var v = uint(b, s + (b[s] === 1 ? 32 : 20), 2);
          if (v >= 1024 && v !== 32767) lang = [10, 5, 0].map(function (k) {
            return String.fromCharCode((v >> k & 31) + 96);
          }).join("");
        } else if (c.type === "hdlr") kind = ascii(b, s + 8, 4);
        p2 = e;
      }
    })(0, b.length);
    if (kind === "vide" && !out.video && w && h) out.video = {
      w,
      h
    };
    if (kind === "soun") out.audio.push({
      lang,
      name: ""
    });
    if (/^(text|sbtl|subt)$/.test(kind)) out.text.push({
      lang,
      name: ""
    });
  }
  function sizeClass(s) {
    if (!s || !s.w || !s.h) return "";
    return s.w >= 7e3 || s.h >= 4e3 ? "8K" : s.w >= 3200 || s.h >= 2e3 ? "4K" : s.w >= 1800 || s.h >= 1e3 ? "FHD" : s.w >= 1200 || s.h >= 700 ? "HD" : "SD";
  }
  function sizeText(s) {
    return s && s.w && s.h ? s.w + "×" + s.h : s && s.h ? s.h + "p" : "";
  }

  // src/player.js
  function avplayEngine() {
    var av = window.webapis.avplay;
    var paused = false;
    var ready = false;
    var session = 0;
    return {
      name: "avplay",
      open: function open(url, startMs, video, cb) {
        var my = ++session;
        var mine = function mine(fn) {
          return function (a, b) {
            if (my === session) fn(a, b);
          };
        };
        ready = false;
        try {
          av.stop();
        } catch (e) {}
        try {
          av.close();
        } catch (e) {}
        paused = false;
        try {
          av.open(url);
          av.setListener({
            onbufferingstart: mine(function () {
              cb.onBuffering(true);
            }),
            onbufferingprogress: function onbufferingprogress() {},
            onbufferingcomplete: mine(function () {
              cb.onBuffering(false);
            }),
            onstreamcompleted: mine(function () {
              cb.onEnd();
            }),
            oncurrentplaytime: function oncurrentplaytime() {},
            onevent: function onevent() {},
            onerror: mine(function (e) {
              cb.onError(String(e));
            }),
            onsubtitlechange: mine(function (dur, text2) {
              if (cb.onSubtitle) cb.onSubtitle(text2, Number(dur) || 0);
            }),
            ondrmevent: function ondrmevent() {}
          });
          if (video) {
            av.setDisplayRect(0, 0, 1920, 1080);
            engine.setAspect(aspect);
          } else {
            try {
              av.setDisplayRect(0, 0, 1, 1);
            } catch (e) {}
          }
          cb.onBuffering(true);
          av.prepareAsync(function () {
            if (my !== session) return;
            function go() {
              if (my !== session) return;
              try {
                av.play();
              } catch (e) {
                cb.onError(String(e));
                return;
              }
              ready = true;
              cb.onBuffering(false);
              cb.onReady();
            }
            if (startMs > 0) {
              try {
                av.seekTo(startMs, go, go);
              } catch (e) {
                go();
              }
            } else {
              go();
            }
          }, function (err) {
            if (my !== session) return;
            cb.onError(String(err && err.name || err));
          });
        } catch (e) {
          cb.onError(String(e && e.name || e));
        }
      },
      stop: function stop() {
        session++;
        ready = false;
        paused = false;
        try {
          av.stop();
        } catch (e) {}
        try {
          av.close();
        } catch (e) {}
      },
      isReady: function isReady() {
        return ready;
      },
      pause: function pause() {
        if (!ready) return;
        try {
          av.pause();
          paused = true;
        } catch (e) {}
      },
      resume: function resume() {
        if (!ready) return;
        try {
          av.play();
          paused = false;
        } catch (e) {}
      },
      isPaused: function isPaused() {
        return paused;
      },
      time: function time() {
        if (!ready) return 0;
        try {
          return av.getCurrentTime() || 0;
        } catch (e) {
          return 0;
        }
      },
      duration: function duration() {
        if (!ready) return 0;
        try {
          return av.getDuration() || 0;
        } catch (e) {
          return 0;
        }
      },
      seek: function seek(ms) {
        if (!ready) return;
        try {
          av.seekTo(Math.max(0, ms), function () {}, function () {});
        } catch (e) {}
      },
      /** Ścieżki dźwięku i napisów: [{type, index, lang}] */
      tracks: function tracks() {
        if (!ready) return [];
        try {
          return av.getTotalTrackInfo().filter(function (x) {
            return x.type === "AUDIO" || x.type === "TEXT";
          }).map(function (x) {
            var e = parseExtra(x.extra_info);
            return {
              type: x.type,
              index: Number(x.index),
              lang: field(e, /lang/i),
              channels: field(e, /^channels?$/i)
            };
          });
        } catch (e) {
          return [];
        }
      },
      currentTrack: function currentTrack(type) {
        if (!ready) return null;
        try {
          var c = av.getCurrentStreamInfo().filter(function (x) {
            return x.type === type;
          })[0];
          return c ? Number(c.index) : null;
        } catch (e) {
          return null;
        }
      },
      /** Prawdziwa rozdzielczość obrazu (niezależnie od nazwy kanału): { w, h } albo null. */
      videoSize: function videoSize() {
        if (!ready) return null;
        function of(list) {
          for (var i = 0; i < list.length; i++) {
            if (list[i].type !== "VIDEO") continue;
            var e = parseExtra(list[i].extra_info);
            var s = {
              w: parseInt(field(e, /^width$/i), 10) || 0,
              h: parseInt(field(e, /^height$/i), 10) || 0
            };
            if (s.h) return s;
          }
          return null;
        }
        try {
          var now = of(av.getCurrentStreamInfo());
          if (now) return now;
        } catch (e) {}
        try {
          return of(av.getTotalTrackInfo());
        } catch (e) {
          return null;
        }
      },
      selectTrack: function selectTrack(type, i) {
        try {
          av.setSelectTrack(type, i);
          return true;
        } catch (e) {
          return false;
        }
      },
      setAspect: function setAspect(a) {
        try {
          av.setDisplayMethod(a === "full" ? "PLAYER_DISPLAY_MODE_FULL_SCREEN" : "PLAYER_DISPLAY_MODE_LETTER_BOX");
        } catch (e) {}
      },
      suspend: function suspend() {
        try {
          av.suspend();
        } catch (e) {}
      },
      restore: function restore() {
        try {
          av.restore();
        } catch (e) {}
      }
    };
  }
  function htmlEngine() {
    var v = document.getElementById("html-player");
    var handlers = null;
    function on(name, fn) {
      v.addEventListener(name, function (e) {
        if (handlers) fn(e);
      });
    }
    on("waiting", function () {
      handlers.onBuffering(true);
    });
    on("playing", function () {
      handlers.onBuffering(false);
    });
    on("ended", function () {
      handlers.onEnd();
    });
    on("error", function () {
      handlers.onError("HTML5_MEDIA_ERROR");
    });
    return {
      name: "html5",
      open: function open(url, startMs, video, cb) {
        handlers = cb;
        v.className = video ? "on" : "";
        cb.onBuffering(true);
        v.src = url;
        v.onloadedmetadata = function () {
          if (startMs > 0) v.currentTime = startMs / 1e3;
          var p2 = v.play();
          if (p2 && p2.catch) p2.catch(function () {});
          cb.onBuffering(false);
          cb.onReady();
          v.onloadedmetadata = null;
        };
      },
      stop: function stop() {
        handlers = null;
        v.pause();
        v.removeAttribute("src");
        v.load();
        v.className = "";
      },
      pause: function pause() {
        v.pause();
      },
      resume: function resume() {
        var p2 = v.play();
        if (p2 && p2.catch) p2.catch(function () {});
      },
      isReady: function isReady() {
        return v.readyState > 0;
      },
      isPaused: function isPaused() {
        return v.paused;
      },
      time: function time() {
        return (v.currentTime || 0) * 1e3;
      },
      duration: function duration() {
        return isFinite(v.duration) ? v.duration * 1e3 : 0;
      },
      seek: function seek(ms) {
        v.currentTime = Math.max(0, ms / 1e3);
      },
      tracks: function tracks() {
        return [];
      },
      currentTrack: function currentTrack() {
        return null;
      },
      videoSize: function videoSize() {
        return v.videoHeight ? {
          w: v.videoWidth,
          h: v.videoHeight
        } : null;
      },
      selectTrack: function selectTrack() {
        return false;
      },
      setAspect: function setAspect(a) {
        v.style.objectFit = a === "full" ? "fill" : "contain";
      },
      suspend: function suspend() {
        v.pause();
      },
      restore: function restore() {}
    };
  }
  var engine = null;
  var aspect = "fit";
  function getEngine() {
    if (!engine) engine = window.webapis && window.webapis.avplay ? avplayEngine() : htmlEngine();
    return engine;
  }
  var root = null;
  var queue2 = [];
  var index = 0;
  var item = null;
  var active = false;
  var mode = "play";
  var osdTimer = null;
  var progressTimer = null;
  var tickTimer = null;
  var liveRetries = 0;
  var retryTimer = null;
  var numberBuffer = "";
  var numberTimer = null;
  var programs = [];
  var onExitCb = null;
  var seekTarget = null;
  var seekTimer = null;
  var seekCount = 0;
  var subsOn = false;
  var subTimer = null;
  var tried = [];
  var size = null;
  var sizeAt = 0;
  var fileInfo = null;
  var fileTimer = null;
  var menuTracks = null;
  var subIndex = null;
  var movieBack = null;
  var stalls = 0;
  var started = 0;
  var heightTries = 0;
  var altFormat = false;
  var lastPos = -1;
  var stillFor = 0;
  var goodFor = 0;
  var vodRestarts = 0;
  var hiddenLive = false;
  var openTimer = null;
  var lastOpen = 0;
  function build() {
    if (root) return;
    root = el('<div id="player" class="hidden"><div class="p-subs"></div><div class="p-top"><div class="p-logo"></div><div class="p-info"><div class="p-title"><span class="p-name"></span><span class="p-q"></span></div><div class="p-sub"></div><div class="p-now"></div><div class="p-next"></div></div><div class="p-clock"></div></div><div class="p-spinner"></div><div class="p-num"></div><div class="p-error hidden"></div><div class="p-bottom"><div class="p-times"><span class="p-cur"></span><span class="p-dur"></span></div><div class="p-bar"><div class="p-track"><div class="p-fill"></div></div><div class="p-knob"></div></div><div class="p-btns"></div></div><div class="p-list hidden"><div class="p-list-title"></div><div class="p-list-items scroll"></div></div><div class="p-menu hidden"></div></div>');
    document.getElementById("app").appendChild(root);
    var bar = q(".p-bar");
    bar.onKey = function (k) {
      if (k === "left") {
        seekBy(-seekStep());
        return true;
      }
      if (k === "right") {
        seekBy(seekStep());
        return true;
      }
      if (k === "down") {
        nav.focus(q(".p-btn.p-first") || q(".p-btn"));
        return true;
      }
      return false;
    };
    bar.onEnter = togglePause;
  }
  function q(sel) {
    return root.querySelector(sel);
  }
  function isLive() {
    return item && item.kind === "live";
  }
  var Player = {
    isActive: function isActive() {
      return active;
    },
    /** Odtwarza element z kolejki (np. listy kanałów lub odcinków). startMs: -1 = wznów, 0 = od początku. */
    play: function play(items, i, startMs, onExit) {
      if (!items || !items.length) return;
      Radio.stop();
      build();
      queue2 = items;
      onExitCb = onExit || null;
      if (!active) {
        active = true;
        document.body.classList.add("playing");
        root.className = "";
        nav.push(root, {
          onBack: function onBack() {
            Player.exit();
          }
        });
        progressTimer = setInterval(saveProgress, 1e4);
        tickTimer = setInterval(function () {
          watchdog();
          if (root.classList.contains("osd")) updateOsd();
        }, 1e3);
      }
      openAt(i, startMs === void 0 ? -1 : startMs);
    },
    exit: function exit() {
      if (!active) return;
      commitSeek();
      saveProgress();
      getEngine().stop();
      clearInterval(progressTimer);
      clearInterval(tickTimer);
      clearTimeout(retryTimer);
      clearTimeout(openTimer);
      clearTimeout(fileTimer);
      clearTimeout(osdTimer);
      clearSubtitle();
      active = false;
      leaveMode();
      root.className = "hidden";
      document.body.classList.remove("playing");
      nav.pop();
      repo.emit("progress");
      if (onExitCb) onExitCb();
    },
    /** Zwraca true, jeśli klawisz został obsłużony przez odtwarzacz. */
    handleKey: function handleKey(name) {
      if (!active) return false;
      if (mode === "error") {
        nav.handleKey(name);
        return true;
      }
      var live = isLive();
      switch (name) {
        case "stop":
          Player.exit();
          return true;
        case "chup":
          zap(-1);
          return true;
        case "chdown":
          zap(1);
          return true;
        case "rw":
          seekBy(-6e4);
          return true;
        case "ff":
          seekBy(6e4);
          return true;
        case "red":
          toggleFav();
          return true;
        case "playpause":
          togglePause();
          return true;
        case "play":
          if (getEngine().isPaused()) togglePause();
          return true;
        case "pause":
          if (!getEngine().isPaused()) togglePause();
          return true;
      }
      if (mode === "list" || mode === "menu") {
        nav.handleKey(name);
        return true;
      }
      if (name.charAt(0) === "d" && name.length === 2) {
        if (live) typeNumber(name.charAt(1));
        return true;
      }
      if (name === "chlist") {
        openList();
        return true;
      }
      if (mode === "ctrl") {
        if (name === "back") {
          if (getEngine().isPaused()) Player.exit();else hideOsd();
          return true;
        }
        showOsd();
        var moved = nav.handleKey(name);
        if (!moved && name === "down" && !getEngine().isPaused()) hideOsd();
        return true;
      }
      switch (name) {
        case "back":
          Player.exit();
          return true;
        case "up":
          if (live) zap(-1);else openControls();
          return true;
        case "down":
          if (live) zap(1);else openControls();
          return true;
        case "left":
          if (live) openList();else seekBy(-seekStep());
          return true;
        case "right":
          if (live) openList();else seekBy(seekStep());
          return true;
        case "enter":
          if (!live) togglePause();else openControls();
          return true;
        default:
          openControls();
          return true;
      }
    },
    onVisibility: function onVisibility(hidden) {
      if (!active) return;
      if (isLive()) {
        if (hidden) {
          hiddenLive = true;
          clearTimeout(retryTimer);
          clearTimeout(openTimer);
          getEngine().stop();
        } else if (hiddenLive) {
          hiddenLive = false;
          startEngine(0);
        }
        return;
      }
      if (hidden) {
        saveProgress();
        getEngine().suspend();
      } else {
        getEngine().restore();
      }
    }
  };
  function leaveMode() {
    if (mode === "play") return;
    if (mode === "list") q(".p-list").className = "p-list hidden";
    if (mode === "menu") {
      q(".p-menu").className = "p-menu hidden";
      menuTracks = null;
    }
    if (mode === "error") q(".p-error").className = "p-error hidden";
    mode = "play";
    nav.pop();
  }
  function openAt(i, startMs) {
    saveProgress();
    leaveMode();
    clearTimeout(seekTimer);
    seekTarget = null;
    subsOn = false;
    movieBack = null;
    clearSubtitle();
    index = Math.max(0, Math.min(queue2.length - 1, i));
    item = queue2[index];
    liveRetries = 0;
    tried = [];
    size = null;
    heightTries = 0;
    altFormat = false;
    vodRestarts = 0;
    if (isLive()) useVariant(repo.variantFor(item));
    clearTimeout(retryTimer);
    repo.addRecent(item);
    var start = 0;
    if (item.kind !== "live") {
      if (startMs >= 0) start = startMs;else {
        var p2 = repo.progressOf(item.key);
        start = p2 && !p2.finished ? p2.pos : 0;
      }
    }
    root.classList.remove("paused");
    renderInfo();
    showOsd();
    clearTimeout(openTimer);
    var hurry = Date.now() - lastOpen < 700;
    lastOpen = Date.now();
    if (hurry) {
      getEngine().stop();
      root.classList.add("buffering");
      openTimer = setTimeout(function () {
        startEngine(start);
      }, 400);
    } else startEngine(start);
    loadPrograms();
  }
  function useVariant(ch) {
    size = null;
    heightTries = 0;
    altFormat = !!(ch && repo.videoFix[ch.id]);
    stalls = 0;
    if (!ch) return;
    item = Object.assign({}, item, {
      key: "live:" + ch.id,
      url: ch.url,
      epgId: ch.epgId || item.epgId,
      q: ch.q
    });
  }
  function switchVariant(ch) {
    liveRetries = 0;
    clearTimeout(retryTimer);
    useVariant(ch);
    repo.addRecent(stripItem(item));
    renderInfo();
    showOsd();
    startEngine(0);
  }
  function startEngine(startMs) {
    var current2 = item;
    started = Date.now();
    lastPos = -1;
    stillFor = goodFor = 0;
    hiddenLive = false;
    subsOn = false;
    fileInfo = null;
    clearTimeout(fileTimer);
    getEngine().open(altFormat ? altUrl(current2.url) || current2.url : current2.url, startMs, true, {
      onReady: function onReady() {
        if (item === current2) {
          liveRetries = 0;
          getEngine().setAspect(aspect);
          if (mode !== "ctrl") renderButtons();
          updateOsd();
          fileTimer = setTimeout(function () {
            readFile(current2);
          }, 2500);
        }
      },
      onBuffering: function onBuffering(b) {
        if (item !== current2) return;
        root.classList.toggle("buffering", b);
        if (b && isLive() && Date.now() - started > 15e3 && ++stalls === 4 && repo.variants(item).length > 1) toast(t("Kanał się zacina? Naciśnij OK i wybierz niższą jakość."));
      },
      onSubtitle: function onSubtitle(text2, ms) {
        if (item === current2 && subsOn) showSubtitle(text2, ms);
      },
      onEnd: function onEnd() {
        if (item !== current2) return;
        if (current2.kind === "live") return onFail(t("Transmisja została przerwana."));
        var d = getEngine().duration();
        if (d > 0) repo.saveProgress(current2, d, d);
        if (index < queue2.length - 1) openAt(index + 1, 0);else Player.exit();
      },
      onError: function onError(code) {
        if (item !== current2) return;
        onFail(code);
      }
    });
    size = null;
    heightTries = 0;
    if (item === current2) updateOsd();
  }
  function onFail(code) {
    var others = isLive() && repo.settings.groupQuality ? repo.variants(item) : [];
    if (isLive() && liveRetries < (others.length > 1 ? 1 : 3)) {
      liveRetries++;
      root.classList.add("buffering");
      retryTimer = setTimeout(function () {
        startEngine(0);
      }, 1500 * liveRetries);
      return;
    }
    if (isLive() && tryAltFormat(false)) return;
    if (nextVariant() || previousMovie()) return;
    showError(describe(code));
  }
  function altUrl(url) {
    if (/\/live\/.*\.ts(\?|$)/i.test(url)) return url.replace(/\.ts(\?|$)/i, ".m3u8$1");
    if (/\/live\/.*\.m3u8(\?|$)/i.test(url)) return url.replace(/\.m3u8(\?|$)/i, ".ts$1");
    return null;
  }
  function tryAltFormat(notify) {
    var id = item.key.slice(5);
    if (!altUrl(item.url) || tried.indexOf("f" + id) >= 0) return false;
    tried.push("f" + id);
    altFormat = !altFormat;
    if (notify) toast(t("Obraz stanął — naprawiam…"));
    liveRetries = 0;
    size = null;
    heightTries = 0;
    startEngine(0);
    return true;
  }
  function watchdog() {
    var e = getEngine();
    if (!active || !item || mode === "error" || e.isPaused() && e.isReady() || seekTarget !== null || document.hidden || hiddenLive) {
      stillFor = 0;
      return;
    }
    if (!e.isReady()) {
      if (Date.now() - started > (isLive() ? 2e4 : 4e4)) onStall();
      return;
    }
    var pos = e.time();
    if (pos !== lastPos) {
      lastPos = pos;
      stillFor = 0;
      if (++goodFor === 20) movieBack = null;
      if (goodFor === 20 && isLive()) {
        tried = [];
        repo.setVideoFix(item.key.slice(5), altFormat);
      }
      return;
    }
    goodFor = 0;
    if (++stillFor >= (isLive() ? 8 : 25)) onStall();
  }
  function onStall() {
    stillFor = 0;
    if (!isLive()) {
      if (vodRestarts++ < 2) {
        var at = Math.max(0, lastPos);
        toast(t("Obraz stanął — naprawiam…"));
        startEngine(at);
      } else if (previousMovie()) return;else {
        getEngine().stop();
        showError(t("Film się nie wczytuje. Spróbuj ponownie za chwilę."));
      }
      return;
    }
    if (tryAltFormat(true) || nextVariant()) return;
    getEngine().stop();
    showError(t("Ten kanał teraz nie działa — to problem strumienia u dostawcy."));
  }
  function repairNow() {
    if (tryAltFormat(true) || nextVariant()) return;
    tried = [];
    startEngine(0);
  }
  function nextVariant() {
    if (!isLive()) return false;
    var others = repo.settings.groupQuality ? repo.variants(item) : [];
    var id = item.key.slice(5);
    tried.push(id);
    var pos = others.map(function (c) {
      return c.id;
    }).indexOf(id);
    var next = others.slice(pos + 1).concat(others.slice(0, Math.max(0, pos))).filter(function (c) {
      return tried.indexOf(c.id) < 0;
    })[0];
    if (next && tried.length < 9) {
      toast(t("Ta wersja nie działa. Włączam: {q}", {
        q: next.q || t("Standard")
      }));
      switchVariant(next);
      return true;
    }
    return false;
  }
  function describe(code) {
    var c = String(code || "");
    if (/NETWORK|CONNECTION|TIMEOUT/i.test(c)) return t("Brak połączenia z serwerem albo serwer odrzucił połączenie (np. limit urządzeń).");
    if (/UNSUPPORTED|NOT_SUPPORT|CODEC|FORMAT/i.test(c)) return t("Telewizor nie obsługuje formatu tego materiału.");
    if (/HTML5_MEDIA_ERROR/.test(c)) return t("Nie udało się odtworzyć tego materiału.");
    return t("Nie udało się odtworzyć ({code}).", {
      code: c || t("nieznany błąd")
    });
  }
  function showError(text2) {
    leaveMode();
    var box2 = q(".p-error");
    box2.innerHTML = '<div class="p-error-text">' + esc(text2) + '</div><div class="row-btns"><div class="btn f" data-a="retry">' + esc(t("Spróbuj ponownie")) + "</div>" + (queue2.length > 1 ? '<div class="btn f" data-a="next">' + esc(isLive() ? t("Następny kanał") : t("Następny")) + "</div>" : "") + '<div class="btn f" data-a="exit">' + esc(t("Wyjdź")) + "</div></div>";
    box2.className = "p-error";
    root.classList.remove("buffering");
    box2.querySelectorAll(".btn").forEach(function (b) {
      b.onEnter = function () {
        var a = b.getAttribute("data-a");
        if (a === "retry") openAt(index, -1);else if (a === "next") openAt((index + 1) % queue2.length, 0);else Player.exit();
      };
    });
    mode = "error";
    nav.push(box2, {
      onBack: function onBack() {
        Player.exit();
      }
    });
    nav.focusFirst(box2);
    showOsd(true);
  }
  function zap(dir) {
    if (queue2.length < 2) return;
    var n = (index + dir + queue2.length) % queue2.length;
    openAt(n, isLive() ? -1 : 0);
  }
  function seekStep() {
    return seekCount > 20 ? 6e4 : seekCount > 8 ? 3e4 : 1e4;
  }
  function seekBy(ms) {
    if (isLive()) return;
    var e = getEngine();
    var d = e.duration();
    if (!(d > 0)) return;
    var from = seekTarget !== null ? seekTarget : e.time();
    seekTarget = Math.max(0, Math.min(Math.max(0, d - 3e3), from + ms));
    seekCount++;
    clearTimeout(seekTimer);
    seekTimer = setTimeout(commitSeek, 500);
    showOsd();
  }
  function commitSeek() {
    clearTimeout(seekTimer);
    seekCount = 0;
    if (seekTarget === null) return;
    var target = seekTarget;
    clearSubtitle();
    getEngine().seek(target);
    seekTimer = setTimeout(function () {
      seekTarget = null;
    }, 700);
  }
  function togglePause() {
    var e = getEngine();
    if (e.isPaused()) e.resume();else e.pause();
    root.classList.toggle("paused", e.isPaused());
    var b = q('.p-btn[data-a="pause"]');
    if (b) setButton(b, e.isPaused() ? "play" : "pause", e.isPaused() ? t("Odtwórz") : t("Pauza"));
    if (e.isPaused() && mode === "play") openControls();else showOsd();
  }
  function favItem() {
    if (item.fav) return item.fav;
    if (item.kind === "episode" && item.parentId) {
      var s = repo.findSeries(item.parentId);
      return {
        key: "series:" + item.parentId,
        kind: "series",
        title: item.title,
        url: "",
        image: s ? s.poster : item.image
      };
    }
    return stripItem(item);
  }
  function toggleFav() {
    var f = favItem();
    var added = repo.toggleFavorite(f);
    var b = q('.p-btn[data-a="fav"]');
    if (b) b.classList.toggle("on", added);
    toast(added ? t("Dodano do ulubionych") : t("Usunięto z ulubionych"));
  }
  function stripItem(it) {
    return {
      key: it.key,
      kind: it.kind,
      title: it.title,
      url: it.url,
      image: it.image,
      subtitle: it.subtitle,
      parentId: it.parentId
    };
  }
  function typeNumber(digit) {
    numberBuffer = (numberBuffer + digit).slice(-4);
    var box2 = q(".p-num");
    box2.textContent = numberBuffer;
    box2.className = "p-num show";
    clearTimeout(numberTimer);
    numberTimer = setTimeout(function () {
      var n = parseInt(numberBuffer, 10);
      numberBuffer = "";
      box2.className = "p-num";
      if (!active) return;
      if (n >= 1 && n <= queue2.length) openAt(n - 1, -1);else toast(t("Brak kanału o numerze {n}", {
        n
      }));
    }, 1800);
  }
  function setButton(b, ic, label) {
    b.innerHTML = '<div class="p-ic">' + icon(ic) + "</div><span>" + esc(label) + "</span>";
  }
  function renderButtons() {
    var box2 = q(".p-btns");
    box2.innerHTML = "";
    function add2(id, ic, label, fn, cls) {
      var b = el('<div class="p-btn f' + (cls ? " " + cls : "") + '" data-a="' + id + '"></div>');
      setButton(b, ic, label);
      b.onEnter = fn;
      box2.appendChild(b);
    }
    var live = isLive(),
      many = queue2.length > 1,
      paused = getEngine().isPaused();
    if (live) {
      if (many) {
        add2("list", "list", t("Kanały"), openList, "p-first");
        add2("prev", "prev", t("Poprzedni kanał"), function () {
          zap(-1);
        });
        add2("next", "next", t("Następny kanał"), function () {
          zap(1);
        });
      }
    } else {
      if (many) add2("prev", "prev", t("Poprzedni"), function () {
        if (index > 0) zap(-1);else openAt(0, 0);
      });
      add2("rw", "back10", t("Cofnij 10 s"), function () {
        seekBy(-1e4);
      });
      add2("pause", paused ? "play" : "pause", paused ? t("Odtwórz") : t("Pauza"), togglePause, "p-first");
      add2("ff", "fwd10", t("Dalej 10 s"), function () {
        seekBy(1e4);
      });
      if (many) {
        add2("next", "next", t("Następny"), function () {
          if (index < queue2.length - 1) zap(1);
        });
        add2("list", "list", t("Odcinki"), openList);
      }
      add2("restart", "restart", t("Od początku"), function () {
        seekTarget = 0;
        commitSeek();
        updateOsd();
      });
    }
    if (live) add2("repair", "restart", t("Napraw obraz"), repairNow);
    if (live && repo.variants(item).length > 1) add2("quality", "quality", t("Jakość"), openQuality);
    var tr = getEngine().tracks();
    if (tr.filter(function (x) {
      return x.type === "AUDIO";
    }).length > (live ? 1 : 0)) add2("audio", "audio", t("Dźwięk"), function () {
      openTracks("AUDIO");
    });
    if (tr.some(function (x) {
      return x.type === "TEXT";
    })) add2("subs", "subs", t("Napisy"), function () {
      openTracks("TEXT");
    });
    if (item.kind === "movie") add2("quality", "quality", t("Jakość"), openMovieQuality);
    add2("aspect", "aspect", aspect === "full" ? t("Cały ekran") : t("Dopasowany"), function () {
      aspect = aspect === "full" ? "fit" : "full";
      getEngine().setAspect(aspect);
      setButton(q('.p-btn[data-a="aspect"]'), "aspect", aspect === "full" ? t("Cały ekran") : t("Dopasowany"));
    });
    add2("fav", "star", t("Ulubione"), toggleFav, repo.isFavorite(favItem().key) ? "on" : "");
  }
  function openControls(focusId) {
    if (mode !== "play") return;
    renderButtons();
    mode = "ctrl";
    q(".p-bar").classList.toggle("f", !isLive());
    nav.push(q(".p-bottom"), {});
    showOsd();
    nav.focus(focusId && q('.p-btn[data-a="' + focusId + '"]') || q(".p-btn.p-first") || q(".p-btn"));
  }
  function openMenu(title, rows, back, text2) {
    leaveMode();
    mode = "menu";
    var box2 = q(".p-menu");
    box2.className = "p-menu" + (rows.length > 7 ? " p-long" : "");
    box2.innerHTML = "<h3>" + esc(title) + '<small></small></h3><div class="p-optbox"><div class="p-opts scroll"></div><div class="p-sb"><div></div></div></div>' + (text2 ? '<div class="p-note">' + esc(text2) + "</div>" : "");
    var opts = box2.querySelector(".p-opts");
    var thumb = box2.querySelector(".p-sb div");
    var chosen = null;
    rows.forEach(function (r, i) {
      var n = el('<div class="p-opt f' + (r.on ? " sel" : "") + '"><span class="dot"></span><span class="name">' + esc(r.name) + "</span>" + (r.note ? "<small>" + esc(r.note) + "</small>" : "") + "</div>");
      n.onEnter = r.fn;
      n.onFocus = function () {
        if (rows.length <= 7) return;
        box2.querySelector("h3 small").textContent = i + 1 + " / " + rows.length;
        var h = opts.clientHeight,
          all = opts.scrollHeight;
        thumb.style.height = Math.max(40, h * h / all) + "px";
        thumb.style.top = (h - Math.max(40, h * h / all)) * (all > h ? opts.scrollTop / (all - h) : 0) + "px";
      };
      if (r.on) chosen = n;
      opts.appendChild(n);
    });
    nav.push(box2, {
      onBack: function onBack() {
        leaveMode();
        openControls(back);
      }
    });
    nav.focus(chosen || box2.querySelector(".f"));
    showOsd(true);
  }
  function openTracks(type) {
    var e = getEngine();
    var back = type === "TEXT" ? "subs" : "audio";
    var list = e.tracks().filter(function (x) {
      return x.type === type;
    });
    var cur = type === "TEXT" ? subsOn ? subIndex : null : e.currentTrack(type);
    function close() {
      leaveMode();
      openControls(back);
    }
    var rows = trackRows(type, list, fileInfo).map(function (o) {
      return {
        name: o.name,
        note: o.note,
        on: o.index === cur,
        fn: function fn() {
          if (type === "TEXT") {
            subsOn = true;
            subIndex = o.index;
          }
          if (!e.selectTrack(type, o.index)) toast(t("Telewizor nie pozwolił zmienić tej ścieżki."));
          close();
        }
      };
    });
    if (type === "TEXT") rows.unshift({
      name: t("Wyłączone"),
      on: cur === null,
      fn: function fn() {
        subsOn = false;
        clearSubtitle();
        close();
      }
    });
    openMenu(type === "TEXT" ? t("Napisy") : t("Dźwięk"), rows, back);
    menuTracks = type;
  }
  function readFile(it) {
    if (!active || item !== it || isLive() || /\.(m3u8|ts)(\?|$)/i.test(it.url)) return;
    var max = repo.account ? parseInt(repo.account.maxConnections, 10) : 0;
    if (repo.api() && max === 1) return;
    var tr = getEngine().tracks();
    if (getEngine().videoSize() && tr.every(function (x) {
      return trackLang(x.lang);
    })) return;
    readTracks(it.url).then(function (info) {
      if (item !== it) return;
      fileInfo = info;
      if (!size && info.video) {
        size = info.video;
        updateOsd();
      }
      if (mode === "menu" && menuTracks) {
        var list = Array.prototype.slice.call(q(".p-opts").children),
          at = list.indexOf(nav.current());
        openTracks(menuTracks);
        if (at >= 0) nav.focus(q(".p-opts").children[at]);
      }
    }, function () {});
  }
  function openQuality() {
    var list = repo.variants(item);
    var names = variantNames(list, t("Standard"));
    var manual = repo.quality[list[0].gk];
    var curId = item.key.slice(5);
    function choose(ch, remember) {
      repo.rememberVariant(list[0].gk, remember ? ch.id : null);
      leaveMode();
      tried = [];
      if (ch.id !== curId) switchVariant(ch);else showOsd();
    }
    openMenu(t("Jakość"), [{
      name: t("Automatycznie"),
      on: !manual,
      fn: function fn() {
        repo.rememberVariant(list[0].gk, null);
        choose(repo.variantFor(queue2[index]) || list[0], false);
      }
    }].concat(list.map(function (c, i) {
      return {
        name: names[i],
        note: c.id === curId ? nowNote() : "",
        on: manual === c.id,
        fn: function fn() {
          choose(c, true);
        }
      };
    })), "quality");
  }
  function nowNote() {
    return [t("teraz"), sizeText(size)].filter(Boolean).join(" · ");
  }
  function openMovieQuality() {
    var cur = item,
      id = item.key.slice(6);
    var list = repo.movieVersions(id);
    var names = variantNames(list, t("Standard"));
    var sizes = {};
    function show() {
      openMenu(t("Jakość"), (list.length ? list : [{
        id
      }]).map(function (v, i) {
        var on = v.id === id;
        return {
          name: list.length > 1 || v.q ? names[i] : sizeClass(size) || t("Standard"),
          note: on ? nowNote() : sizeText(sizes[v.id]),
          on,
          fn: function fn() {
            leaveMode();
            if (on) {
              showOsd();
              return;
            }
            repo.rememberVariant(v.gk, v.id);
            switchMovie(v);
          }
        };
      }), "quality", list.length > 1 ? "" : t("Dostawca ma ten film tylko w tej wersji."));
    }
    show();
    list.slice(0, 8).forEach(function (v) {
      if (v.id === id) return;
      repo.movieDetail(v.movie).then(function (d) {
        if (!d.size || item !== cur || mode !== "menu" || q(".p-menu h3").firstChild.textContent !== t("Jakość")) return;
        sizes[v.id] = d.size;
        var row = q(".p-opts").children[list.indexOf(v)];
        if (row && !row.querySelector("small")) row.appendChild(el("<small>" + esc(sizeText(d.size)) + "</small>"));
      });
    });
  }
  function switchMovie(v) {
    var pos = seekTarget !== null ? seekTarget : getEngine().time();
    clearTimeout(seekTimer);
    seekTarget = null;
    movieBack = {
      item,
      pos
    };
    playMovie(Object.assign({}, item, {
      key: "movie:" + v.id,
      url: v.movie.url,
      title: v.movie.name,
      q: v.q,
      fav: item.fav || stripItem(item)
    }), pos);
  }
  function playMovie(it, pos) {
    repo.dropProgress(item.key);
    item = queue2[index] = it;
    size = null;
    heightTries = 0;
    vodRestarts = 0;
    root.classList.remove("paused");
    clearSubtitle();
    renderInfo();
    showOsd();
    startEngine(pos);
  }
  function previousMovie() {
    if (!movieBack) return false;
    var b = movieBack;
    movieBack = null;
    var v = repo.movieVersionFor(b.item.key.slice(6));
    if (v) repo.rememberVariant(v.gk, b.item.key.slice(6));
    toast(t("Ta wersja nie działa. Włączam: {q}", {
      q: b.item.q || t("Standard")
    }));
    playMovie(b.item, b.pos);
    return true;
  }
  function showSubtitle(text2, ms) {
    var s = String(text2 || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "").replace(/\{\\[^}]*\}/g, "").trim();
    var box2 = q(".p-subs");
    clearTimeout(subTimer);
    box2.innerHTML = s ? "<span>" + esc(s).replace(/\n/g, "<br>") + "</span>" : "";
    if (s) subTimer = setTimeout(clearSubtitle, ms > 0 ? ms : 6e3);
  }
  function clearSubtitle() {
    clearTimeout(subTimer);
    if (root) q(".p-subs").innerHTML = "";
  }
  function openList() {
    if (queue2.length < 2) {
      showOsd();
      return;
    }
    leaveMode();
    mode = "list";
    var box2 = q(".p-list");
    box2.className = "p-list";
    q(".p-list-title").textContent = isLive() ? t("Kanały") : t("Odcinki");
    var list = q(".p-list-items");
    var ll = lazyList(list, queue2, function (it, i) {
      var name = isLive() ? it.title : it.subtitle || it.title;
      var tags = isLive() ? qualityTags(it) : "";
      var n = el('<div class="p-list-row f"><span class="num">' + (i + 1) + "</span>" + img(it.image, it.title, "logo-s") + '<div class="name"><span>' + esc(name) + "</span>" + (isLive() ? '<div class="row-epg"></div>' : "") + "</div>" + tags + "</div>");
      if (i === index) n.classList.add("current");
      n.onEnter = function () {
        closeList();
        openAt(i, -1);
      };
      return n;
    }, 80);
    if (isLive()) listEpg(list, queue2);
    nav.push(box2, {
      onBack: closeList
    });
    var cur = ll.nodeAt(index);
    if (cur) nav.focus(cur);
    root.classList.remove("osd");
  }
  function closeList() {
    if (mode === "list") leaveMode();
  }
  function showOsd(sticky) {
    root.classList.add("osd");
    clearTimeout(osdTimer);
    if (!sticky) osdTimer = setTimeout(hideOsd, mode === "ctrl" ? 7e3 : 5e3);
    updateOsd();
  }
  function hideOsd() {
    if (!active || getEngine().isPaused() || mode === "error" || mode === "menu") return;
    if (mode === "ctrl") leaveMode();
    root.classList.remove("osd");
  }
  function renderInfo() {
    q(".p-name").textContent = (isLive() ? index + 1 + ". " : "") + item.title;
    q(".p-sub").textContent = !isLive() && item.subtitle ? item.subtitle : "";
    q(".p-logo").innerHTML = isLive() ? img(item.image, item.title, "logo-m") : "";
    q(".p-now").textContent = "";
    q(".p-next").textContent = "";
    root.classList.toggle("live", isLive());
    renderButtons();
  }
  function loadPrograms() {
    programs = [];
    var cur = item;
    if (!isLive()) return;
    repo.programs(cur).then(function (list) {
      if (item !== cur) return;
      programs = list;
      updateOsd();
    });
  }
  function updateOsd() {
    if (!active || !item) return;
    q(".p-clock").textContent = formatTime(Date.now());
    var frac = 0,
      left = "",
      right = "",
      bar = true;
    if (isLive()) {
      var now = Date.now();
      var cur = programs.filter(function (p2) {
        return p2.start <= now && p2.end > now;
      })[0];
      var next = programs.filter(function (p2) {
        return p2.start > now;
      })[0];
      q(".p-now").textContent = cur ? cur.title : "";
      q(".p-next").textContent = next ? t("Następnie") + " " + formatTime(next.start) + "  " + next.title : "";
      bar = !!cur;
      if (cur) {
        frac = (now - cur.start) / (cur.end - cur.start);
        left = formatTime(cur.start);
        right = formatTime(cur.end);
      }
    } else {
      var e = getEngine();
      var tm = seekTarget !== null ? seekTarget : e.time();
      var d = e.duration();
      frac = d > 0 ? tm / d : 0;
      left = formatClock(tm);
      right = d > 0 ? t("Pozostało {time}", {
        time: formatClock(Math.max(0, d - tm))
      }) : "";
    }
    var pct = Math.max(0, Math.min(100, frac * 100)) + "%";
    q(".p-fill").style.width = pct;
    q(".p-knob").style.left = pct;
    q(".p-cur").textContent = left;
    q(".p-dur").textContent = right;
    root.classList.toggle("nobar", !bar);
    if (getEngine().isReady() && (size ? isLive() && Date.now() - sizeAt > 5e3 : heightTries < 10)) {
      heightTries++;
      sizeAt = Date.now();
      size = getEngine().videoSize() || size;
    }
    var tag = [isLive() && item.q || sizeClass(size), sizeText(size)].filter(Boolean).join(" · ");
    q(".p-q").textContent = tag;
    q(".p-q").classList.toggle("on", !!tag);
  }
  function saveProgress() {
    if (!active || !item || item.kind === "live") return;
    var e = getEngine();
    var d = e.duration();
    if (d > 0) repo.saveProgress(stripItem(item), seekTarget !== null ? seekTarget : e.time(), d);
  }
  var radioItem2 = null;
  var radioState = null;
  var radioListeners = [];
  var radioText = "";
  var stopRds = null;
  var Radio = {
    current: function current() {
      return radioItem2 ? {
        item: radioItem2,
        state: radioState,
        text: radioText
      } : null;
    },
    onChange: function onChange(fn) {
      radioListeners.push(fn);
    },
    play: function play(it) {
      if (active) return;
      radioItem2 = it;
      setRadio("buffering");
      repo.addRecent(it);
      startRds();
      getEngine().open(it.url, 0, false, {
        onReady: function onReady() {
          if (radioItem2 === it) setRadio("playing");
        },
        onBuffering: function onBuffering(b) {
          if (radioItem2 === it && radioState !== "paused") setRadio(b ? "buffering" : "playing");
        },
        onEnd: function onEnd() {
          if (radioItem2 === it) setRadio("error");
        },
        onError: function onError() {
          if (radioItem2 === it) setRadio("error");
        }
      });
    },
    toggle: function toggle() {
      if (!radioItem2) return;
      if (radioState === "paused") {
        getEngine().resume();
        startRds();
        setRadio("playing");
      } else if (radioState === "error") Radio.play(radioItem2);else {
        getEngine().pause();
        endRds();
        setRadio("paused");
      }
    },
    stop: function stop() {
      if (!radioItem2) return;
      radioItem2 = null;
      endRds();
      getEngine().stop();
      setRadio(null);
    }
  };
  function endRds() {
    if (stopRds) stopRds();
    stopRds = null;
    radioText = "";
  }
  function startRds() {
    endRds();
    var it = radioItem2;
    if (it.key.indexOf("radio:pl-") === 0 && repo.api()) return;
    var arabic = /^(OM|EG|AE|SA|QA|KW|BH|JO|LB|IQ|MA|DZ|TN)$/.test(it.country || "");
    stopRds = watchRds(it.url, arabic ? "windows-1256" : "windows-1250", function (text2) {
      if (radioItem2 !== it) return;
      radioText = text2 === it.title ? "" : text2;
      setRadio(radioState);
    });
  }
  function setRadio(s) {
    radioState = s;
    radioListeners.forEach(function (fn) {
      fn(Radio.current());
    });
  }

  // src/screens/langs.js
  var SECTIONS = [{
    id: "live",
    name: "Kanały"
  },
  // nazwy przez t()
  {
    id: "movies",
    name: "Filmy"
  }, {
    id: "series",
    name: "Seriale"
  }];
  function langBar(catsBox, section, rerender) {
    var filter = repo.langFilter(section) || [];
    var others = filter.filter(function (c) {
      return FEATURED.indexOf(c) < 0;
    });
    var chips = [{
      code: "all",
      name: t("Wszystkie"),
      on: !filter.length
    }].concat(FEATURED.map(function (c) {
      return {
        code: c,
        name: langName(c),
        on: filter.indexOf(c) >= 0
      };
    })).concat([{
      code: "more",
      name: others.length ? t("Więcej (+{n})", {
        n: others.length
      }) : t("Więcej…"),
      on: others.length > 0
    }]);
    var bar = el('<div class="lang-bar"><div class="lang-title">' + esc(t("Języki")) + '</div><div class="lang-chips"></div></div>');
    var box2 = bar.querySelector(".lang-chips");
    chips.forEach(function (c) {
      var n = el('<div class="lang-chip f' + (c.on ? " on" : "") + '" data-group="langs" data-code="' + c.code + '">' + esc(c.name) + "</div>");
      n.onEnter = function () {
        if (c.code === "more") {
          openLanguages(section, function () {
            redraw("more");
          });
          return;
        }
        var next;
        if (c.code === "all") next = null;else {
          var cur = (repo.langFilter(section) || []).slice();
          var i2 = cur.indexOf(c.code);
          if (i2 >= 0) cur.splice(i2, 1);else cur.push(c.code);
          next = cur;
        }
        repo.setLangFilter(section, next, true);
        redraw(c.code);
      };
      box2.appendChild(n);
    });
    function redraw(code) {
      rerender();
      var target = document.querySelector('.lang-chip[data-code="' + code + '"]');
      if (target) nav.focus(target);
    }
    catsBox.insertBefore(bar, catsBox.firstChild);
    var chipNodes = box2.querySelectorAll(".lang-chip");
    var firstCat = catsBox.querySelector(".cat");
    for (var i = 2; i < chipNodes.length; i++) {
      chipNodes[i].onKey = function (k) {
        if (k !== "down" || !firstCat) return false;
        nav.focus(catsBox.querySelector(".cat.sel") || firstCat);
        return true;
      };
    }
    if (firstCat) {
      firstCat.onKey = function (k) {
        if (k !== "up") return false;
        nav.focus(chipNodes[2]);
        return true;
      };
    }
    return bar;
  }
  function filterLabel(section) {
    var f = repo.langFilter(section);
    if (!f) return t("Wszystkie");
    return f.map(langName).join(", ");
  }
  function openLanguages(section, onDone) {
    if (!repo.fullCatalog) {
      toast(t("Playlista jeszcze się wczytuje…"));
      return;
    }
    section = section || "live";
    var o = el('<div class="detail plain"><div class="detail-content scroll langs-screen"><h1>' + esc(t("Języki i kategorie")) + '</h1><div class="row-btns sect-tabs"></div><h2>' + esc(t("Pokazuj języki")) + '</h2><p class="muted small">' + esc(t("OK zaznacza lub odznacza język. Gdy nic nie jest zaznaczone, widać wszystko.")) + '</p><div class="checks langs-list"></div><h2>' + esc(t("Język kategorii")) + '</h2><p class="muted small">' + esc(t("Gdy kategoria ma zły język (albo żaden), wybierz ją i naciskaj OK: Automatycznie → Arabski → Polski → Bez oznaczenia.")) + " " + esc(t("Filmy, seriale i kanały bez własnego oznaczenia w nazwie dostają język swojej kategorii.")) + '</p><div class="checks cats-list"></div></div></div>');
    document.getElementById("app").appendChild(o);
    var changed = false;
    function close() {
      nav.pop();
      if (o.parentNode) o.parentNode.removeChild(o);
      if (changed) repo.applyLanguages(true);
      if (onDone) onDone(changed);
    }
    nav.push(o, {
      onBack: close
    });
    var tabs = o.querySelector(".sect-tabs");
    var langsBox = o.querySelector(".langs-list");
    var catsBox = o.querySelector(".cats-list");
    SECTIONS.forEach(function (sct) {
      var b = el('<div class="btn f tab" data-s="' + sct.id + '">' + esc(t(sct.name)) + "</div>");
      b.onEnter = function () {
        section = sct.id;
        render2();
      };
      tabs.appendChild(b);
    });
    function render2() {
      tabs.querySelectorAll(".tab").forEach(function (b) {
        b.classList.toggle("sel", b.getAttribute("data-s") === section);
      });
      renderLangs();
      renderCats();
    }
    function renderLangs() {
      var filter = (repo.langFilter(section) || []).slice();
      langsBox.innerHTML = "";
      repo.langStats(section).forEach(function (l) {
        if (!l.count && FEATURED.indexOf(l.code) < 0) return;
        var on = filter.indexOf(l.code) >= 0;
        var featured = FEATURED.indexOf(l.code) >= 0;
        var n = el('<div class="check f' + (on ? " on" : "") + (featured ? " featured" : "") + '"><span class="box"></span><span>' + esc(l.name) + (featured ? ' <em class="star">★</em>' : "") + (l.code === NONE ? ' <em class="hint-txt">(' + esc(t("nie rozpoznano języka")) + ")</em>" : "") + "</span><small>" + l.count + "</small></div>");
        n.onEnter = function () {
          var f = (repo.langFilter(section) || []).slice();
          var i = f.indexOf(l.code);
          if (i >= 0) f.splice(i, 1);else f.push(l.code);
          repo.setLangFilter(section, f, true);
          changed = true;
          n.classList.toggle("on", i < 0);
        };
        langsBox.appendChild(n);
      });
    }
    function renderCats() {
      var all = repo.sectionAll(section);
      var counts2 = {};
      all.items.forEach(function (x) {
        counts2[x.categoryId] = (counts2[x.categoryId] || 0) + 1;
      });
      var prefix = section === "movies" ? "movie:" : section + ":";
      lazyList(catsBox, all.cats, function (cat) {
        var n = el('<div class="check cat-lang f"><span class="cl-name"></span><small class="cl-count"></small><b class="cl-lang"></b></div>');
        n.querySelector(".cl-name").textContent = cat.name;
        n.querySelector(".cl-count").textContent = counts2[cat.id] || 0;
        function label() {
          var manual = (repo.settings.langOverrides || {})[prefix + cat.id];
          var lang = manual || cat.autoLang || NONE;
          var b = n.querySelector(".cl-lang");
          b.textContent = langName(lang) + (manual ? " ✎" : " · " + t("auto"));
          b.className = "cl-lang" + (manual ? " manual" : "") + (lang === "ar" || lang === "pl" ? " hl" : "");
        }
        label();
        n.onEnter = function () {
          var cycle = [null, "ar", "pl", NONE];
          var cur = (repo.settings.langOverrides || {})[prefix + cat.id] || null;
          var next = cycle[(cycle.indexOf(cur) + 1) % cycle.length];
          repo.setCategoryLang(section, cat.id, next, true);
          changed = true;
          label();
          renderLangs();
        };
        return n;
      }, 40);
    }
    render2();
    nav.focus(tabs.querySelector('.tab[data-s="' + section + '"]'));
  }

  // src/screens/filter.js
  var cache = typeof WeakMap === "function" ? /* @__PURE__ */new WeakMap() : null;
  function key(obj, name) {
    if (!cache) return normalize(name);
    var k = cache.get(obj);
    if (k === void 0) {
      k = normalize(name);
      cache.set(obj, k);
    }
    return k;
  }
  function filterByName(list, query, nameOf2) {
    var words = normalize(query).split(/\s+/).filter(Boolean);
    if (!words.length) return list;
    return list.filter(function (o) {
      var n = key(o, nameOf2 ? nameOf2(o) : o.name);
      return words.every(function (w) {
        return n.indexOf(w) >= 0;
      });
    });
  }
  function searchField(onChange, firstResult) {
    var node = el('<div class="list-search"><input class="f" data-group="find"><span class="ls-count"></span></div>');
    var input = node.querySelector("input");
    var last = "";
    function run() {
      if (input.value === last) return;
      last = input.value;
      onChange();
    }
    input.oninput = debounce(run, 350);
    input.onSubmit = function () {
      run();
      var f = input.value.trim() && firstResult();
      nav.focus(f || input);
    };
    input.onKey = function (k) {
      var f = k === "down" && firstResult();
      if (f) nav.focus(f);
      return !!f;
    };
    return {
      node,
      input,
      query: function query() {
        return input.value;
      },
      count: function count(n) {
        node.querySelector(".ls-count").textContent = input.value.trim() ? String(n) : "";
      },
      label: function label(text2) {
        input.value = "";
        last = "";
        input.setAttribute("placeholder", text2);
      },
      /** Wstecz głęboko na liście → najpierw do wyszukiwarki, dopiero potem do menu. */
      backFrom: function backFrom(i, limit) {
        if (i < limit) return false;
        nav.focus(input);
        return true;
      }
    };
  }

  // src/screens/live.js
  var FAV = "__fav";
  var ALL = "__all";
  var RECENT = "__recent";
  var selected = ALL;
  function categoryColumn(container, options, selectedId, onSelect) {
    container.innerHTML = "";
    var change = debounce(function (id) {
      onSelect(id, false);
    }, 250);
    var selectedNode = null;
    options.forEach(function (o) {
      var n = el('<div class="cat f" data-group="cats"><span class="cat-name">' + esc(o.name) + "</span>" + (o.count != null ? '<span class="cnt">' + o.count + "</span>" : "") + "</div>");
      if (o.id === selectedId) {
        n.classList.add("sel");
        selectedNode = n;
      }
      n.onFocus = function () {
        if (container.querySelector(".sel") !== n) {
          var prev = container.querySelector(".sel");
          if (prev) prev.classList.remove("sel");
          n.classList.add("sel");
          change(o.id);
        }
      };
      n.onEnter = function () {
        onSelect(o.id, true);
      };
      container.appendChild(n);
    });
    return selectedNode;
  }
  function renderLive(main2) {
    if (!catalogGate(main2)) return;
    var c = repo.catalog;
    main2.innerHTML = "";
    var root2 = el('<div class="cols"><div class="cats scroll"></div><div class="lcol"><div class="chan-list scroll"></div></div><div class="epg-panel"></div></div>');
    main2.appendChild(root2);
    var catsBox = root2.querySelector(".cats");
    var listBox = root2.querySelector(".chan-list");
    var panel = root2.querySelector(".epg-panel");
    var counts2 = {};
    var grouped = repo.settings.groupQuality,
      once = {},
      total = 0,
      all = {};
    c.live.forEach(function (ch) {
      var k = ch.categoryId + "\n" + ch.gk;
      if (!grouped || !all[ch.gk]) {
        all[ch.gk] = 1;
        total++;
      }
      if (grouped && once[k]) return;
      once[k] = 1;
      counts2[ch.categoryId] = (counts2[ch.categoryId] || 0) + 1;
    });
    var listCache = {};
    var options = [{
      id: FAV,
      name: "★ " + t("Ulubione")
    }, {
      id: RECENT,
      name: t("Ostatnio oglądane")
    }, {
      id: ALL,
      name: t("Wszystkie kanały"),
      count: total
    }].concat(c.liveCategories.map(function (x) {
      return {
        id: x.id,
        name: x.name,
        count: counts2[x.id] || 0
      };
    }));
    function itemsFor(id) {
      if (id === FAV) return repo.favorites.filter(function (f) {
        return f.kind === "live";
      }).map(freshLive);
      if (id === RECENT) return repo.recent.filter(function (f) {
        return f.kind === "live";
      }).map(freshLive);
      if (listCache[id]) return listCache[id];
      var src = id === ALL ? c.live : c.live.filter(function (ch) {
        return ch.categoryId === id;
      });
      return listCache[id] = liveItems(src);
    }
    var showPanel = debounce(function (item2) {
      renderPanel(panel, item2);
    }, 350);
    var find = searchField(function () {
      show(false);
    }, function () {
      return listBox.querySelector(".f");
    });
    root2.querySelector(".lcol").insertBefore(find.node, listBox);
    function fill(id, focusList) {
      selected = id;
      var o = options.filter(function (x) {
        return x.id === id;
      })[0];
      find.label(id === ALL ? t("Szukaj we wszystkich kanałach…") : t("Szukaj w: {name}", {
        name: o ? o.name : ""
      }));
      show(focusList);
    }
    function show(focusList) {
      var id = selected;
      var items = filterByName(itemsFor(id), find.query(), function (x) {
        return x.title + " " + (x.quals || []).join(" ");
      });
      find.count(items.length);
      if (!items.length && find.query().trim()) {
        listBox.innerHTML = '<div class="empty">' + esc(t("Nic nie znaleziono.")) + "</div>";
        panel.innerHTML = "";
        return;
      }
      if (!items.length) {
        listBox.innerHTML = '<div class="empty">' + (id === FAV ? esc(t("Brak ulubionych kanałów.")) + "<br>" + esc(t("Na liście kanałów naciśnij czerwony przycisk, żeby dodać.")) : esc(t("Brak kanałów."))) + "</div>";
        panel.innerHTML = "";
        return;
      }
      listBox.scrollTop = 0;
      lazyList(listBox, items, function (item2, i) {
        var n = el('<div class="row f" data-group="list"><span class="num">' + (i + 1) + "</span>" + img(item2.image, item2.title, "logo-s") + '<div class="name"><span>' + esc(item2.title) + '</span><div class="row-epg"></div></div>' + qualityTags(item2) + (repo.isFavorite(item2.key) ? icon("star", "fav") : "") + "</div>");
        n.onFocus = function () {
          showPanel(item2);
        };
        n.onEnter = function () {
          Player.play(items, i, -1);
        };
        n.onKey = function (k) {
          if (k === "back") return find.backFrom(i, 8);
          if (k !== "red") return false;
          var added = repo.toggleFavorite(item2);
          var star = n.querySelector(".fav");
          if (added && !star) n.insertAdjacentHTML("beforeend", icon("star", "fav"));
          if (!added && star) star.parentNode.removeChild(star);
          toast(added ? t("Dodano do ulubionych") : t("Usunięto z ulubionych"));
          return true;
        };
        return n;
      });
      listEpg(listBox, items);
      renderPanel(panel, items[0]);
      if (focusList) nav.focus(listBox.querySelector(".f"));
    }
    if (!options.some(function (o) {
      return o.id === selected;
    })) selected = ALL;
    categoryColumn(catsBox, options, selected, fill);
    langBar(catsBox, "live", function () {
      renderLive(main2);
    });
    fill(selected, false);
  }
  function renderPanel(panel, item2) {
    if (!item2) {
      panel.innerHTML = "";
      return;
    }
    panel.innerHTML = '<div class="epg-head">' + img(item2.image, item2.title, "logo-l") + '<div class="epg-name">' + esc(item2.title) + '</div></div><div class="epg-body"><div class="muted">' + esc(repo.hasEpg() ? t("Wczytywanie programu…") : t("Ta playlista nie ma programu TV.")) + '</div></div><div class="hint">' + esc(t("OK – oglądaj · czerwony – ulubione")) + "</div>";
    if (!repo.hasEpg()) return;
    repo.programs(item2).then(function (list) {
      if (!panel.isConnected && !document.body.contains(panel)) return;
      var body = panel.querySelector(".epg-body");
      if (!body) return;
      if (!list.length) {
        body.innerHTML = '<div class="muted">' + esc(t("Brak programu dla tego kanału.")) + "</div>";
        return;
      }
      var now = Date.now();
      body.innerHTML = list.slice(0, 5).map(function (p2, i) {
        var isNow = p2.start <= now && p2.end > now;
        var frac = isNow ? Math.round((now - p2.start) / (p2.end - p2.start) * 100) : 0;
        return '<div class="prog' + (isNow ? " now" : "") + '"><div class="prog-time">' + formatTime(p2.start) + " – " + formatTime(p2.end) + '</div><div class="prog-title">' + esc(p2.title) + "</div>" + (isNow ? '<div class="bar"><div style="width:' + frac + '%"></div></div>' : "") + (i === 0 && p2.description ? '<div class="prog-desc">' + esc(p2.description) + "</div>" : "") + "</div>";
      }).join("");
    });
  }

  // src/actors.js
  var DAY = 864e5;
  var OK = {
    en: /\b(actors?|actress(es)?|film|television|tv|comedians?|performer|singer|musician|rapper|presenter|director|producer|filmmaker|model|dancer|wrestler|entertainer|host|stunt|screenwriter|playwright|broadcaster|personality|voice)\b/i,
    pl: /aktor|reżyser|piosenk|komik|prezent|satyryk|wokalist|muzyk|model|lektor|raper|tancer|scenarzyst|kabare/i,
    ar: /ممثل|فنان|مخرج|مغن|كوميد|مذيع|مقدم|مسرح/
  };
  var NOT_PERSON = /^\d{4}\b|\b(film|series|album|song|novel|episode) by\b|^(film|album|serial|فيلم|مسلسل)\b/i;
  function parseCast(s, max) {
    var seen = {};
    return String(s || "").split(/[,،;|\n]+|\s\/\s/).map(function (x) {
      return x.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
    }).filter(function (x) {
      var k = x.toLowerCase();
      if (x.length < 3 || x.length > 45 || seen[k]) return false;
      return seen[k] = true;
    }).slice(0, max || 10);
  }
  function ask(lang, titles, get2) {
    var list = Object.keys(titles);
    if (!list.length) return Promise.resolve({});
    var url = "https://" + lang + ".wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*&redirects=1&prop=pageimages%7Cdescription%7Cpageprops&ppprop=disambiguation&piprop=thumbnail&pithumbsize=330&pilimit=50&titles=" + encodeURIComponent(list.join("|"));
    return get2(url, 12e3).then(function (r) {
      var q2 = r && r.query || {},
        pages = {},
        move = {},
        out = {};
      (q2.pages || []).forEach(function (p2) {
        pages[p2.title] = p2;
      });
      (q2.normalized || []).concat(q2.redirects || []).forEach(function (m) {
        move[m.from] = m.to;
      });
      list.forEach(function (title) {
        var at = title;
        for (var i = 0; i < 3 && move[at]; i++) at = move[at];
        var p2 = pages[at];
        if (!p2 || !p2.thumbnail || p2.pageprops && "disambiguation" in p2.pageprops) return;
        var d = p2.description || "";
        if (OK[lang].test(d) && !NOT_PERSON.test(d)) out[titles[title]] = p2.thumbnail.source;
      });
      return out;
    });
  }
  function findPhotos(names, get2) {
    get2 = get2 || httpJson;
    var found = {};
    var latin = names.filter(function (n) {
      return !/[\u0600-\u06ff]/.test(n);
    });
    var arabic = names.filter(function (n) {
      return latin.indexOf(n) < 0;
    });
    function step(lang, list, suffixes) {
      return function () {
        var titles = {};
        list.forEach(function (n) {
          if (!found[n]) suffixes.forEach(function (s) {
            titles[n + s] = n;
          });
        });
        return ask(lang, titles, get2).then(function (r) {
          Object.keys(r).forEach(function (n) {
            if (!found[n]) found[n] = r[n];
          });
        });
      };
    }
    return Promise.resolve().then(step("en", latin, [""])).then(step("en", latin, [" (actor)", " (actress)"])).then(step("pl", latin, ["", " (aktor)", " (aktorka)"])).then(step("ar", arabic, ["", " (ممثل)", " (ممثلة)"])).then(function () {
      return found;
    });
  }
  var cache2 = null;
  function actorPhotos(names) {
    if (!cache2) cache2 = store.get("actors2", {});
    var now = Date.now(),
      out = {};
    var missing = names.filter(function (n) {
      var c = cache2[n];
      if (!c || now - c[1] > (c[0] ? 90 : 14) * DAY) return true;
      if (c[0]) out[n] = c[0];
      return false;
    });
    if (!missing.length) return Promise.resolve(out);
    return findPhotos(missing).then(function (r) {
      missing.forEach(function (n) {
        cache2[n] = [r[n] || "", now];
        if (r[n]) out[n] = r[n];
      });
      var keys = Object.keys(cache2);
      if (keys.length > 800) keys.sort(function (a, b) {
        return cache2[a][1] - cache2[b][1];
      }).slice(0, keys.length - 700).forEach(function (k) {
        delete cache2[k];
      });
      store.set("actors2", cache2);
      store.set("actors", null);
      return out;
    }, function () {
      return out;
    });
  }

  // src/screens/vod.js
  var ALL2 = "__all";
  var FAV2 = "__fav";
  var selectedBy = {
    movies: ALL2,
    series: ALL2,
    show: ALL2
  };
  function posterGrid(L, all, emptyText, onChanged) {
    var box2 = L.grid;
    var emptyTextOrig = emptyText;
    var entries = filterByName(all, L.find.query(), function (e) {
      return e.obj.name;
    });
    if (L.find.query().trim()) emptyText = esc(t("Nic nie znaleziono."));
    L.find.count(entries.length);
    L.again = function () {
      posterGrid(L, all, emptyTextOrig, onChanged);
    };
    box2.scrollTop = 0;
    if (!entries.length) {
      box2.innerHTML = '<div class="empty">' + emptyText + "</div>";
      return;
    }
    lazyList(box2, entries, function (e, i) {
      var o = e.obj;
      var key2 = (e.type === "movie" ? "movie:" : "series:") + o.id;
      var p2 = repo.progressOf(key2);
      var badge = formatRating(o.rating) || (e.type === "series" && o.year ? o.year : null);
      var n = el('<div class="card f" data-group="grid">' + img(o.poster, o.name, "poster") + (badge ? '<span class="badge">' + esc(badge) + "</span>" : "") + (repo.isFavorite(key2) ? icon("star", "fav") : "") + (p2 && !p2.finished ? '<div class="pbar"><div style="width:' + Math.round(p2.fraction * 100) + '%"></div></div>' : "") + '<div class="card-title">' + esc(o.name) + "</div></div>");
      n.onEnter = function () {
        if (e.type === "movie") openMovie(o, onChanged);else openSeries(o, onChanged);
      };
      n.onKey = function (k) {
        if (k === "back") return L.find.backFrom(i, 12);
        if (k !== "red") return false;
        var added = repo.toggleFavorite(e.type === "movie" ? movieItem(o) : seriesItem(o));
        var star = n.querySelector(".fav");
        if (added && !star) n.insertAdjacentHTML("beforeend", icon("star", "fav"));
        if (!added && star) star.parentNode.removeChild(star);
        toast(added ? t("Dodano do ulubionych") : t("Usunięto z ulubionych"));
        return true;
      };
      return n;
    }, 40);
  }
  function vodLayout(main2) {
    main2.innerHTML = "";
    var root2 = el('<div class="cols"><div class="cats scroll"></div><div class="lcol wide"><div class="grid scroll"></div></div></div>');
    main2.appendChild(root2);
    var L = {
      cats: root2.querySelector(".cats"),
      grid: root2.querySelector(".grid"),
      again: null
    };
    L.find = searchField(function () {
      if (L.again) L.again();
    }, function () {
      return L.grid.querySelector(".f");
    });
    root2.querySelector(".lcol").insertBefore(L.find.node, L.grid);
    return L;
  }
  function labelFind(L, options, id, allText) {
    var o = options.filter(function (x) {
      return x.id === id;
    })[0];
    L.find.label(id === ALL2 || !o ? allText : t("Szukaj w: {name}", {
      name: o.name
    }));
  }
  function counts(list) {
    var m = {};
    list.forEach(function (x) {
      m[x.categoryId] = (m[x.categoryId] || 0) + 1;
    });
    return m;
  }
  function renderMovies(main2) {
    if (!catalogGate(main2)) return;
    var c = repo.catalog;
    var L = vodLayout(main2);
    var cnt = counts(c.movies);
    var options = [{
      id: ALL2,
      name: t("Wszystkie filmy"),
      count: c.movies.length
    }, {
      id: FAV2,
      name: "★ " + t("Ulubione")
    }].concat(c.movieCategories.map(function (x) {
      return {
        id: x.id,
        name: x.name,
        count: cnt[x.id] || 0
      };
    }));
    function fill(id, focus) {
      selectedBy.movies = id;
      labelFind(L, options, id, t("Szukaj we wszystkich filmach…"));
      var list;
      if (id === ALL2) list = c.movies;else if (id === FAV2) {
        var keys = {};
        repo.favorites.forEach(function (f) {
          if (f.kind === "movie") keys[f.key.slice(6)] = 1;
        });
        list = c.movies.filter(function (m) {
          return keys[m.id];
        });
      } else list = c.movies.filter(function (m) {
        return m.categoryId === id;
      });
      posterGrid(L, list.map(function (m) {
        return {
          type: "movie",
          obj: m
        };
      }), id === FAV2 ? t("Brak ulubionych filmów.") : t("Brak filmów."));
      if (focus) nav.focus(L.grid.querySelector(".f"));
    }
    if (!options.some(function (o) {
      return o.id === selectedBy.movies;
    })) selectedBy.movies = ALL2;
    categoryColumn(L.cats, options, selectedBy.movies, fill);
    langBar(L.cats, "movies", function () {
      renderMovies(main2);
    });
    fill(selectedBy.movies, false);
  }
  function renderSeries(main2) {
    if (!catalogGate(main2)) return;
    var c = repo.catalog;
    var L = vodLayout(main2);
    var cnt = counts(c.series);
    var options = [{
      id: ALL2,
      name: t("Wszystkie seriale"),
      count: c.series.length
    }, {
      id: FAV2,
      name: "★ " + t("Ulubione")
    }].concat(c.seriesCategories.map(function (x) {
      return {
        id: x.id,
        name: x.name,
        count: cnt[x.id] || 0
      };
    }));
    function fill(id, focus) {
      selectedBy.series = id;
      labelFind(L, options, id, t("Szukaj we wszystkich serialach…"));
      var list;
      if (id === ALL2) list = c.series;else if (id === FAV2) {
        var keys = {};
        repo.favorites.forEach(function (f) {
          if (f.kind === "series") keys[f.key.slice(7)] = 1;
        });
        list = c.series.filter(function (s) {
          return keys[s.id];
        });
      } else list = c.series.filter(function (s) {
        return s.categoryId === id;
      });
      posterGrid(L, list.map(function (s) {
        return {
          type: "series",
          obj: s
        };
      }), id === FAV2 ? t("Brak ulubionych seriali.") : t("Brak seriali."));
      if (focus) nav.focus(L.grid.querySelector(".f"));
    }
    if (!options.some(function (o) {
      return o.id === selectedBy.series;
    })) selectedBy.series = ALL2;
    categoryColumn(L.cats, options, selectedBy.series, fill);
    langBar(L.cats, "series", function () {
      renderSeries(main2);
    });
    fill(selectedBy.series, false);
  }
  function renderShow(main2, openShowSettings2) {
    if (!catalogGate(main2)) return;
    var c = repo.catalog;
    var cats = repo.showCategories();
    if (!cats.length) {
      main2.innerHTML = "";
      var box2 = el('<div class="center-msg"><p>' + esc(t("Nie znaleziono automatycznie kategorii z programami typu show.")) + "<br>" + esc(t("Wybierz je z listy kategorii Twojej playlisty.")) + '</p><div class="row-btns"><div class="btn f">' + esc(t("Wybierz kategorie Show")) + "</div></div></div>");
      box2.querySelector(".btn").onEnter = openShowSettings2;
      main2.appendChild(box2);
      return;
    }
    var L = vodLayout(main2);
    var options = [{
      id: ALL2,
      name: t("Wszystkie")
    }].concat(cats.map(function (x) {
      return {
        id: x.key,
        name: x.name + (x.isSeries ? "" : " (" + t("filmy") + ")")
      };
    })).concat([{
      id: "__edit",
      name: "✎ " + t("Zmień kategorie…")
    }]);
    function fill(id, focus) {
      if (id === "__edit") {
        if (focus) openShowSettings2();
        return;
      }
      selectedBy.show = id;
      labelFind(L, options, id, t("Szukaj w programach show…"));
      var keys = id === ALL2 ? cats.map(function (x) {
        return x.key;
      }) : [id];
      var mc = {},
        sc = {};
      keys.forEach(function (k) {
        if (k.indexOf("movie:") === 0) mc[k.slice(6)] = 1;else sc[k.slice(7)] = 1;
      });
      var entries = c.series.filter(function (s) {
        return sc[s.categoryId];
      }).map(function (s) {
        return {
          type: "series",
          obj: s
        };
      }).concat(c.movies.filter(function (m) {
        return mc[m.categoryId];
      }).map(function (m) {
        return {
          type: "movie",
          obj: m
        };
      }));
      posterGrid(L, entries, t("Brak pozycji w tej kategorii."));
      if (focus) nav.focus(L.grid.querySelector(".f"));
    }
    if (selectedBy.show !== ALL2 && !cats.some(function (x) {
      return x.key === selectedBy.show;
    })) selectedBy.show = ALL2;
    categoryColumn(L.cats, options, selectedBy.show, fill);
    fill(selectedBy.show, false);
  }
  function overlay() {
    var o = el('<div class="detail"><div class="detail-bg"></div><div class="detail-shade"></div><div class="detail-content scroll"></div></div>');
    document.getElementById("app").appendChild(o);
    function close() {
      nav.pop();
      if (o.parentNode) o.parentNode.removeChild(o);
    }
    nav.push(o, {
      onBack: close
    });
    return {
      root: o,
      content: o.querySelector(".detail-content"),
      bg: o.querySelector(".detail-bg"),
      close
    };
  }
  function setBg(bg, url) {
    if (url) bg.style.backgroundImage = 'url("' + url.replace(/"/g, "%22") + '")';
  }
  function header(o, meta) {
    return '<div class="d-head">' + img(o.poster, o.name, "poster d-poster") + '<div class="d-info"><h1>' + esc(o.name) + '</h1><div class="d-meta">' + meta.filter(Boolean).map(esc).join("<span class='dot'>·</span>") + '</div><div class="d-buttons row-btns"></div><div class="d-plot"></div><div class="d-extra"></div></div></div>';
  }
  function castRow(box2, cast) {
    var names = parseCast(cast, 7);
    if (!names.length) return;
    var row = el('<div class="cast"><b>' + esc(t("Obsada:")) + '</b><div class="cast-row"></div></div>');
    var list = row.querySelector(".cast-row");
    names.forEach(function (n) {
      var initials = n.split(" ").map(function (w) {
        return w.charAt(0);
      }).slice(0, 2).join("");
      list.appendChild(el('<div class="actor"><div class="ph"><span>' + esc(initials) + '</span></div><div class="actor-name">' + esc(n) + "</div></div>"));
    });
    box2.appendChild(row);
    actorPhotos(names).then(function (photos) {
      if (!document.body.contains(row)) return;
      names.forEach(function (n, i) {
        if (!photos[n]) return;
        var ph = list.children[i].querySelector(".ph");
        var im = new Image();
        im.onload = function () {
          ph.className += " loaded";
        };
        im.onerror = function () {
          if (im.parentNode) im.parentNode.removeChild(im);
        };
        ph.appendChild(im);
        im.src = photos[n];
      });
    });
  }
  function favButton(item2) {
    var b = el('<div class="btn f">' + icon("star") + "<span></span></div>");
    function label() {
      b.querySelector("span").textContent = repo.isFavorite(item2.key) ? t("W ulubionych") : t("Dodaj do ulubionych");
    }
    label();
    b.onEnter = function () {
      repo.toggleFavorite(item2);
      label();
    };
    return b;
  }
  function openMovie(movie, onChanged) {
    var ov = overlay();
    var item2 = movieItem(movie);
    var versions = repo.movieVersions(movie.id);
    var names = variantNames(versions, t("Standard"));
    ov.content.innerHTML = header(movie, [formatRating(movie.rating)]);
    var btns = ov.content.querySelector(".d-buttons");
    function renderButtons2() {
      btns.innerHTML = "";
      var p2 = repo.movieProgress(movie.id);
      var resume = p2 && !p2.finished && p2.pos > 3e4;
      var version = repo.movieVersionFor(movie.id);
      function start(from) {
        var it = version ? Object.assign(movieItem(version.movie), {
          q: version.q,
          fav: item2
        }) : item2;
        Player.play([it], 0, from, afterPlay);
      }
      var play = el('<div class="btn primary f">' + icon("play") + "<span>" + esc(resume ? t("Wznów od {time}", {
        time: formatClock(p2.pos)
      }) : t("Odtwórz")) + "</span></div>");
      play.onEnter = function () {
        start(resume ? p2.pos : 0);
      };
      btns.appendChild(play);
      if (resume) {
        var again = el('<div class="btn f">' + esc(t("Od początku")) + "</div>");
        again.onEnter = function () {
          start(0);
        };
        btns.appendChild(again);
      }
      btns.appendChild(favButton(item2));
      if (versions.length > 1) {
        var at = versions.map(function (v) {
          return v.id;
        }).indexOf(version.id);
        var qb = el('<div class="btn f d-quality">' + icon("quality") + "<span>" + esc(t("Jakość: {q}", {
          q: names[at]
        })) + "</span></div>");
        qb.onEnter = function () {
          repo.rememberVariant(versions[0].gk, versions[(at + 1) % versions.length].id);
          renderButtons2();
          nav.focus(btns.querySelector(".d-quality"));
          details();
        };
        btns.appendChild(qb);
      }
    }
    function afterPlay() {
      renderButtons2();
      nav.focusFirst(btns);
      details();
      if (onChanged) onChanged();
    }
    renderButtons2();
    nav.focusFirst(btns);
    details();
    function details() {
      repo.movieDetail(movie).then(function (d) {
        if (!ov.root.parentNode) return;
        setBg(ov.bg, d.backdrop || movie.poster);
        var v = repo.movieVersionFor(movie.id);
        var meta = function meta(size2) {
          ov.content.querySelector(".d-meta").innerHTML = [d.year, d.duration, formatRating(d.rating), d.genre, sizeText(size2)].filter(Boolean).map(esc).join("<span class='dot'>·</span>");
        };
        if (!v || v.id === movie.id) meta(d.size);else {
          meta(null);
          repo.movieDetail(v.movie).then(function (o) {
            if (ov.root.parentNode && repo.movieVersionFor(movie.id).id === v.id) meta(o.size);
          });
        }
        if (ov.filled) return;
        ov.filled = true;
        ov.content.querySelector(".d-plot").textContent = d.plot || "";
        ov.content.querySelector(".d-extra").innerHTML = d.director ? "<p><b>" + esc(t("Reżyseria:")) + "</b> " + esc(d.director) + "</p>" : "";
        castRow(ov.content.querySelector(".d-extra"), d.cast);
      });
    }
  }
  function openSeries(series, onChanged) {
    var ov = overlay();
    ov.content.innerHTML = header(series, [series.year, formatRating(series.rating), series.genre]) + '<div class="seasons hscroll"></div><div class="episodes"></div>';
    var btns = ov.content.querySelector(".d-buttons");
    var seasonsBox = ov.content.querySelector(".seasons");
    var epsBox = ov.content.querySelector(".episodes");
    ov.content.querySelector(".d-plot").textContent = series.plot || "";
    setBg(ov.bg, series.poster);
    btns.appendChild(favButton(seriesItem(series)));
    nav.focusFirst(btns);
    epsBox.innerHTML = '<div class="spinner"></div>';
    var detail = null;
    var season = null;
    repo.seriesDetail(series).then(function (d) {
      if (!ov.root.parentNode) return;
      detail = d;
      if (d.backdrop) setBg(ov.bg, d.backdrop);
      if (d.plot) ov.content.querySelector(".d-plot").textContent = d.plot;
      castRow(ov.content.querySelector(".d-extra"), d.cast);
      var nums = Object.keys(d.seasons).map(Number).sort(function (a, b) {
        return a - b;
      });
      if (!nums.length) {
        epsBox.innerHTML = '<div class="empty">' + esc(t("Brak odcinków.")) + "</div>";
        return;
      }
      var last = lastWatched();
      season = last ? last.ep.season : nums[0];
      renderContinue(last, nums);
      seasonsBox.innerHTML = "";
      nums.forEach(function (n) {
        var b = el('<div class="chip f" data-group="seasons">' + esc(t("Sezon {n}", {
          n
        })) + "</div>");
        if (n === season) b.classList.add("sel");
        b.onFocus = function () {
          if (season === n) return;
          season = n;
          var prev = seasonsBox.querySelector(".sel");
          if (prev) prev.classList.remove("sel");
          b.classList.add("sel");
          renderEpisodes();
        };
        seasonsBox.appendChild(b);
      });
      renderEpisodes();
      nav.focusFirst(btns);
    }, function () {
      epsBox.innerHTML = '<div class="empty">' + esc(t("Nie udało się pobrać odcinków.")) + "</div>";
    });
    function allEpisodes() {
      var out = [];
      Object.keys(detail.seasons).map(Number).sort(function (a, b) {
        return a - b;
      }).forEach(function (k) {
        out = out.concat(detail.seasons[k]);
      });
      return out;
    }
    function lastWatched() {
      var best = null;
      Object.keys(repo.progress).forEach(function (k) {
        var p2 = repo.progress[k];
        if (p2.item && p2.item.parentId === series.id && (!best || p2.at > best.at)) best = p2;
      });
      if (!best) return null;
      var ep = allEpisodes().filter(function (e) {
        return "episode:" + e.id === best.item.key;
      })[0];
      return ep ? {
        ep,
        p: repo.progressOf(best.item.key)
      } : null;
    }
    function play(list, i, from) {
      Player.play(list.map(function (e) {
        return episodeItem(e, series);
      }), i, from === void 0 ? -1 : from, function () {
        var last = lastWatched();
        renderContinue(last);
        renderEpisodes();
        if (onChanged) onChanged();
      });
    }
    function renderContinue(last) {
      var old = btns.querySelector(".cont");
      if (old) btns.removeChild(old);
      var target = null,
        label = t("Odtwórz");
      var all = allEpisodes();
      if (last) {
        if (!last.p.finished) {
          target = last.ep;
          label = t("Kontynuuj S{s}E{e}", {
            s: last.ep.season,
            e: last.ep.number
          });
        } else {
          var idx = all.indexOf(last.ep);
          target = all[idx + 1] || last.ep;
          label = t("Następny: S{s}E{e}", {
            s: target.season,
            e: target.number
          });
        }
      } else target = all[0];
      if (!target) return;
      var b = el('<div class="btn primary f cont">' + icon("play") + "<span>" + esc(label) + "</span></div>");
      b.onEnter = function () {
        var list = detail.seasons[target.season];
        play(list, list.indexOf(target));
      };
      btns.insertBefore(b, btns.firstChild);
    }
    function renderEpisodes() {
      var list = detail.seasons[season] || [];
      epsBox.innerHTML = "";
      list.forEach(function (ep, i) {
        var p2 = repo.progressOf("episode:" + ep.id);
        var n = el('<div class="ep f" data-group="eps">' + img(ep.image || series.poster, String(ep.number), "ep-img") + '<div class="ep-text"><div class="ep-title">' + ep.number + ". " + esc(ep.title) + "</div>" + (ep.duration ? '<div class="muted">' + esc(ep.duration) + "</div>" : "") + (ep.plot ? '<div class="ep-plot">' + esc(ep.plot) + "</div>" : "") + "</div>" + (p2 ? '<div class="pbar"><div style="width:' + Math.round(p2.fraction * 100) + '%"></div></div>' : "") + "</div>");
        n.onEnter = function () {
          play(list, i);
        };
        epsBox.appendChild(n);
      });
    }
  }

  // src/pairing.js
  var import_qrcode_generator = __toESM(require_qrcode());
  var PAIR_PORT = 47830;
  var PROBE_TIMEOUT = 1500;
  var PARALLEL = 32;
  var COMMON_SUBNETS = ["192.168.1", "192.168.0", "192.168.8", "192.168.2", "192.168.100", "10.0.0", "192.168.178", "10.0.1"];
  function tvIp() {
    try {
      var n = window.webapis && window.webapis.network;
      var ip = n && n.getIp && n.getIp();
      if (ip && /^\d{1,3}(\.\d{1,3}){3}$/.test(ip) && ip !== "0.0.0.0") return ip;
    } catch (e) {}
    return null;
  }
  function newPin() {
    var n = 0;
    try {
      var a = new Uint32Array(1);
      window.crypto.getRandomValues(a);
      n = a[0];
    } catch (e) {
      n = Math.floor(Math.random() * 4294967295);
    }
    return String(1e3 + n % 9e3);
  }
  function candidates(ip) {
    if (window.MOJATV_PAIR_HOSTS) return window.MOJATV_PAIR_HOSTS.slice();
    var subnets = ip ? [ip.slice(0, ip.lastIndexOf("."))] : COMMON_SUBNETS;
    var last = store.get("pairPhoneIp", null);
    var list = [];
    subnets.forEach(function (net) {
      for (var i = 2; i <= 254; i++) list.push(net + "." + i);
      list.push(net + ".1");
    });
    list = list.filter(function (h) {
      return h !== ip && h !== last;
    });
    if (last && (!ip || last.slice(0, last.lastIndexOf(".")) === ip.slice(0, ip.lastIndexOf(".")))) list.unshift(last);
    return list;
  }
  function drawQr(canvas, text2) {
    var qr = (0, import_qrcode_generator.default)(0, "M");
    qr.addData(text2);
    qr.make();
    var count = qr.getModuleCount();
    var quiet = 3;
    var size2 = canvas.width;
    var cell = Math.floor(size2 / (count + quiet * 2));
    var offset = Math.floor((size2 - cell * count) / 2);
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, size2, size2);
    ctx.fillStyle = "#000";
    for (var r = 0; r < count; r++) {
      for (var c = 0; c < count; c++) {
        if (qr.isDark(r, c)) ctx.fillRect(offset + c * cell, offset + r * cell, cell, cell);
      }
    }
  }
  function startPairing(opts) {
    var pin = newPin();
    var ip = tvIp();
    var stopped = false;
    var pending = [];
    var phoneIp = null;
    var sweeps = 0;
    var timer = null;
    function probe(host2) {
      return new Promise(function (resolve) {
        if (stopped) {
          resolve(null);
          return;
        }
        var xhr = new XMLHttpRequest();
        pending.push(xhr);
        function done(v) {
          var i = pending.indexOf(xhr);
          if (i >= 0) pending.splice(i, 1);
          resolve(v);
        }
        try {
          xhr.open("GET", "http://" + host2 + ":" + PAIR_PORT + "/mojatv/samsung?pin=" + pin + (ip ? "&tv=" + ip : ""), true);
          xhr.timeout = PROBE_TIMEOUT;
          xhr.onload = function () {
            if (xhr.status !== 200) {
              done(null);
              return;
            }
            try {
              var o = JSON.parse(xhr.responseText);
              done(o && o.ok && o.profile ? o.profile : null);
            } catch (e) {
              done(null);
            }
          };
          xhr.onerror = function () {
            done(null);
          };
          xhr.ontimeout = function () {
            done(null);
          };
          xhr.onabort = function () {
            done(null);
          };
          xhr.send();
        } catch (e) {
          done(null);
        }
      });
    }
    function sweep() {
      if (stopped) return;
      var queue3 = candidates(ip);
      var running2 = 0;
      function next() {
        if (stopped) return;
        if (!queue3.length) {
          if (running2 === 0) {
            sweeps++;
            if (opts.onSweep) opts.onSweep(sweeps);
            timer = setTimeout(sweep, 1500);
          }
          return;
        }
        var host2 = queue3.shift();
        running2++;
        probe(host2).then(function (profile) {
          running2--;
          if (stopped) return;
          if (profile) {
            phoneIp = host2;
            store.set("pairPhoneIp", host2);
            finish();
            opts.onProfile(profile, host2);
            return;
          }
          next();
        });
      }
      for (var i = 0; i < PARALLEL; i++) next();
    }
    function finish() {
      stopped = true;
      clearTimeout(timer);
      pending.slice().forEach(function (x) {
        try {
          x.abort();
        } catch (e) {}
      });
      pending = [];
    }
    sweep();
    return {
      pin,
      ip,
      link: "mojatv://samsung?" + (ip ? "ip=" + ip + "&" : "") + "pin=" + pin,
      stop: finish,
      /** Wynik logowania dla telefonu (pokazuje „Gotowe” albo błąd). */
      report: function report(ok, message) {
        if (!phoneIp) return;
        try {
          var xhr = new XMLHttpRequest();
          xhr.open("GET", "http://" + phoneIp + ":" + PAIR_PORT + "/mojatv/result?pin=" + pin + "&ok=" + (ok ? 1 : 0) + "&msg=" + encodeURIComponent(message || ""), true);
          xhr.timeout = 5e3;
          xhr.send();
        } catch (e) {}
      }
    };
  }
  function profileToSource(p2) {
    if (String(p2.type).toLowerCase() === "m3u") {
      var m = {
        type: "m3u",
        m3uUrl: String(p2.m3uUrl || "").trim()
      };
      if (p2.epgUrl) m.epgUrl = String(p2.epgUrl).trim();
      return m;
    }
    var x = {
      type: "xtream",
      server: String(p2.server || "").trim(),
      username: String(p2.username || "").trim(),
      password: String(p2.password || "")
    };
    if (p2.epgUrl) x.epgUrl = String(p2.epgUrl).trim();
    return x;
  }

  // src/screens/other.js
  function rowSection(title, items, render2) {
    if (!items.length) return null;
    var s = el('<div class="section"><h2>' + esc(title) + '</h2><div class="hrow hscroll"><div class="hrow-inner"></div></div></div>');
    var inner2 = s.querySelector(".hrow-inner");
    items.forEach(function (it, i) {
      inner2.appendChild(render2(it, i));
    });
    return s;
  }
  function wideCard(title, sub, image, fit, progress) {
    return el('<div class="wcard f' + (fit ? " fit" : "") + '">' + img(image, title, "wimg") + (progress != null ? '<div class="pbar"><div style="width:' + Math.round(progress * 100) + '%"></div></div>' : "") + '<div class="wtitle">' + esc(title) + "</div>" + (sub ? '<div class="wsub">' + esc(sub) + "</div>" : "") + "</div>");
  }
  function openFavoriteVod(f, rerender) {
    var id = f.key.slice(f.key.indexOf(":") + 1);
    if (f.kind === "movie") {
      var m = repo.findMovie(id);
      if (m) openMovie(m, rerender);else toast(t("Tej pozycji nie ma już w playliście"));
    } else {
      var s = repo.findSeries(id);
      if (s) openSeries(s, rerender);else toast(t("Tej pozycji nie ma już w playliście"));
    }
  }
  function renderHome(main2, goTo2) {
    main2.innerHTML = "";
    var wrap = el('<div class="home scroll"></div>');
    main2.appendChild(wrap);
    var rerender = function rerender() {
      renderHome(main2, goTo2);
    };
    var cont = Object.keys(repo.progress).map(function (k) {
      return repo.progressOf(k);
    }).filter(function (p2) {
      return !p2.finished && p2.pos > 3e4;
    }).sort(function (a, b) {
      return b.at - a.at;
    }).slice(0, 20);
    var favLive = repo.favorites.filter(function (f) {
      return f.kind === "live";
    }).map(freshLive);
    var favVod = repo.favorites.filter(function (f) {
      return f.kind === "movie" || f.kind === "series";
    });
    var favRadio = repo.favorites.filter(function (f) {
      return f.kind === "radio";
    });
    var recent = repo.recent.map(function (r) {
      return r.kind === "live" ? freshLive(r) : r;
    });
    var sections = [rowSection(t("Kontynuuj oglądanie"), cont, function (p2) {
      var n = wideCard(p2.item.title, p2.item.subtitle || t("Pozostało {time}", {
        time: formatDuration(p2.dur - p2.pos)
      }), p2.item.image, false, p2.fraction);
      n.onEnter = function () {
        Player.play([p2.item], 0, -1, rerender);
      };
      return n;
    }), rowSection(t("Ulubione kanały"), favLive, function (f, i) {
      var n = wideCard(f.title, " ", f.image, true);
      requestEpg(n.querySelector(".wsub"), f);
      n.onEnter = function () {
        Player.play(favLive, i, -1);
      };
      return n;
    }), rowSection(t("Ostatnio oglądane"), recent, function (f, i) {
      var n = wideCard(f.title, f.kind === "radio" ? t("Radio") : " ", f.image, true);
      requestEpg(n.querySelector(".wsub"), f);
      n.onEnter = function () {
        if (f.kind === "radio") Radio.play(f);else Player.play(recent.filter(function (r) {
          return r.kind === "live";
        }), recent.filter(function (r) {
          return r.kind === "live";
        }).indexOf(f), -1);
      };
      return n;
    }), rowSection(t("Ulubione filmy i seriale"), favVod, function (f) {
      var n = el('<div class="card f">' + img(f.image, f.title, "poster") + '<div class="card-title">' + esc(f.title) + "</div></div>");
      n.onEnter = function () {
        openFavoriteVod(f, rerender);
      };
      return n;
    }), rowSection(t("Ulubione stacje radiowe"), favRadio, function (f) {
      var n = wideCard(f.title, f.subtitle, f.image, true);
      n.onEnter = function () {
        Radio.play(f);
      };
      return n;
    })].filter(Boolean);
    if (!sections.length) {
      var hello = el('<div class="center-msg"><h1>' + esc(t("Witaj w MojaTV")) + "</h1><p>" + esc(t("Tu pojawią się ulubione kanały, ostatnio oglądane i „kontynuuj oglądanie”.")) + "<br>" + esc(t("Czerwony przycisk na pilocie dodaje do ulubionych.")) + '</p><div class="row-btns"><div class="btn f" data-t="live">' + esc(t("Telewizja")) + '</div><div class="btn f" data-t="movies">' + esc(t("Filmy")) + '</div><div class="btn f" data-t="series">' + esc(t("Seriale")) + "</div></div></div>");
      hello.querySelectorAll(".btn").forEach(function (b) {
        b.onEnter = function () {
          goTo2(b.getAttribute("data-t"), true);
        };
      });
      wrap.appendChild(hello);
      if (repo.source && !repo.catalog && !repo.loading) repo.load();
      return;
    }
    sections.forEach(function (s) {
      wrap.appendChild(s);
    });
    if (repo.source && !repo.catalog && !repo.loading) repo.load();
  }
  var COUNTRIES = [["PL", "Polska"], ["OM", "Oman"], ["EG", "Egipt"], ["AE", "ZEA"], ["GB", "Wlk. Brytania"], ["US", "USA"], ["DE", "Niemcy"]];
  var radioSelected = null;
  var radioScreen = null;
  Radio.onChange(function (s) {
    if (radioScreen) radioScreen(s);
  });
  function renderRadio(main2) {
    main2.innerHTML = "";
    var root2 = el('<div class="cols"><div class="cats scroll"><input class="f search-input" data-group="cats" placeholder="' + esc(t("Szukaj stacji…")) + '"><div class="cat-list"></div></div><div class="lcol"><div class="chan-list scroll"></div></div><div class="epg-panel radio-now"></div></div>');
    main2.appendChild(root2);
    var input = root2.querySelector("input");
    var catList = root2.querySelector(".cat-list");
    var listBox = root2.querySelector(".chan-list");
    var panel = root2.querySelector(".radio-now");
    var station = [void 0, void 0, void 0];
    function drawNow(state) {
      if (!document.body.contains(root2)) return;
      var key2 = state ? state.item.key : null;
      listBox.querySelectorAll(".row").forEach(function (r) {
        r.classList.toggle("on-air", r.getAttribute("data-key") === key2);
      });
      if (key2 !== station[0]) {
        var hadFocus = panel.contains(nav.current());
        panel.innerHTML = !state ? '<div class="rn-empty">' + icon("radio") + "<p>" + esc(t("Wybierz stację i naciśnij OK. Tutaj zobaczysz tytuł utworu.")) + "</p></div>" : img(state.item.image, state.item.title, "rn-logo") + '<div class="rn-name">' + esc(state.item.title) + '</div><div class="rn-state"></div><div class="rn-rds"><div class="rn-label">' + esc(t("Teraz grają")) + '</div><div class="rn-text"></div></div><div class="row-btns"><div class="btn f rn-toggle" data-group="rnow"></div><div class="btn f rn-stop" data-group="rnow">' + icon("stop") + "<span>" + esc(t("Stop")) + '</span></div><div class="btn f rn-fav" data-group="rnow"></div></div>';
        if (state) {
          var it = state.item;
          var fav = panel.querySelector(".rn-fav");
          var label = function label() {
            fav.innerHTML = icon("star") + "<span>" + esc(repo.isFavorite(it.key) ? t("W ulubionych") : t("Dodaj do ulubionych")) + "</span>";
          };
          label();
          fav.onEnter = function () {
            repo.toggleFavorite(it);
            label();
          };
          panel.querySelector(".rn-toggle").onEnter = function () {
            Radio.toggle();
          };
          panel.querySelector(".rn-stop").onEnter = function () {
            Radio.stop();
          };
        }
        if (hadFocus) nav.focusFirst(state ? panel : listBox);
        station = [key2, void 0, void 0];
      }
      if (!state) return;
      if (state.state !== station[1]) {
        var paused = state.state === "paused" || state.state === "error";
        panel.querySelector(".rn-state").textContent = {
          buffering: t("Łączenie…"),
          playing: t("Na żywo"),
          paused: t("Pauza"),
          error: t("Błąd odtwarzania")
        }[state.state] || "";
        panel.querySelector(".rn-toggle").innerHTML = icon(paused ? "play" : "pause") + "<span>" + esc(paused ? t("Odtwórz") : t("Pauza")) + "</span>";
        station[1] = state.state;
      }
      if (state.text !== station[2]) {
        panel.querySelector(".rn-text").textContent = state.text;
        panel.querySelector(".rn-rds").classList.toggle("on", !!state.text);
        station[2] = state.text;
      }
    }
    radioScreen = drawNow;
    var playlistRadio = (repo.catalog && repo.catalog.radioChannels || []).map(function (ch) {
      var it = liveItem(ch);
      it.kind = "radio";
      it.key = "radio:pl-" + ch.id;
      return it;
    });
    var options = [{
      id: "fav",
      name: "★ " + t("Ulubione")
    }];
    if (playlistRadio.length) options.push({
      id: "playlist",
      name: t("Z Twojej playlisty"),
      count: playlistRadio.length
    });
    COUNTRIES.forEach(function (c) {
      options.push({
        id: "c:" + c[0],
        name: t(c[1])
      });
    });
    if (!radioSelected) radioSelected = "c:" + (repo.settings.radioCountry || "PL");
    var token = 0;
    function showList(items, emptyText) {
      if (!items.length) {
        listBox.innerHTML = '<div class="empty">' + esc(emptyText) + "</div>";
        return;
      }
      lazyList(listBox, items, function (it) {
        var n = el('<div class="row f' + (Radio.current() && Radio.current().item.key === it.key ? " on-air" : "") + '" data-group="list" data-key="' + esc(it.key) + '">' + img(it.image, it.title, "logo-s") + '<span class="name">' + esc(it.title) + (it.subtitle ? "<small>" + esc(it.subtitle) + "</small>" : "") + "</span>" + (repo.isFavorite(it.key) ? icon("star", "fav") : "") + "</div>");
        n.onEnter = function () {
          Radio.play(it);
        };
        n.onKey = function (k) {
          if (k !== "red") return false;
          var added = repo.toggleFavorite(it);
          var star = n.querySelector(".fav");
          if (added && !star) n.insertAdjacentHTML("beforeend", icon("star", "fav"));
          if (!added && star) star.parentNode.removeChild(star);
          toast(added ? t("Dodano do ulubionych") : t("Usunięto z ulubionych"));
          return true;
        };
        return n;
      });
    }
    function load(promise, focus) {
      var my = ++token;
      listBox.innerHTML = '<div class="center-msg"><div class="spinner"></div></div>';
      promise.then(function (list) {
        if (my !== token) return;
        showList(list.map(radioItem), t("Brak stacji."));
        var cur = nav.current(),
          first = listBox.querySelector(".f");
        if (focus && first && cur && catList.contains(cur)) nav.focus(first);
      }, function () {
        if (my === token) listBox.innerHTML = '<div class="empty">' + esc(t("Nie udało się pobrać listy stacji.")) + "</div>";
      });
    }
    function fill(id, focus) {
      radioSelected = id;
      token++;
      if (id === "fav") showList(repo.favorites.filter(function (f) {
        return f.kind === "radio";
      }), t("Brak ulubionych stacji. Czerwony przycisk dodaje do ulubionych."));else if (id === "playlist") showList(playlistRadio, t("Brak stacji."));else {
        var cc = id.slice(2);
        repo.settings.radioCountry = cc;
        repo.saveSettings();
        load(RadioBrowser.top(cc), focus);
      }
      if (focus && id.indexOf("c:") !== 0) setTimeout(function () {
        var f = listBox.querySelector(".f");
        if (f) nav.focus(f);
      }, 0);
    }
    input.oninput = debounce(function () {
      var q2 = input.value.trim();
      if (q2.length >= 2) load(RadioBrowser.search(q2));
    }, 600);
    input.onSubmit = function () {
      nav.focus(input);
    };
    categoryColumn(catList, options, radioSelected, fill);
    fill(radioSelected, false);
    drawNow(Radio.current());
  }
  var lastQuery = "";
  function renderSearch(main2) {
    if (!catalogGate(main2)) return;
    main2.innerHTML = "";
    var root2 = el('<div class="search scroll"><input class="f search-input big" placeholder="' + esc(t("Szukaj kanałów, filmów i seriali…")) + '"><div class="results"></div></div>');
    main2.appendChild(root2);
    var input = root2.querySelector("input");
    var results = root2.querySelector(".results");
    input.value = lastQuery;
    function run() {
      lastQuery = input.value;
      var r = repo.search(input.value);
      results.innerHTML = "";
      if (input.value.trim().length < 2) {
        results.innerHTML = '<div class="empty">' + esc(t("Wpisz co najmniej 2 znaki (OK otwiera klawiaturę).")) + "</div>";
        return;
      }
      if (!r.live.length && !r.movies.length && !r.series.length) {
        results.innerHTML = '<div class="empty">' + esc(t("Nic nie znaleziono.")) + "</div>";
        return;
      }
      var channels = liveItems(r.live);
      [rowSection(t("Kanały") + " (" + channels.length + ")", channels, function (it, i) {
        var n = wideCard(it.title, (it.quals || []).join(" · "), it.image, true);
        n.onEnter = function () {
          Player.play(channels, i, -1);
        };
        return n;
      }), rowSection(t("Filmy") + " (" + r.movies.length + ")", r.movies, function (m) {
        var n = el('<div class="card f">' + img(m.poster, m.name, "poster") + '<div class="card-title">' + esc(m.name) + "</div></div>");
        n.onEnter = function () {
          openMovie(m);
        };
        return n;
      }), rowSection(t("Seriale i show") + " (" + r.series.length + ")", r.series, function (s) {
        var n = el('<div class="card f">' + img(s.poster, s.name, "poster") + '<div class="card-title">' + esc(s.name) + "</div></div>");
        n.onEnter = function () {
          openSeries(s);
        };
        return n;
      })].filter(Boolean).forEach(function (s) {
        results.appendChild(s);
      });
    }
    input.oninput = debounce(run, 400);
    input.onSubmit = run;
    run();
  }
  function renderSettings(main2, actions) {
    main2.innerHTML = "";
    var s = repo.settings;
    var src = repo.source || {};
    var a = repo.account;
    var c = repo.catalog;
    var info = [[t("Źródło"), src.type === "xtream" ? "Xtream Codes" : t("Playlista M3U")], [t("Adres"), src.type === "xtream" ? src.server + " · " + src.username : String(src.m3uUrl || "").slice(0, 70)]];
    if (a) {
      info.push([t("Status konta"), a.status || "—"]);
      if (a.expiresAt) info.push([t("Ważne do"), new Date(a.expiresAt).toLocaleDateString(LANG === "ar" ? "ar-OM" : LANG === "en" ? "en-GB" : "pl-PL")]);
      info.push([t("Połączenia"), (a.activeConnections || "?") + " / " + (a.maxConnections || "?")]);
    }
    if (c) info.push([t("Zawartość"), t("{live} kanałów · {movies} filmów · {series} seriali", {
      live: c.live.length,
      movies: c.movies.length,
      series: c.series.length
    })]);
    var root2 = el('<div class="settings scroll"><h1>' + esc(t("Ustawienia")) + '</h1><div class="info"></div><div class="opts"></div><p class="muted small">' + esc(t("MojaTV dla Samsung TV · odtwarza Twoje własne playlisty")) + "</p></div>");
    root2.querySelector(".info").innerHTML = info.map(function (r) {
      return '<div class="info-row"><span>' + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b></div>";
    }).join("");
    main2.appendChild(root2);
    var opts = root2.querySelector(".opts");
    function opt(label, value, fn) {
      var n = el('<div class="opt f"><span>' + esc(label) + '</span><b class="val">' + esc(value || "") + "</b></div>");
      n.onEnter = function () {
        fn(n);
      };
      opts.appendChild(n);
      return n;
    }
    var me = activeProfile();
    opt(t("Profil"), profileName(me) + " · " + appLangName(me.lang) + " " + NEXT, function () {
      actions.switchProfile();
    });
    opt(t("Playlisty"), playlistName(activePlaylist()) + " (" + playlists().length + ") " + NEXT, function () {
      actions.playlists();
    });
    opt(t("Odśwież playlistę"), "", function () {
      repo.load(true);
      toast(t("Odświeżam playlistę…"));
    });
    if (src.type === "xtream") {
      opt(t("Format kanałów na żywo"), s.liveFormat === "ts" ? "MPEG-TS" : "HLS", function (n) {
        s.liveFormat = s.liveFormat === "ts" ? "m3u8" : "ts";
        repo.saveSettings();
        n.querySelector(".val").textContent = s.liveFormat === "ts" ? "MPEG-TS" : "HLS";
        repo.load(true);
      });
    }
    var Q = [["best", t("Najwyższa dostępna")], ["fhd", t("Do Full HD (bez 4K i RAW)")], ["hd", t("Do HD")], ["sd", t("Oszczędna (SD)")]];
    function qName() {
      return (Q.filter(function (x) {
        return x[0] === s.liveQuality;
      })[0] || Q[0])[1];
    }
    opt(t("Jakość kanałów na żywo"), qName(), function (n) {
      var i = Q.map(function (x) {
        return x[0];
      }).indexOf(s.liveQuality);
      s.liveQuality = Q[(i + 1) % Q.length][0];
      repo.saveSettings();
      n.querySelector(".val").textContent = qName();
    });
    opt(t("Łącz wersje kanału (4K, FHD, HD…)"), s.groupQuality ? t("Tak") : t("Nie"), function (n) {
      s.groupQuality = !s.groupQuality;
      repo.saveSettings();
      n.querySelector(".val").textContent = s.groupQuality ? t("Tak") : t("Nie");
    });
    opt(t("Ukryj treści dla dorosłych"), s.hideAdult ? t("Tak") : t("Nie"), function (n) {
      s.hideAdult = !s.hideAdult;
      repo.saveSettings();
      n.querySelector(".val").textContent = s.hideAdult ? t("Tak") : t("Nie");
      repo.load(true);
    });
    var langOpt = opt(t("Języki i kategorie"), langSummary(), function () {
      openLanguages("live", function () {
        langOpt.querySelector(".val").textContent = langSummary();
        nav.focus(langOpt);
      });
    });
    opt(t("Kategorie w zakładce Show"), NEXT, function () {
      openShowSettings();
    });
    opt(t("Wyczyść historię oglądania"), "", function () {
      repo.clearHistory();
      toast(t("Historia wyczyszczona"));
    });
  }
  function appLangName(code) {
    var l = APP_LANGS.filter(function (x) {
      return x.code === code;
    })[0];
    return l ? l.name : "Polski";
  }
  function langSummary() {
    var parts = [[t("TV"), "live"], [t("Filmy"), "movies"], [t("Seriale"), "series"]].filter(function (x) {
      return repo.langFilter(x[1]);
    });
    if (!parts.length) return t("Wszystkie") + " " + NEXT;
    return parts.map(function (x) {
      return x[0] + ": " + filterLabel(x[1]);
    }).join(" · ") + " " + NEXT;
  }
  function openShowSettings(onDone) {
    if (!repo.catalog) {
      toast(t("Playlista jeszcze się wczytuje…"));
      return;
    }
    var o = el('<div class="detail plain"><div class="detail-content scroll"><h1>' + esc(t("Kategorie Show")) + '</h1><p class="muted mode"></p><div class="row-btns"><div class="btn f auto">' + esc(t("Wybierz automatycznie")) + '</div></div><div class="checks"></div></div></div>');
    document.getElementById("app").appendChild(o);
    function close() {
      nav.pop();
      o.parentNode.removeChild(o);
      if (onDone) onDone();
    }
    nav.push(o, {
      onBack: close
    });
    var selected2 = (repo.settings.showCategories || repo.autoShowKeys()).slice();
    var mode2 = o.querySelector(".mode");
    function setMode() {
      mode2.textContent = repo.settings.showCategories ? t("Wybór ręczny. OK zaznacza lub odznacza kategorię.") : t("Tryb automatyczny: zaznaczone są kategorie rozpoznane po nazwie. Zmiana dowolnej pozycji przełącza na wybór ręczny.");
    }
    setMode();
    var checks = o.querySelector(".checks");
    function render2() {
      checks.innerHTML = "";
      repo.allShowCandidates().forEach(function (cat) {
        var on = selected2.indexOf(cat.key) >= 0;
        var n = el('<div class="check f' + (on ? " on" : "") + '"><span class="box"></span><span>' + esc(cat.name) + "</span><small>" + esc(cat.isSeries ? t("Seriale") : t("Filmy")) + "</small></div>");
        n.onEnter = function () {
          var i = selected2.indexOf(cat.key);
          if (i >= 0) selected2.splice(i, 1);else selected2.push(cat.key);
          n.classList.toggle("on", i < 0);
          repo.settings.showCategories = selected2.slice();
          repo.saveSettings();
          setMode();
        };
        checks.appendChild(n);
      });
    }
    render2();
    o.querySelector(".auto").onEnter = function () {
      repo.settings.showCategories = null;
      repo.saveSettings();
      selected2 = repo.autoShowKeys();
      setMode();
      render2();
    };
    nav.focusFirst(o);
  }
  function renderLogin(container, onDone, opts) {
    opts = opts || {};
    var more = !!(opts.add || opts.edit);
    var d = window.MOJATV_DEFAULTS || {};
    if (more) d = {};
    var saved = opts.edit ? opts.edit.source : opts.add ? {} : repo.source || {};
    function signIn(cfg, name) {
      return repo.signIn(cfg, {
        add: opts.add,
        id: opts.edit && opts.edit.id,
        name: name || (opts.edit ? opts.edit.name : "")
      });
    }
    function typedName() {
      var f = root2.querySelector('input[name="plname"]');
      return f ? f.value.trim() : "";
    }
    var hasDefaults = !!(d.server || d.m3uUrl);
    var tab = saved.type === "m3u" || !saved.type && d.m3uUrl && !d.server ? "m3u" : saved.type === "xtream" || hasDefaults ? "xtream" : "phone";
    container.innerHTML = "";
    var root2 = el('<div class="login"><div class="login-box"><div class="login-logo">' + icon("live") + "<h1>MojaTV</h1><p>" + esc(opts.edit ? t("Zmień dane playlisty") : opts.add ? t("Dodaj kolejną playlistę") : t("Dodaj swoją playlistę IPTV")) + '</p></div><div class="row-btns tabs"><div class="btn f tab" data-t="phone">' + esc(t("Telefonem (kod QR)")) + '</div><div class="btn f tab" data-t="xtream">Xtream Codes</div><div class="btn f tab" data-t="m3u">' + esc(t("Playlista M3U")) + '</div></div><div class="fields phone"><div class="pair"><div class="qr-box"><canvas width="420" height="420"></canvas></div><div class="pair-info"><div class="pair-step"><b>1</b><span>' + t("Na telefonie otwórz <b>MojaTV → Ustawienia → Wyślij profil na telewizor</b>.") + '</span></div><div class="pair-step"><b>2</b><span>' + t("Wybierz profil i dotknij <b>Zeskanuj kod QR z telewizora</b>.") + '</span></div><div class="pair-step"><b>3</b><span>' + t("Skieruj aparat na ten kod. Telewizor sam znajdzie telefon w sieci Wi‑Fi.") + '</span></div><div class="pair-pin">PIN <span class="pin"></span></div><div class="pair-status"><div class="spinner small"></div><span class="txt"></span></div></div></div></div><div class="fields xtream"><input class="f" name="server" placeholder="' + esc(t("Adres serwera, np. http://serwer.com:8080")) + '"><input class="f" name="username" placeholder="' + esc(t("Nazwa użytkownika")) + '"><input class="f" name="password" placeholder="' + esc(t("Hasło")) + '"></div><div class="fields m3u"><input class="f" name="m3uUrl" placeholder="' + esc(t("Link do playlisty M3U (http://…)")) + '"></div>' + (more ? '<div class="fields plname"><input class="f" name="plname" placeholder="' + esc(t("Nazwa playlisty, np. Dom albo Sport (opcjonalnie)")) + '"></div>' : "") + '<p class="muted small manual-hint">' + esc(t("OK otwiera klawiaturę telewizora. Możesz też wpisać dane wcześniej w pliku js/defaults.js przed instalacją.")) + '</p><div class="login-error"></div><div class="row-btns submit-row"><div class="btn primary f submit">' + esc(more ? t("Zapisz playlistę") : t("Zaloguj")) + "</div></div></div></div>");
    container.appendChild(root2);
    function field2(n) {
      return root2.querySelector('input[name="' + n + '"]');
    }
    field2("server").value = saved.server || d.server || "";
    field2("username").value = saved.username || d.username || "";
    field2("password").value = saved.password || d.password || "";
    field2("m3uUrl").value = saved.m3uUrl || d.m3uUrl || "";
    if (opts.edit) field2("plname").value = opts.edit.name || "";
    var err = root2.querySelector(".login-error");
    var submit = root2.querySelector(".submit");
    var busy = false;
    var pairing = null;
    var pairStatus = root2.querySelector(".pair-status .txt");
    var pairSpinner = root2.querySelector(".pair-status .spinner");
    function stopPairing() {
      if (pairing) pairing.stop();
      pairing = null;
    }
    function startPhone() {
      stopPairing();
      if (!document.body.contains(root2)) return;
      pairing = startPairing({
        onProfile: function onProfile(profile, phoneIp) {
          if (!document.body.contains(root2)) return;
          var me = pairing;
          busy = true;
          err.textContent = "";
          pairSpinner.style.display = "";
          pairStatus.textContent = t("Odebrano profil {name} z telefonu. Wczytywanie kanałów…", {
            name: profile.name ? "„" + profile.name + "”" : ""
          }).replace("  ", " ");
          signIn(profileToSource(profile), profile.name).then(function () {
            busy = false;
            me.report(true, "Gotowe! Telewizor jest zalogowany.");
            if (more) setTimeout(onDone, 1500);else onDone();
          }, function (e) {
            busy = false;
            var msg = e.message || t("Nie udało się zalogować.");
            me.report(false, "Telewizor: " + msg);
            err.textContent = msg;
            if (tab === "phone") startPhone();
          });
        },
        onSweep: function onSweep(n) {
          if (n >= 3 && pairing) {
            pairStatus.textContent = t("Wciąż szukam telefonu… Sprawdź, czy telefon jest w tej samej sieci Wi‑Fi co telewizor{net} i czy ekran „Wyślij profil na telewizor” jest otwarty.", {
              net: pairing.ip ? " (" + pairing.ip.slice(0, pairing.ip.lastIndexOf(".")) + ".x)" : ""
            });
          }
        }
      });
      drawQr(root2.querySelector(".qr-box canvas"), pairing.link);
      root2.querySelector(".pair-pin .pin").textContent = pairing.pin;
      pairSpinner.style.display = "";
      pairStatus.textContent = pairing.ip ? t("Czekam na telefon… (adres telewizora: {ip})", {
        ip: pairing.ip
      }) : t("Czekam na telefon… Nie znam adresu telewizora, szukanie może potrwać dłużej.");
    }
    function setTab(t2) {
      tab = t2;
      root2.querySelector(".fields.phone").style.display = t2 === "phone" ? "" : "none";
      root2.querySelector(".fields.xtream").style.display = t2 === "xtream" ? "" : "none";
      root2.querySelector(".fields.m3u").style.display = t2 === "m3u" ? "" : "none";
      if (more) root2.querySelector(".fields.plname").style.display = t2 === "phone" ? "none" : "";
      root2.querySelector(".submit-row").style.display = t2 === "phone" ? "none" : "";
      root2.querySelector(".manual-hint").style.display = t2 === "phone" ? "none" : "";
      root2.querySelector(".login-box").classList.toggle("wide", t2 === "phone");
      root2.querySelectorAll(".tab").forEach(function (b) {
        b.classList.toggle("sel", b.getAttribute("data-t") === t2);
      });
      if (t2 === "phone") {
        if (!pairing) startPhone();
      } else stopPairing();
    }
    root2.querySelectorAll(".tab").forEach(function (b) {
      b.onEnter = function () {
        setTab(b.getAttribute("data-t"));
      };
    });
    function go() {
      if (busy) return;
      var cfg;
      if (tab === "xtream") {
        cfg = credentialsFromUrl(field2("server").value) || {
          type: "xtream",
          server: field2("server").value.trim(),
          username: field2("username").value.trim(),
          password: field2("password").value.trim()
        };
      } else {
        var detected = credentialsFromUrl(field2("m3uUrl").value);
        cfg = detected || {
          type: "m3u",
          m3uUrl: field2("m3uUrl").value.trim()
        };
      }
      busy = true;
      err.textContent = "";
      submit.innerHTML = '<div class="spinner small"></div> ' + esc(t("Wczytywanie…"));
      signIn(cfg, typedName()).then(function () {
        busy = false;
        onDone();
      }, function (e) {
        busy = false;
        submit.textContent = more ? t("Zapisz playlistę") : t("Zaloguj");
        err.textContent = e.message || t("Nie udało się zalogować.");
      });
    }
    submit.onEnter = go;
    root2.querySelectorAll("input").forEach(function (i) {
      i.onSubmit = function () {
        nav.focus(i);
      };
    });
    var watch = setInterval(function () {
      if (!document.body.contains(root2)) {
        clearInterval(watch);
        stopPairing();
      }
    }, 1e3);
    setTab(tab);
    nav.focus(tab === "phone" ? root2.querySelector('.tab[data-t="phone"]') : submit);
  }

  // src/avatars.js
  function _svg(bg, body) {
    return '<svg class="av" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="' + bg + '"/>' + body + "</svg>";
  }
  function eye(x, y, r, look) {
    var dx = look || 0;
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff"/><circle cx="' + (x + dx) + '" cy="' + (y + r * 0.1) + '" r="' + r * 0.55 + '" fill="#1b1f27"/><circle cx="' + (x + dx + r * 0.2) + '" cy="' + (y - r * 0.2) + '" r="' + r * 0.18 + '" fill="#fff"/>';
  }
  function cheek(x, y) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="5" ry="3" fill="#ff7a8a" opacity=".55"/>';
  }
  function bubble(x, y, r) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>';
  }
  var AVATARS = [{
    id: "fish",
    name: "Rybka",
    svg: function svg() {
      return _svg("#3e8ed0", bubble(80, 22, 5) + bubble(88, 34, 3) + '<path d="M70 50 L90 34 L86 50 L90 66 Z" fill="#ffd34d"/><ellipse cx="46" cy="50" rx="30" ry="22" fill="#ff7eb6"/><path d="M40 30 Q50 18 60 30 Z" fill="#ffd34d"/><path d="M44 70 Q52 80 58 69 Z" fill="#ffd34d"/><circle cx="52" cy="42" r="3.5" fill="#ffc2dd"/><circle cx="62" cy="50" r="3.5" fill="#ffc2dd"/><circle cx="52" cy="58" r="3.5" fill="#ffc2dd"/>' + eye(32, 45, 8, -1) + '<path d="M22 58 Q27 62 32 58" fill="none" stroke="#1b1f27" stroke-width="2.5" stroke-linecap="round"/>');
    }
  }, {
    id: "shark",
    name: "Rekin",
    svg: function svg() {
      return _svg("#1f6f9f", '<path d="M8 82 Q30 74 50 82 T92 82 V100 H8 Z" fill="#2b8bc4" opacity=".6"/><path d="M80 52 L96 36 L93 56 L97 72 Z" fill="#7d93a8"/><path d="M46 32 L58 10 L64 34 Z" fill="#7d93a8"/><path d="M8 54 Q14 30 50 30 Q78 30 86 52 Q78 72 46 72 Q16 72 8 54 Z" fill="#9fb3c6"/><path d="M10 56 Q20 70 46 70 Q70 70 82 58 Q60 62 40 60 Q22 59 10 56 Z" fill="#eef3f7"/><path d="M16 58 L20 64 L24 58 L28 64 L32 58 L36 64 L40 59" fill="#fff" stroke="#5e7286" stroke-width="1.5" stroke-linejoin="round"/><path d="M56 44 Q58 52 54 58 M62 44 Q64 52 60 58" fill="none" stroke="#7d93a8" stroke-width="2.5" stroke-linecap="round"/>' + eye(30, 44, 6.5, 1) + '<path d="M24 36 L36 39" stroke="#1b1f27" stroke-width="3" stroke-linecap="round"/>');
    }
  }, {
    id: "octopus",
    name: "Ośmiornica",
    svg: function svg() {
      var legs = "";
      [18, 31, 44, 57, 70, 83].forEach(function (x, i) {
        legs += '<path d="M' + x + " 60 Q" + (x + (i % 2 ? 6 : -6)) + " 78 " + x + ' 90" fill="none" stroke="#a45ad6" stroke-width="9" stroke-linecap="round"/>';
      });
      return _svg("#2bb3a3", bubble(84, 18, 4) + legs + '<ellipse cx="50" cy="44" rx="34" ry="30" fill="#b86ee8"/><circle cx="38" cy="24" r="4" fill="#d9a6ff"/><circle cx="62" cy="20" r="3" fill="#d9a6ff"/>' + eye(38, 46, 9, 1) + eye(62, 46, 9, -1) + cheek(28, 60) + cheek(72, 60) + '<path d="M44 62 Q50 68 56 62" fill="none" stroke="#1b1f27" stroke-width="3" stroke-linecap="round"/>');
    }
  }, {
    id: "crab",
    name: "Krab",
    svg: function svg() {
      return _svg("#f5c26b", '<path d="M8 92 Q50 80 92 92 V100 H8 Z" fill="#e9a94a"/><path d="M22 60 L8 72 M24 66 L12 82 M78 60 L92 72 M76 66 L88 82" stroke="#d63c3c" stroke-width="5" stroke-linecap="round"/><path d="M26 44 L14 28" stroke="#d63c3c" stroke-width="5" stroke-linecap="round"/><path d="M74 44 L86 28" stroke="#d63c3c" stroke-width="5" stroke-linecap="round"/><path d="M4 22 Q10 8 22 16 L16 24 L24 26 Q18 36 6 30 Z" fill="#e5484d"/><path d="M96 22 Q90 8 78 16 L84 24 L76 26 Q82 36 94 30 Z" fill="#e5484d"/><ellipse cx="50" cy="60" rx="30" ry="20" fill="#e5484d"/><path d="M40 42 L40 30 M60 42 L60 30" stroke="#d63c3c" stroke-width="4"/>' + eye(40, 28, 7, 0) + eye(60, 28, 7, 0) + '<path d="M40 64 Q50 72 60 64" fill="none" stroke="#1b1f27" stroke-width="3" stroke-linecap="round"/>' + cheek(32, 62) + cheek(68, 62));
    }
  }, {
    id: "turtle",
    name: "Żółwik",
    svg: function svg() {
      return _svg("#6cc6e8", '<ellipse cx="22" cy="74" rx="10" ry="6" fill="#7ccf6a"/><ellipse cx="68" cy="76" rx="10" ry="6" fill="#7ccf6a"/><path d="M86 58 L96 62 L86 64 Z" fill="#7ccf6a"/><path d="M20 64 Q22 30 54 30 Q86 30 88 64 Z" fill="#3f9a4a"/><path d="M38 36 L48 48 L60 48 L70 36 M48 48 L44 64 M60 48 L64 64" fill="none" stroke="#2f7a3a" stroke-width="3"/><rect x="18" y="60" width="72" height="8" rx="4" fill="#cfe58f"/><circle cx="16" cy="52" r="14" fill="#7ccf6a"/>' + eye(12, 48, 5, -1) + '<path d="M8 58 Q12 61 16 58" fill="none" stroke="#1b1f27" stroke-width="2" stroke-linecap="round"/>');
    }
  }, {
    id: "whale",
    name: "Wieloryb",
    svg: function svg() {
      return _svg("#8fd3f4", '<path d="M50 20 Q46 8 40 10 M50 20 Q54 8 60 10 M50 20 V30" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M76 56 Q92 40 96 50 Q90 56 96 66 Q88 70 76 64 Z" fill="#3a6fb0"/><path d="M8 60 Q8 32 44 32 Q80 32 80 60 Q80 80 44 80 Q8 80 8 60 Z" fill="#4a86c8"/><path d="M10 64 Q20 78 44 78 Q70 78 78 64 Z" fill="#cfe6f7"/><path d="M16 66 H74 M20 71 H70" stroke="#a8cbe6" stroke-width="2"/>' + eye(28, 54, 6, 1) + cheek(24, 64) + '<path d="M30 64 Q36 68 42 64" fill="none" stroke="#1b1f27" stroke-width="2.5" stroke-linecap="round"/>');
    }
  }, {
    id: "puffer",
    name: "Rozdymka",
    svg: function svg() {
      var spikes = "";
      for (var i = 0; i < 16; i++) {
        var a = i / 16 * Math.PI * 2;
        var x1 = 50 + Math.cos(a) * 28,
          y1 = 52 + Math.sin(a) * 28,
          x2 = 50 + Math.cos(a) * 38,
          y2 = 52 + Math.sin(a) * 38;
        spikes += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="#e0a91a" stroke-width="4" stroke-linecap="round"/>';
      }
      return _svg("#2a9d8f", spikes + '<circle cx="50" cy="52" r="30" fill="#ffd34d"/><ellipse cx="50" cy="64" rx="20" ry="12" fill="#fff4c2"/>' + eye(40, 46, 8, 1) + eye(60, 46, 8, -1) + '<circle cx="50" cy="64" r="5" fill="#e5484d"/><path d="M36 36 L44 40 M64 36 L56 40" stroke="#1b1f27" stroke-width="2.5" stroke-linecap="round"/>');
    }
  }, {
    id: "jelly",
    name: "Meduza",
    svg: function svg() {
      var t2 = "";
      [30, 40, 50, 60, 70].forEach(function (x, i) {
        t2 += '<path d="M' + x + " 56 Q" + (x + (i % 2 ? 6 : -6)) + " 70 " + x + " 80 T" + x + ' 94" fill="none" stroke="#ff9ed0" stroke-width="4" stroke-linecap="round"/>';
      });
      return _svg("#3b3f8f", '<circle cx="18" cy="20" r="2" fill="#fff"/><circle cx="84" cy="30" r="2" fill="#fff"/><circle cx="76" cy="12" r="1.5" fill="#fff"/>' + t2 + '<path d="M18 58 Q18 18 50 18 Q82 18 82 58 Q74 52 66 58 Q58 52 50 58 Q42 52 34 58 Q26 52 18 58 Z" fill="#ff7ec0"/><path d="M30 30 Q36 24 44 24" fill="none" stroke="#ffc6e5" stroke-width="4" stroke-linecap="round"/>' + eye(40, 40, 7, 0) + eye(60, 40, 7, 0) + '<path d="M44 49 Q50 54 56 49" fill="none" stroke="#1b1f27" stroke-width="2.5" stroke-linecap="round"/>');
    }
  }, {
    id: "robot",
    name: "Robot",
    svg: function svg() {
      return _svg("#8e4ec6", '<line x1="50" y1="12" x2="50" y2="24" stroke="#cfd6df" stroke-width="4"/><circle cx="50" cy="10" r="5" fill="#ff5a5a"/><rect x="10" y="40" width="8" height="18" rx="3" fill="#9aa5b3"/><rect x="82" y="40" width="8" height="18" rx="3" fill="#9aa5b3"/><rect x="18" y="24" width="64" height="54" rx="14" fill="#cfd6df"/><rect x="26" y="34" width="48" height="26" rx="10" fill="#2a3240"/><circle cx="40" cy="47" r="7" fill="#5fe3ff"/><circle cx="60" cy="47" r="7" fill="#5fe3ff"/><circle cx="42" cy="45" r="2.5" fill="#fff"/><circle cx="62" cy="45" r="2.5" fill="#fff"/><rect x="36" y="66" width="28" height="6" rx="3" fill="#2a3240"/><path d="M40 66 V72 M46 66 V72 M52 66 V72 M58 66 V72" stroke="#cfd6df" stroke-width="2"/><rect x="30" y="82" width="40" height="10" rx="4" fill="#9aa5b3"/>');
    }
  }, {
    id: "monster",
    name: "Potworek",
    svg: function svg() {
      return _svg("#f5b84a", '<path d="M26 26 L20 8 L36 22 Z M74 26 L80 8 L64 22 Z" fill="#fff6d6"/><path d="M16 90 Q12 30 50 22 Q88 30 84 90 Z" fill="#46c46a"/><circle cx="30" cy="70" r="4" fill="#38a457"/><circle cx="74" cy="56" r="5" fill="#38a457"/><circle cx="68" cy="80" r="3" fill="#38a457"/>' + eye(50, 46, 15, 2) + '<path d="M32 70 Q50 86 68 70 Z" fill="#7a1f2b"/><path d="M40 71 L43 77 L46 72 M54 72 L57 77 L60 71" fill="#fff" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>');
    }
  }, {
    id: "alien",
    name: "Kosmita",
    svg: function svg() {
      return _svg("#1d2440", '<circle cx="14" cy="16" r="1.8" fill="#fff"/><circle cx="86" cy="22" r="1.5" fill="#fff"/><circle cx="80" cy="84" r="1.8" fill="#fff"/><circle cx="12" cy="76" r="1.4" fill="#fff"/><path d="M34 22 L26 8 M66 22 L74 8" stroke="#8ef06a" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="8" r="4" fill="#ffe14d"/><circle cx="74" cy="8" r="4" fill="#ffe14d"/><path d="M50 18 Q84 18 82 52 Q80 82 50 88 Q20 82 18 52 Q16 18 50 18 Z" fill="#8ef06a"/><ellipse cx="36" cy="50" rx="10" ry="13" fill="#1b1f27" transform="rotate(-20 36 50)"/><ellipse cx="64" cy="50" rx="10" ry="13" fill="#1b1f27" transform="rotate(20 64 50)"/><circle cx="39" cy="45" r="3" fill="#fff"/><circle cx="67" cy="45" r="3" fill="#fff"/><path d="M42 72 Q50 78 58 72" fill="none" stroke="#1b1f27" stroke-width="3" stroke-linecap="round"/>');
    }
  }, {
    id: "cat",
    name: "Kotek",
    svg: function svg() {
      return _svg("#d6409f", '<path d="M20 40 L22 12 L42 28 Z M80 40 L78 12 L58 28 Z" fill="#ff9e3d"/><path d="M25 34 L26 20 L36 28 Z M75 34 L74 20 L64 28 Z" fill="#ffc2d6"/><ellipse cx="50" cy="54" rx="34" ry="30" fill="#ffae4d"/><path d="M40 26 L42 36 M50 24 V35 M60 26 L58 36" stroke="#e8832a" stroke-width="4" stroke-linecap="round"/>' + eye(38, 50, 8, 1) + eye(62, 50, 8, -1) + '<path d="M47 62 L53 62 L50 66 Z" fill="#ff6f91"/><path d="M50 66 Q46 72 41 69 M50 66 Q54 72 59 69" fill="none" stroke="#1b1f27" stroke-width="2.5" stroke-linecap="round"/><path d="M22 62 L6 60 M22 67 L8 70 M78 62 L94 60 M78 67 L92 70" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' + cheek(28, 64) + cheek(72, 64));
    }
  }, {
    id: "ghost",
    name: "Duszek",
    svg: function svg() {
      return _svg("#4b3f72", '<circle cx="80" cy="20" r="9" fill="#fff6c2"/><circle cx="76" cy="17" r="8" fill="#4b3f72"/><path d="M20 90 V46 Q20 14 50 14 Q80 14 80 46 V90 L70 82 L60 90 L50 82 L40 90 L30 82 Z" fill="#f4f6fb"/><ellipse cx="38" cy="44" rx="6" ry="8" fill="#1b1f27"/><ellipse cx="62" cy="44" rx="6" ry="8" fill="#1b1f27"/><circle cx="40" cy="41" r="2" fill="#fff"/><circle cx="64" cy="41" r="2" fill="#fff"/><ellipse cx="50" cy="62" rx="6" ry="8" fill="#1b1f27"/>' + cheek(30, 56) + cheek(70, 56));
    }
  }, {
    id: "dino",
    name: "Dinozaur",
    svg: function svg() {
      return _svg("#ffd9a0", '<path d="M30 24 L36 14 L42 24 L48 14 L54 24 L60 16 L64 26" fill="#2f9e8f"/><path d="M20 92 V52 Q20 22 52 22 Q86 22 88 50 Q90 66 70 66 H48 V92 Z" fill="#46c6b4"/><path d="M48 66 H70 Q82 66 86 58" fill="none" stroke="#2f9e8f" stroke-width="3"/><circle cx="78" cy="40" r="2.5" fill="#2f9e8f"/>' + eye(46, 40, 9, 2) + '<path d="M56 56 Q66 60 76 56" fill="none" stroke="#1b1f27" stroke-width="3" stroke-linecap="round"/><path d="M60 66 L63 71 L66 66 M70 66 L73 71 L76 66" fill="#fff"/><circle cx="30" cy="70" r="4" fill="#2f9e8f"/><circle cx="36" cy="82" r="3" fill="#2f9e8f"/>');
    }
  }, {
    id: "frog",
    name: "Żabka",
    svg: function svg() {
      return _svg("#6cc6e8", '<ellipse cx="50" cy="88" rx="44" ry="10" fill="#3f9a4a"/><circle cx="32" cy="34" r="14" fill="#7ccf6a"/><circle cx="68" cy="34" r="14" fill="#7ccf6a"/><ellipse cx="50" cy="60" rx="36" ry="26" fill="#7ccf6a"/>' + eye(32, 32, 9, 1) + eye(68, 32, 9, -1) + '<path d="M28 62 Q50 82 72 62" fill="#d6405a" stroke="#1b1f27" stroke-width="2.5" stroke-linejoin="round"/><path d="M44 72 Q50 66 56 72 Q50 78 44 72 Z" fill="#ff8aa0"/>' + cheek(22, 58) + cheek(78, 58));
    }
  }, {
    id: "owl",
    name: "Sówka",
    svg: function svg() {
      return _svg("#2b3a67", '<circle cx="89" cy="12" r="6" fill="#fff6c2"/><path d="M20 30 L26 12 L38 26 Z M80 30 L74 12 L62 26 Z" fill="#8a5a3c"/><path d="M18 50 Q18 22 50 22 Q82 22 82 50 V74 Q82 92 50 92 Q18 92 18 74 Z" fill="#a8704a"/><ellipse cx="50" cy="72" rx="20" ry="16" fill="#e8c39e"/><path d="M42 68 Q46 72 50 68 Q54 72 58 68 M40 78 Q45 82 50 78 Q55 82 60 78" fill="none" stroke="#a8704a" stroke-width="2"/><circle cx="36" cy="44" r="13" fill="#f5e6d3"/><circle cx="64" cy="44" r="13" fill="#f5e6d3"/>' + eye(36, 44, 8, 1) + eye(64, 44, 8, -1) + '<path d="M46 52 L54 52 L50 60 Z" fill="#f5b84a"/>');
    }
  }];
  function avatarById(id) {
    for (var i = 0; i < AVATARS.length; i++) if (AVATARS[i].id === id) return AVATARS[i];
    return null;
  }
  function avatarHtml(avatarId, letter) {
    var a = avatarById(avatarId);
    return a ? a.svg() : "<span>" + letter + "</span>";
  }

  // src/screens/profiles.js
  function langLabel(code) {
    var l = APP_LANGS.filter(function (x) {
      return x.code === code;
    })[0];
    return l ? l.name : "Polski";
  }
  function renderProfiles(container, onChoose) {
    var managing = false;
    container.innerHTML = "";
    var root2 = el('<div class="profiles"><div class="pf-brand">' + icon("live") + '<span>MojaTV</span></div><h1 class="pf-title"></h1><div class="pf-row"></div><div class="row-btns pf-actions"><div class="btn f pf-manage"></div></div></div>');
    container.appendChild(root2);
    var row = root2.querySelector(".pf-row");
    var manageBtn = root2.querySelector(".pf-manage");
    function render2(focusId) {
      root2.querySelector(".pf-title").textContent = managing ? t("Zarządzaj profilami") : t("Kto ogląda?");
      manageBtn.textContent = managing ? t("Gotowe") : t("Zarządzaj profilami");
      row.innerHTML = "";
      var list = profiles();
      list.forEach(function (p2) {
        var name = profileName(p2);
        var n = el('<div class="pf-tile f" data-group="profiles" data-id="' + esc(p2.id) + '"><div class="pf-avatar"' + (p2.avatar ? "" : ' style="background-color:' + esc(p2.color || "#e5484d") + '"') + ">" + avatarHtml(p2.avatar, esc(name.charAt(0).toUpperCase())) + (managing ? '<div class="pf-edit">✎</div>' : "") + '</div><div class="pf-name">' + esc(name) + '</div><div class="pf-lang">' + esc(langLabel(p2.lang)) + "</div>" + (playlists().length > 1 ? '<div class="pf-lang pf-plist">' + esc(playlistName(activePlaylist(p2.id))) + "</div>" : "") + "</div>");
        n.onEnter = function () {
          if (managing) editProfile(p2, function (savedId) {
            render2(savedId || p2.id);
          });else onChoose(p2);
        };
        row.appendChild(n);
      });
      if (list.length < 6) {
        var add2 = el('<div class="pf-tile pf-add f" data-group="profiles"><div class="pf-avatar"><span>+</span></div><div class="pf-name">' + esc(t("Dodaj profil")) + '</div><div class="pf-lang">&nbsp;</div></div>');
        add2.onEnter = function () {
          editProfile(null, function (savedId) {
            render2(savedId);
          });
        };
        row.appendChild(add2);
      }
      var target = focusId && row.querySelector('.pf-tile[data-id="' + focusId + '"]');
      nav.focus(target || row.querySelector(".pf-tile"));
    }
    manageBtn.onEnter = function () {
      managing = !managing;
      render2(activeProfile() && activeProfile().id);
      nav.focus(manageBtn);
    };
    render2(activeProfile() && activeProfile().id);
  }
  function editProfile(p2, done) {
    var isNew = !p2;
    var prof = p2 ? Object.assign({}, p2) : newProfile("", "pl");
    var d = el('<div class="modal"><div class="modal-box pf-editor"><h2></h2><input class="f pf-input" data-group="pf-name"><div class="pf-label pf-label-av"></div><div class="pf-avatars"></div><div class="pf-label pf-label-lang"></div><div class="row-btns pf-langs"></div>' + (playlists().length > 1 ? '<div class="pf-label">' + esc(t("Playlista")) + '</div><div class="row-btns pf-lists"></div>' : "") + '<div class="row-btns pf-buttons"></div></div></div>');
    d.querySelector("h2").textContent = isNew ? t("Nowy profil") : t("Edytuj profil");
    var input = d.querySelector("input");
    input.placeholder = t("Nazwa profilu");
    input.value = p2 ? p2.name || "" : "";
    input.onSubmit = function () {
      nav.focus(input);
      var l = avBox.querySelector('.pf-av[data-i="0"] span');
      if (l) l.textContent = (input.value.trim().charAt(0) || "?").toUpperCase();
    };
    d.querySelector(".pf-label-lang").textContent = t("Język aplikacji");
    d.querySelector(".pf-label-av").textContent = t("Awatar");
    var avBox = d.querySelector(".pf-avatars");
    var PER_ROW = 9;
    var choices = [{
      id: null,
      name: t("Litera")
    }].concat(AVATARS);
    choices.forEach(function (a, i) {
      var letter = esc(((input.value || "").trim().charAt(0) || (p2 ? profileName(p2).charAt(0) : "") || "?").toUpperCase());
      var n = el('<div class="pf-av f" data-i="' + i + '"' + (a.id ? "" : ' style="background-color:' + esc(prof.color || "#e5484d") + '"') + ">" + avatarHtml(a.id, letter) + "</div>");
      if ((prof.avatar || null) === a.id) n.classList.add("sel");
      n.onEnter = function () {
        prof.avatar = a.id;
        avBox.querySelectorAll(".pf-av").forEach(function (x) {
          x.classList.toggle("sel", x === n);
        });
      };
      n.onKey = function (k) {
        if (k === "up" && i < PER_ROW) {
          nav.focus(input);
          return true;
        }
        if (k === "down" && i >= choices.length - (choices.length % PER_ROW || PER_ROW)) {
          nav.focus(langs.querySelector(".sel") || langs.querySelector(".btn"));
          return true;
        }
        return false;
      };
      avBox.appendChild(n);
    });
    var langs = d.querySelector(".pf-langs");
    APP_LANGS.forEach(function (l) {
      var b = el('<div class="btn f pf-lang-btn" data-code="' + l.code + '">' + esc(l.name) + "</div>");
      b.onEnter = function () {
        prof.lang = l.code;
        langs.querySelectorAll(".pf-lang-btn").forEach(function (x) {
          x.classList.toggle("sel", x.getAttribute("data-code") === l.code);
        });
      };
      if (l.code === (prof.lang || "pl")) b.classList.add("sel");
      langs.appendChild(b);
    });
    var buttons = d.querySelector(".pf-buttons");
    var lists = d.querySelector(".pf-lists");
    var chosenList = isNew ? activePlaylist() : activePlaylist(p2.id);
    if (lists) playlists().forEach(function (pl) {
      var b = el('<div class="btn f pf-list-btn' + (pl.id === chosenList.id ? " sel" : "") + '">' + esc(playlistName(pl)) + "</div>");
      b.onEnter = function () {
        chosenList = pl;
        lists.querySelectorAll(".btn").forEach(function (x) {
          x.classList.toggle("sel", x === b);
        });
      };
      lists.appendChild(b);
    });
    function button(label, cls, fn) {
      var b = el('<div class="btn f ' + cls + '">' + esc(label) + "</div>");
      b.onEnter = fn;
      buttons.appendChild(b);
      return b;
    }
    document.getElementById("app").appendChild(d);
    function close(id) {
      nav.pop();
      if (d.parentNode) d.parentNode.removeChild(d);
      done(id);
    }
    nav.push(d, {
      onBack: function onBack() {
        close(null);
      }
    });
    button(t("Zapisz"), "primary", function () {
      prof.name = input.value.trim();
      saveProfile(prof);
      if (chosenList) setPlaylist(prof.id, chosenList.id);
      close(prof.id);
    });
    if (!isNew && profiles().length > 1) {
      button(t("Usuń profil"), "", function () {
        confirmDialog(t("Usunąć profil {name}?", {
          name: profileName(p2)
        }), t("Ulubione i historia tego profilu zostaną usunięte."), t("Usuń")).then(function (ok) {
          if (ok) {
            deleteProfile(p2.id);
            close(null);
          }
        });
      });
    }
    button(t("Anuluj"), "", function () {
      close(null);
    });
    function selectedAvatar() {
      return avBox.querySelector(".pf-av.sel") || avBox.querySelector(".pf-av");
    }
    input.onKey = function (k) {
      if (k !== "down") return false;
      nav.focus(selectedAvatar());
      return true;
    };
    langs.querySelectorAll(".btn").forEach(function (b) {
      b.onKey = function (k) {
        if (k === "down") {
          nav.focus(lists && lists.querySelector(".sel") || buttons.querySelector(".btn"));
          return true;
        }
        if (k === "up") {
          nav.focus(selectedAvatar());
          return true;
        }
        return false;
      };
    });
    nav.focus(input);
  }

  // src/screens/playlists.js
  function restart() {
    Player.exit();
    Radio.stop();
    location.reload();
  }
  function modal(html) {
    var d = el('<div class="modal"><div class="modal-box pl-box">' + html + "</div></div>");
    document.getElementById("app").appendChild(d);
    return d;
  }
  function openPlaylists(onSwitchProfile, onClose) {
    var me = activeProfile();
    var d = modal('<div class="pl-head"><div class="pl-av"' + (me.avatar ? "" : ' style="background-color:' + esc(me.color || "#e5484d") + '"') + ">" + avatarHtml(me.avatar, esc(profileName(me).charAt(0).toUpperCase())) + "</div><div><h2>" + esc(profileName(me)) + '</h2><div class="muted">' + esc(t("Wybierz playlistę dla tego profilu")) + '</div></div></div><div class="pl-list scroll"></div><div class="row-btns pl-btns"></div>');
    var list = d.querySelector(".pl-list");
    var btns = d.querySelector(".pl-btns");
    function close() {
      nav.pop();
      d.parentNode.removeChild(d);
    }
    function render2(focusId) {
      list.innerHTML = "";
      var target = null;
      playlists().forEach(function (p2) {
        var on = p2.id === repo.playlistId;
        var row = el('<div class="pl-row"><div class="pl-item f' + (on ? " on" : "") + '" data-id="' + esc(p2.id) + '"><span class="dot"></span><div class="pl-txt"><div class="pl-name">' + esc(playlistName(p2)) + '</div><div class="pl-info">' + esc(playlistInfo(p2)) + '</div></div></div><div class="pl-edit f">' + esc(t("Edytuj")) + "</div></div>");
        row.querySelector(".pl-item").onEnter = function () {
          if (on) {
            close();
            if (onClose) onClose();
            return;
          }
          setPlaylist(me.id, p2.id);
          restart();
        };
        row.querySelector(".pl-edit").onEnter = function () {
          editPlaylist(p2, function () {
            render2(p2.id);
          });
        };
        list.appendChild(row);
        if (p2.id === (focusId || repo.playlistId)) target = row.querySelector(".pl-item");
      });
      nav.focus(target || list.querySelector(".f") || btns.querySelector(".f"));
    }
    function button(label, cls, fn) {
      var b = el('<div class="btn f ' + cls + '">' + esc(label) + "</div>");
      b.onEnter = fn;
      btns.appendChild(b);
    }
    button("+ " + t("Dodaj playlistę"), "pl-add", function () {
      openLogin({
        add: true
      });
    });
    if (onSwitchProfile) button(t("Zmień profil"), "", function () {
      close();
      onSwitchProfile();
    });
    button(t("Zamknij"), "", function () {
      close();
      if (onClose) onClose();
    });
    nav.push(d, {
      onBack: function onBack() {
        close();
        if (onClose) onClose();
      }
    });
    render2();
  }
  function openLogin(opts) {
    var o = el('<div class="detail plain login-over"></div>');
    document.getElementById("app").appendChild(o);
    nav.push(o, {
      onBack: function onBack() {
        nav.pop();
        o.parentNode.removeChild(o);
      }
    });
    renderLogin(o, restart, opts);
  }
  function editPlaylist(p2, done) {
    var d = modal("<h2>" + esc(t("Edytuj playlistę")) + '</h2><div class="muted">' + esc(playlistInfo(p2)) + '</div><input class="f" placeholder="' + esc(t("Nazwa playlisty, np. Dom albo Sport (opcjonalnie)")) + '"><div class="row-btns"></div>');
    var input = d.querySelector("input");
    var btns = d.querySelector(".row-btns");
    input.value = p2.name || "";
    input.onSubmit = function () {
      nav.focus(input);
    };
    function close() {
      nav.pop();
      d.parentNode.removeChild(d);
      done();
    }
    function button(label, cls, fn) {
      var b = el('<div class="btn f ' + cls + '">' + esc(label) + "</div>");
      b.onEnter = fn;
      btns.appendChild(b);
    }
    button(t("Zapisz"), "primary", function () {
      p2.name = input.value.trim();
      savePlaylist(p2);
      close();
    });
    button(t("Zmień dane logowania"), "", function () {
      openLogin({
        edit: p2
      });
    });
    button(t("Usuń"), "pl-del", function () {
      confirmDialog(t("Usunąć playlistę {name}?", {
        name: playlistName(p2)
      }), t("Znikną też ulubione i historia zapisane dla tej playlisty we wszystkich profilach."), t("Usuń")).then(function (ok) {
        if (!ok) return;
        var current2 = p2.id === repo.playlistId;
        deletePlaylist(p2.id);
        if (current2) restart();else close();
      });
    });
    button(t("Anuluj"), "", close);
    nav.push(d, {
      onBack: close
    });
    nav.focus(input);
  }

  // src/main.js
  var MENU = [["home", "Start", "home"], ["live", "Telewizja", "live"], ["movies", "Filmy", "movie"], ["series", "Seriale", "series"], ["show", "Show", "show"], ["radio", "Radio", "radio"], ["search", "Szukaj", "search"], ["settings", "Ustawienia", "settings"]];
  var app = document.getElementById("app");
  var shell = null;
  var main = null;
  var currentScreen = "home";
  function registerKeys() {
    try {
      var names = ["MediaPlayPause", "MediaPlay", "MediaPause", "MediaStop", "MediaFastForward", "MediaRewind", "ChannelUp", "ChannelDown", "ColorF0Red", "ColorF1Green", "ColorF2Yellow", "ColorF3Blue", "Info", "ChannelList", "0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
      var dev = window.tizen && window.tizen.tvinputdevice;
      if (!dev) return;
      if (dev.registerKeyBatch) {
        dev.registerKeyBatch(names, function () {}, function () {
          names.forEach(function (n) {
            try {
              dev.registerKey(n);
            } catch (e) {}
          });
        });
      } else {
        names.forEach(function (n) {
          try {
            dev.registerKey(n);
          } catch (e) {}
        });
      }
    } catch (e) {}
  }
  function exitApp() {
    try {
      window.tizen.application.getCurrentApplication().exit();
    } catch (e) {}
  }
  function profileCard() {
    var me = activeProfile(),
      name = profileName(me);
    return '<div class="pcard f" data-group="menu"><div class="pl-av"' + (me.avatar ? "" : ' style="background-color:' + esc(me.color || "#e5484d") + '"') + ">" + avatarHtml(me.avatar, esc(name.charAt(0).toUpperCase())) + '</div><div class="pc-txt"><div class="pc-name">' + esc(name) + '</div><div class="pc-list">' + esc(playlistName(activePlaylist())) + "</div></div></div>";
  }
  function buildShell() {
    app.innerHTML = "";
    shell = el('<div class="shell"><div class="side"><div class="brand">' + icon("live") + "<span>MojaTV</span></div>" + profileCard() + '<div class="menu"></div><div class="radio-bar"></div><div class="clock"></div></div><div class="main"></div></div>');
    app.appendChild(shell);
    main = shell.querySelector(".main");
    var menu = shell.querySelector(".menu");
    shell.querySelector(".pcard").onEnter = function () {
      openPlaylists(switchProfile);
    };
    MENU.forEach(function (m) {
      var n = el('<div class="mi f" data-group="menu" data-id="' + m[0] + '">' + icon(m[2]) + "<span>" + esc(t(m[1])) + "</span></div>");
      n.onEnter = function () {
        goTo(m[0], true);
      };
      menu.appendChild(n);
    });
    nav.reset(shell, {
      onBack: onRootBack
    });
    updateClock();
    renderRadioBar(Radio.current());
  }
  function updateClock() {
    var c = shell && shell.querySelector(".clock");
    if (!c) return;
    var d = /* @__PURE__ */new Date();
    c.textContent = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
  }
  setInterval(updateClock, 15e3);
  function markMenu() {
    shell.querySelectorAll(".mi").forEach(function (m) {
      m.classList.toggle("active", m.getAttribute("data-id") === currentScreen);
    });
  }
  function render(id) {
    switch (id) {
      case "home":
        renderHome(main, goTo);
        break;
      case "live":
        renderLive(main);
        break;
      case "movies":
        renderMovies(main);
        break;
      case "series":
        renderSeries(main);
        break;
      case "show":
        renderShow(main, function () {
          openShowSettings(function () {
            goTo("show", true);
          });
        });
        break;
      case "radio":
        renderRadio(main);
        break;
      case "search":
        renderSearch(main);
        break;
      case "settings":
        renderSettings(main, {
          switchProfile,
          playlists: function playlists() {
            openPlaylists(switchProfile, function () {
              goTo("settings", true);
            });
          }
        });
        break;
    }
  }
  function goTo(id, focusContent) {
    currentScreen = id;
    markMenu();
    render(id);
    if (focusContent) focusMain();
  }
  function focusMain() {
    var target = main.querySelector(".cat.sel.f") || main.querySelector(".f");
    if (target) nav.focus(target);
  }
  function onRootBack() {
    var cur = nav.current();
    if (cur && !cur.classList.contains("mi")) {
      nav.focus(shell.querySelector('.mi[data-id="' + currentScreen + '"]'));
      return;
    }
    confirmDialog(t("Zamknąć MojaTV?"), "", t("Zamknij")).then(function (ok) {
      if (ok) exitApp();
    });
  }
  function showProfiles() {
    app.innerHTML = "";
    shell = null;
    main = null;
    var box2 = el('<div class="profiles-wrap"></div>');
    app.appendChild(box2);
    nav.reset(box2, {
      onBack: function onBack() {
        confirmDialog(t("Zamknąć MojaTV?"), "", t("Zamknij")).then(function (ok) {
          if (ok) exitApp();
        });
      }
    });
    renderProfiles(box2, function (p2) {
      markChosen(true);
      var cur = activeProfile();
      if (!cur || p2.id !== cur.id || (p2.lang || "pl") !== LANG || activePlaylistId(p2.id) !== repo.playlistId) {
        setActive(p2.id);
        location.reload();
        return;
      }
      boot();
    });
    if (repo.source && !repo.catalog && !repo.loading) repo.load();
  }
  function switchProfile() {
    Radio.stop();
    markChosen(false);
    showProfiles();
  }
  function boot() {
    if (repo.source) {
      startApp();
      if (!repo.catalog && !repo.loading) repo.load();
    } else {
      showLogin();
    }
  }
  function showLogin() {
    app.innerHTML = "";
    var box2 = el('<div class="login-wrap"></div>');
    app.appendChild(box2);
    nav.reset(box2, {
      onBack: function onBack() {
        confirmDialog(t("Zamknąć MojaTV?"), "", t("Zamknij")).then(function (ok) {
          if (ok) exitApp();
        });
      }
    });
    renderLogin(box2, startApp);
  }
  function startApp() {
    buildShell();
    currentScreen = "home";
    goTo("home", false);
    var first = main.querySelector(".f");
    nav.focus(first || shell.querySelector('.mi[data-id="home"]'));
  }
  repo.onChange(function (what) {
    if (!shell || !main || !main.isConnected && !document.body.contains(main)) return;
    if (what === "catalog") {
      if (nav.layerCount() > 1 || Player.isActive()) return;
      var cur = nav.current();
      var inMain = cur && main.contains(cur);
      render(currentScreen);
      if (inMain || !cur || !document.body.contains(cur)) focusMain();
    }
    if (what === "progress" && currentScreen === "home" && nav.layerCount() === 1) {
      var c = nav.current();
      var wasMain = c && main.contains(c);
      render("home");
      if (wasMain) focusMain();
    }
  });
  function renderRadioBar(state) {
    var bar = shell && shell.querySelector(".radio-bar");
    if (!bar) return;
    if (!state) {
      bar.innerHTML = "";
      bar.className = "radio-bar";
      return;
    }
    var label = {
      buffering: t("Łączenie…"),
      playing: t("Teraz gra"),
      paused: t("Pauza"),
      error: t("Błąd odtwarzania")
    }[state.state] || "";
    bar.className = "radio-bar on";
    bar.innerHTML = img(state.item.image, state.item.title, "logo-s") + '<div><div class="rb-label">' + esc(label) + '</div><div class="rb-name">' + esc(state.item.title) + "</div>" + (state.text ? '<div class="rb-rds">' + esc(state.text) + "</div>" : "") + "</div>";
  }
  Radio.onChange(renderRadioBar);
  document.addEventListener("keydown", function (e) {
    var name = KEYS[e.keyCode];
    var ae = document.activeElement;
    if (ae && ae.tagName === "INPUT") {
      if (name === "imedone" || name === "imecancel" || e.keyCode === 13) {
        e.preventDefault();
        ae.blur();
        if (ae.onSubmit) ae.onSubmit();
        return;
      }
      if (name === "back") {
        e.preventDefault();
        ae.blur();
        return;
      }
      if (name === "up" || name === "down") ae.blur();else return;
    }
    if (!name) return;
    e.preventDefault();
    if (name === "backspace") name = "back";
    if (Player.handleKey(name)) return;
    if (Radio.current() && (name === "playpause" || name === "play" || name === "pause")) {
      Radio.toggle();
      return;
    }
    if (Radio.current() && name === "stop") {
      Radio.stop();
      return;
    }
    nav.handleKey(name);
  });
  document.addEventListener("visibilitychange", function () {
    Player.onVisibility(document.hidden);
  });
  registerKeys();
  if (!(window.webapis && window.webapis.avplay)) {
    avObj = document.getElementById("av-player");
    if (avObj) avObj.parentNode.removeChild(avObj);
  }
  var avObj;
  applyDocumentLang();
  if (chosenThisSession()) boot();else showProfiles();
})();