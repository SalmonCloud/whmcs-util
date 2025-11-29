import checkRangeSyntax from "../whmcs-util.js";

console.assert(checkRangeSyntax(["1001"]) === true);
console.assert(checkRangeSyntax(["1003-1100"]) === true);
console.assert(checkRangeSyntax(["1001", "1003-1100"]) === true);
console.assert(checkRangeSyntax(["1001", "1003-1100", "1199-1200", "1300"]) === true);

console.assert(checkRangeSyntax(["1ab1"]) === false);
console.assert(checkRangeSyntax(["1003_1100"]) === false);
console.assert(checkRangeSyntax(["1003-1z00"]) === false);
console.assert(checkRangeSyntax([""]) === false);
console.assert(checkRangeSyntax([" 1005"]) === false);
console.assert(checkRangeSyntax([" 1005-2020"]) === false);
