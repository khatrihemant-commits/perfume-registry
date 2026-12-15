'use strict';
function extract(source){const opens=[...source.matchAll(/<article\b[^>]*>/g)],closes=[...source.matchAll(/<\/article\s*>/g)];if(opens.length===1&&closes.length===1&&opens[0].index<closes[0].index&&!/<(?:template|script)\b[^>]*>[\s\S]*<article\b/i.test(source)){const value=source.slice(opens[0].index+opens[0][0].length,closes[0].index);if(!/&(?:amp|quot|apos|lt|gt|#\d+|#x[a-f\d]+);/i.test(value))return value;}
 const dom=new(require('jsdom').JSDOM)(source);try{return (dom.window.document.querySelector('article')||dom.window.document.querySelector('main'))?.innerHTML||'';}finally{dom.window.close();}}
module.exports={extract};
