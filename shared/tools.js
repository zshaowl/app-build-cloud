var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,(function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1}))},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}((function(){return qrcode}));
/* FZ 工具箱（App 壳注入）：顶部标题栏右侧 ⋮ 打开工具面板（底部九宫格）→ 各工具共用同一套弹窗样式
   只启用管控台功能开关里打开的那几项（读 window.__FZ_CFG__.feat）；返回顶部是滚动后才出现的悬浮按钮，不走这里 */
(function () {
  if (window.__FZ_TOOLS_READY) return;
  window.__FZ_TOOLS_READY = 1;
  var CFG = window.__FZ_CFG__ || {};
  var FEAT = CFG.feat || window.__FZ_FEAT__ || {};
  function on(k) {
    var v = FEAT[k];
    if (v === undefined || v === null) return false;
    return v === true || v === 1 || v === '1' || v === 'true';
  }
  var ALL = ['bookmark', 'memo', 'dark', 'fontsize', 'find', 'autorefresh', 'gotop', 'history', 'qr', 'alwaystop', 'copyall', 'cleardata'];
  var HAS = ALL.filter(on);
  if (!HAS.length) { window.__fzToolsOpen = function () {}; return; }
  var HAS_MAP = {};
  HAS.forEach(function (k) { HAS_MAP[k] = 1; });

  // 面板里的工具格子（返回顶部是自动出现的悬浮↑，不放进来）
  var ITEMS = [
    ['memo', '备忘录', '\u270E', '#EAF7F1', '#129A68'],
    ['bookmark', '书签', '\u2605', '#FFF3E0', '#B45309'],
    ['dark', '夜间模式', '\u263D', '#EEF2F7', '#334155'],
    ['fontsize', '字体缩放', 'A', '#EAF3FF', '#1677FF'],
    ['find', '页内查找', '\u2315', '#EAF7F1', '#129A68'],
    ['autorefresh', '定时刷新', '\u21BB', '#EAF7F1', '#129A68'],
    ['history', '浏览记录', '\u23F2', '#F3F4F6', '#4B5563'],
    ['qr', '网页二维码', '\u25A6', '#111827', '#FFFFFF'],
    ['alwaystop', '窗口置顶', '\u25A3', '#EAF7F1', '#129A68'],
    ['copyall', '复制全文', '\u29C9', '#EAF3FF', '#1677FF'],
    ['cleardata', '清除本站数据', '\u232B', '#FDECEC', '#B42318']
  ];
  var TOOL_META = {};
  ITEMS.forEach(function (it) { TOOL_META[it[0]] = it; });

  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function root() { return document.documentElement; }

  function toast(t) {
    var d = document.createElement('div');
    d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);background:rgba(17,24,39,.9);color:#fff;padding:9px 18px;border-radius:999px;font-size:13px;font-weight:600;z-index:2147483070;font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;pointer-events:none;box-shadow:0 10px 26px rgba(15,23,42,.25);max-width:calc(100vw - 40px);text-align:center';
    root().appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1700);
  }

  function injectCss() {
    if (document.getElementById('fz-tools-css')) return;
    var st = document.createElement('style');
    st.id = 'fz-tools-css';
    st.textContent = [
      'html.fz-tools-lock,html.fz-tools-lock body{overflow:hidden!important;overscroll-behavior:none}',
      '#fz-tools-mask{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483030;background:rgba(15,23,42,.45);display:none;font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}',
      '#fz-tools-mask.on{display:flex;align-items:flex-end}',
      '#fz-tools-sheet{width:100%;background:#fff;border-radius:22px 22px 0 0;box-shadow:0 -14px 44px rgba(15,23,42,.26);max-height:72vh;display:flex;flex-direction:column;overflow:hidden;animation:fzSheetUp .22s ease}',
      '@keyframes fzSheetUp{from{transform:translateY(36px);opacity:.4}to{transform:none;opacity:1}}',
      '.fzt-hd{flex:none;display:flex;align-items:center;gap:8px;padding:16px 18px 8px}',
      '.fzt-hd .t{font-size:16.5px;font-weight:800;color:#111827;letter-spacing:.2px}',
      '.fzt-x{margin-left:auto;width:30px;height:30px;border-radius:50%;border:0;background:#F1F5F9;color:#64748B;font-size:15px;cursor:pointer;line-height:1;display:flex;align-items:center;justify-content:center;padding:0;flex:none}',
      '.fzt-x:active{background:#E2E8F0}',
      '.fzt-grid{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:8px 12px 22px}',
      '.fzt-cell{position:relative;display:flex;flex-direction:row;align-items:center;justify-content:center;gap:8px;padding:12px 6px;border:1px solid #E8EDF4;background:#fff;border-radius:16px;font-family:inherit;cursor:pointer;color:#1f2937;box-shadow:0 1px 2px rgba(15,23,42,.04);box-sizing:border-box}',
      '.fzt-cell:active{background:#F6F9FC}',
      '.fzt-cell .ic{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:18px;line-height:1;box-sizing:border-box;position:relative;flex:none}',
      '.fzt-cell>span:not(.ic){display:inline-flex;align-items:center;min-height:38px;font-size:14px;font-weight:600;line-height:1.1;color:#1f2937;text-align:left;white-space:nowrap}',
      '.fzt-cell.on{border-color:#18B67A;background:#F2FBF6;box-shadow:0 0 0 2px rgba(24,182,122,.16)}',
      '.fzt-cell.on .ic:after{content:"\\2713";position:absolute;right:-5px;top:-5px;width:17px;height:17px;border-radius:50%;background:#18B67A;color:#fff;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-sizing:border-box}',
      '.fzt-cell.on span{color:#0F7A54;font-weight:700}',
      '.fzt-cell:last-child:nth-child(odd){grid-column:1 / -1}',
      '#fz-tools-dlg{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483031;background:rgba(15,23,42,.5);display:none;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}',
      '#fz-tools-dlg.on{display:flex}',
      '.fzt-dbox{width:100%;max-width:360px;background:#fff;border-radius:20px;box-shadow:0 24px 70px rgba(15,23,42,.35);display:flex;flex-direction:column;max-height:84vh;overflow:hidden;animation:fzDlgIn .18s ease}',
      '@keyframes fzDlgIn{from{transform:scale(.96);opacity:.4}to{transform:none;opacity:1}}',
      '.fzt-dh{flex:none;display:flex;align-items:center;gap:10px;padding:13px 14px 13px 16px;border-bottom:1px solid #F1F4F8;background:#fff}',
      '.fzt-dh .di{width:32px;height:32px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:17px;line-height:1;flex:none}',
      '.fzt-dh .dt{flex:1;min-width:0;font-size:16px;font-weight:800;color:#111827;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.fzt-dbody{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;padding:14px 16px 18px;box-sizing:border-box;color:#1f2937}',
      '.fzt-b{height:40px;padding:0 16px;border-radius:12px;border:1px solid #DCE4EE;background:#fff;color:#1F2937;font:700 13px -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box}',
      '.fzt-b:active{opacity:.85}',
      '.fzt-b.pri{background:linear-gradient(180deg,#20BE80,#13A96B);border-color:transparent;color:#fff;box-shadow:0 6px 14px rgba(19,169,107,.24)}',
      '.fzt-b.blk{width:100%}',
      '.fzt-b.sm{height:34px;padding:0 12px;font-size:12.5px;border-radius:10px}',
      '.fzt-b.dgr{color:#B42318;border-color:#F5C2C2;background:#fff}',
      '.fzt-list{display:flex;flex-direction:column;gap:8px;margin-top:10px;max-height:min(44vh,320px);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y}',
      '.fzt-item{display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid #EEF2F7;border-radius:12px;background:#FAFCFE}',
      '.fzt-item a{flex:1;min-width:0;color:#1F2937;text-decoration:none;font-size:13px;line-height:1.45;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}',
      '.fzt-item small{flex:none;color:#94A3B8;font-size:11px}',
      '.fzt-del{flex:none;border:0;background:#FDECEC;color:#B42318;font-size:11.5px;font-weight:700;border-radius:8px;padding:4px 9px;cursor:pointer}',
      '.fzt-empty{color:#94A3B8;font-size:12.5px;margin:8px 0 0;text-align:center;padding:12px 0}',
      '.fzt-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
      '.fzt-inp{flex:1;min-width:0;height:40px;border:1px solid #DCE4EE;border-radius:12px;padding:0 12px;font-size:13.5px;color:#1F2937;background:#F8FAFC;outline:none;box-sizing:border-box;font-family:inherit}',
      '.fzt-inp:focus{border-color:#18B67A;background:#fff;box-shadow:0 0 0 3px rgba(24,182,122,.15)}',
      'textarea.fzt-inp{height:96px;padding:10px 12px;resize:none;width:100%;line-height:1.6;display:block}',
      '.fzt-sel{flex:1;min-width:0;height:40px;border:1px solid #DCE4EE;border-radius:12px;padding:0 10px;font-size:13.5px;color:#1F2937;background:#F8FAFC}',
      '.fzt-val{font-size:15px;font-weight:800;color:#129A68;min-width:56px;text-align:center;font-variant-numeric:tabular-nums}',
      '.fzt-qr{display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px;background:#FBFCFE;border:1px solid #EEF2F7;border-radius:14px;margin-top:4px}',
      '.fzt-qr svg{width:200px;height:200px;display:block;background:#fff;border-radius:8px}',
      '.fzt-qr p{margin:0;font-size:11.5px;color:#94A3B8;word-break:break-all;text-align:center}',
      '.fz-find-hl{background:#ffe066!important;color:#111!important;border-radius:2px}',
      '.fz-find-hl.cur{background:#ff922b!important;color:#fff!important}',
      '#fz-find-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483020;display:none;align-items:center;gap:6px;padding:8px 10px;background:#fff;border-top:1px solid #E6EAF0;box-shadow:0 -8px 24px rgba(15,23,42,.14);font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;box-sizing:border-box;transition:bottom .15s ease}',
      '#fz-find-bar.on{display:flex}',
      '#fz-find-bar .fzt-inp{height:38px;border-radius:999px;padding:0 14px;background:#F4F6F9;border-color:transparent}',
      '#fz-find-bar .fzt-inp:focus{background:#fff;border-color:#18B67A}',
      '#fz-find-bar .fzt-b{height:38px;min-width:38px;padding:0 10px;border-radius:12px;font-size:14px;flex:none}',
      '#fz-find-cnt{flex:none;font-size:12px;color:#64748B;min-width:40px;text-align:center;font-variant-numeric:tabular-nums}',
      '#fz-gotop-btn{position:fixed;right:14px;z-index:2147483002;width:38px;height:38px;border-radius:50%;border:0;background:rgba(17,24,39,.78);color:#fff;font-size:18px;line-height:1;display:none;box-shadow:0 6px 16px rgba(0,0,0,.25);cursor:pointer;padding:0}'
    ].join('');
    root().appendChild(st);
  }

  /* ---------- 滚动锁：弹层打开时后面不许滚，只能在弹层里滚 ---------- */
  var lockY = 0;
  var sheetEl = null, dlgEl = null, dlgIcon = null, dlgTitle = null, dlgBody = null;
  function sheetOpen() { return !!(sheetEl && sheetEl.classList.contains('on')); }
  function dlgOpen() { return !!(dlgEl && dlgEl.classList.contains('on')); }
  function findOpenNow() { return !!(findBar && findBar.classList.contains('on')); }
  // 通知原生壳/页面：弹层打开时禁掉下拉刷新 + 藏起原生悬浮按钮；iOS 用 fzSwipe 消息关掉下拉刷新
  function syncNative() {
    var ov = sheetOpen() || dlgOpen();
    var any = ov || findOpenNow();
    try { if (window.JsBridge && window.JsBridge.setSwipeEnabled) window.JsBridge.setSwipeEnabled(!any); } catch (e) {}
    try { if (window.JsBridge && window.JsBridge.setFabHidden) window.JsBridge.setFabHidden(ov); } catch (e) {}
    try { if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.fzSwipe) window.webkit.messageHandlers.fzSwipe.postMessage(any ? 0 : 1); } catch (e) {}
    var fd = document.querySelector('.fz-fab');
    if (fd) fd.style.display = ov ? 'none' : '';
  }
  function updateLock() {
    var need = sheetOpen() || dlgOpen();
    var has = root().classList.contains('fz-tools-lock');
    if (need && !has) {
      lockY = window.scrollY || root().scrollTop || 0;
      root().classList.add('fz-tools-lock');
    } else if (!need && has) {
      root().classList.remove('fz-tools-lock');
      try { window.scrollTo(0, lockY); } catch (e) {}
    }
    syncNative();
  }
  function guardTouch(el, scrollSel) {
    el.addEventListener('touchmove', function (e) {
      var t = e.target;
      if (t && t.closest && t.closest(scrollSel)) return;
      try { e.preventDefault(); } catch (err) {}
    }, { passive: false });
  }

  /* ---------- 夜间模式 ---------- */
  function applyDark() {
    var on0 = lsGet('fz_dark', false);
    var st = document.getElementById('fz-dark-st');
    if (on0) {
      if (!st) {
        st = document.createElement('style');
        st.id = 'fz-dark-st';
        st.textContent = 'html{background:#0f1115!important}body{filter:invert(1) hue-rotate(180deg);background:#fff!important}body img,body video,body picture,body canvas,body iframe,body svg{filter:invert(1) hue-rotate(180deg)}'
          + 'html.fz-app-dark #fz-tools-mask,html.fz-app-dark #fz-tools-dlg{background:rgba(0,0,0,.62)}'
          + 'html.fz-app-dark #fz-tools-sheet{background:#15191f}'
          + 'html.fz-app-dark .fzt-hd .t{color:#E5E7EB}'
          + 'html.fz-app-dark .fzt-x{background:#272d37;color:#B8C0CC}'
          + 'html.fz-app-dark .fzt-cell{background:#1d222b;border-color:#2c3440}'
          + 'html.fz-app-dark .fzt-cell>span:not(.ic){color:#E5E7EB}'
          + 'html.fz-app-dark .fzt-cell.on{background:#143226;border-color:#18B67A}'
          + 'html.fz-app-dark .fzt-cell.on span{color:#9BE7C4}'
          + 'html.fz-app-dark .fzt-dbox{background:#15191f}'
          + 'html.fz-app-dark .fzt-dh{background:#15191f;border-bottom-color:#262c35}'
          + 'html.fz-app-dark .fzt-dh .dt{color:#E5E7EB}'
          + 'html.fz-app-dark .fzt-dbody{color:#E5E7EB}'
          + 'html.fz-app-dark .fzt-inp,html.fz-app-dark .fzt-sel{background:#20252e;border-color:#333b47;color:#E5E7EB}'
          + 'html.fz-app-dark .fzt-b{background:#20252e;border-color:#333b47;color:#E5E7EB}'
          + 'html.fz-app-dark .fzt-b.pri{background:linear-gradient(180deg,#20BE80,#13A96B);color:#fff}'
          + 'html.fz-app-dark .fzt-b.dgr{background:#2a1f1f;border-color:#5b2b2b;color:#FF8A80}'
          + 'html.fz-app-dark .fzt-item{background:#1d222b;border-color:#2c3440}'
          + 'html.fz-app-dark .fzt-item a{color:#E5E7EB}'
          + 'html.fz-app-dark .fzt-qr{background:#1d222b;border-color:#2c3440}'
          + 'html.fz-app-dark #fz-find-bar{background:#15191f;border-top-color:#262c35}'
          + 'html.fz-app-dark #fz-find-bar .fzt-inp{background:#20252e;color:#E5E7EB}'
          + 'html.fz-app-dark #fz-find-cnt{color:#9AA4B2}';
        root().appendChild(st);
      }
      root().classList.add('fz-app-dark');
    } else { if (st) st.remove(); try { root().classList.remove('fz-app-dark'); } catch (e) {} }
    try { if (window.JsBridge && window.JsBridge.setDark) window.JsBridge.setDark(!!on0); } catch (e) {}
  }

  /* ---------- 字体缩放 ---------- */
  function applyFs() {
    var v = parseInt(lsGet('fz_fontsize', 100), 10) || 100;
    if (v < 70) v = 70; if (v > 160) v = 160;
    if (document.body) document.body.style.zoom = v === 100 ? '' : (v + '%');
    var el = document.getElementById('fz-fs-val');
    if (el) el.textContent = v + '%';
  }

  /* ---------- 返回顶部（悬浮↑按钮：只受功能开关控制，不在工具面板里） ---------- */
  function syncGoTop() {
    var b = document.getElementById('fz-gotop-btn');
    if (!b) return;
    b.style.display = (window.scrollY > 240) ? 'block' : 'none';
  }
  function ensureGoTop() {
    var b = document.getElementById('fz-gotop-btn');
    if (!HAS_MAP.gotop) { if (b) b.remove(); return; }
    if (!b) {
      b = document.createElement('button');
      b.id = 'fz-gotop-btn';
      b.type = 'button';
      b.setAttribute('aria-label', '返回顶部');
      b.textContent = '\u2191';
      var extra = (FEAT.bottombar ? 58 : 0) + (FEAT.menu ? 54 : 0);
      b.style.bottom = (18 + extra) + 'px';
      b.addEventListener('click', function () {
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
      });
      root().appendChild(b);
    }
    syncGoTop();
  }

  /* ---------- 定时刷新 ---------- */
  function armAuto() {
    if (window.__fzArTimer) { clearInterval(window.__fzArTimer); window.__fzArTimer = null; }
    var v = parseInt(lsGet('fz_autorefresh', 0), 10) || 0;
    if (v > 0 && /^https?:/.test(location.protocol)) {
      window.__fzArTimer = setInterval(function () { location.reload(); }, v * 1000);
    }
  }

  /* ---------- 浏览记录 ---------- */
  function pushHistory() {
    if (!/^https?:/.test(location.protocol)) return;
    try {
      var arr = lsGet('fz_history', []);
      if (!Array.isArray(arr)) arr = [];
      var u = location.href;
      arr = arr.filter(function (x) { return x && x.u && x.u !== u; });
      arr.unshift({ u: u, t: (document.title || u).slice(0, 80), tm: Date.now() });
      if (arr.length > 50) arr.length = 50;
      lsSet('fz_history', arr);
    } catch (e) {}
  }
  function renderHistory() {
    var box = document.getElementById('fz-hist-list');
    if (!box) return;
    var arr = lsGet('fz_history', []);
    if (!Array.isArray(arr) || !arr.length) { box.innerHTML = '<p class="fzt-empty">还没有浏览记录</p>'; return; }
    box.innerHTML = arr.slice(0, 30).map(function (x, i) {
      var host = '';
      try { host = new URL(x.u).hostname; } catch (e) {}
      return '<div class="fzt-item"><a data-hist="' + i + '">' + esc(x.t || x.u) + '</a><small>' + esc(host) + '</small></div>';
    }).join('');
  }

  /* ---------- 书签 ---------- */
  function renderBookmarks() {
    var box = document.getElementById('fz-bm-list');
    if (!box) return;
    var arr = lsGet('fz_bookmarks', []);
    if (!Array.isArray(arr) || !arr.length) { box.innerHTML = '<p class="fzt-empty">还没有书签，点上面「收藏当前页」</p>'; return; }
    box.innerHTML = arr.map(function (x, i) {
      var host = '';
      try { host = new URL(x.u).hostname; } catch (e) {}
      return '<div class="fzt-item" data-i="' + i + '"><a data-open="' + i + '">' + esc(x.t || x.u) + '</a><small>' + esc(host) + '</small><button type="button" class="fzt-del" data-delbm="' + i + '">删</button></div>';
    }).join('');
  }
  function addBookmark() {
    var arr = lsGet('fz_bookmarks', []);
    if (!Array.isArray(arr)) arr = [];
    var u = location.href;
    if (arr.some(function (x) { return x && x.u === u; })) { toast('已经收藏过了'); return; }
    arr.unshift({ u: u, t: (document.title || u).slice(0, 80), tm: Date.now() });
    if (arr.length > 60) arr.length = 60;
    lsSet('fz_bookmarks', arr);
    renderBookmarks();
    toast('已收藏当前页');
  }

  /* ---------- 备忘录 ---------- */
  function renderMemo() {
    var box = document.getElementById('fz-memo-list');
    if (!box) return;
    var arr = lsGet('fz_memo', []);
    if (!Array.isArray(arr) || !arr.length) { box.innerHTML = '<p class="fzt-empty">还没有备忘，写一条点「保存」</p>'; return; }
    box.innerHTML = arr.map(function (x, i) {
      var d = new Date(x.tm || Date.now());
      var ds = (d.getMonth() + 1) + '-' + d.getDate() + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
      return '<div class="fzt-item"><a data-memo="' + i + '" style="white-space:normal;word-break:break-word">' + esc(x.t) + '</a><small>' + ds + '</small><button type="button" class="fzt-del" data-delmemo="' + i + '">删</button></div>';
    }).join('');
  }
  function addMemo() {
    var ta = document.getElementById('fz-memo-in');
    if (!ta) return;
    var t = ta.value.trim();
    if (!t) return;
    var arr = lsGet('fz_memo', []);
    if (!Array.isArray(arr)) arr = [];
    arr.unshift({ t: t.slice(0, 500), tm: Date.now() });
    if (arr.length > 60) arr.length = 60;
    lsSet('fz_memo', arr);
    ta.value = '';
    renderMemo();
    toast('已保存备忘');
  }

  /* ---------- 页内查找（底部查找条，跟随输入法上移） ---------- */
  var findState = { marks: [], cur: -1 };
  var findBar = null;
  function clearFind() {
    findState.marks.forEach(function (m) {
      if (m.parentNode) {
        var p = m.parentNode;
        p.replaceChild(document.createTextNode(m.textContent), m);
        p.normalize();
      }
    });
    findState.marks = [];
    findState.cur = -1;
    var cnt = document.getElementById('fz-find-cnt');
    if (cnt) cnt.textContent = '';
  }
  function findRun(q, jump) {
    clearFind();
    q = String(q || '').trim();
    if (!q) return;
    if (!document.body) return;
    var lq = q.toLowerCase();
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || !n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var p = n.parentNode;
        if (!p || !p.nodeName) return NodeFilter.FILTER_REJECT;
        var tag = p.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'OPTION') return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest('#fz-tools-mask,#fz-tools-dlg,#fz-find-bar,#fz-gotop-btn,#fz-dark-st')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    for (var i = 0; i < nodes.length && findState.marks.length < 400; i++) {
      var node = nodes[i];
      var s = node.nodeValue, low = s.toLowerCase(), idx = low.indexOf(lq);
      if (idx < 0) continue;
      var frag = document.createDocumentFragment(), pos = 0;
      while (idx >= 0) {
        if (idx > pos) frag.appendChild(document.createTextNode(s.slice(pos, idx)));
        var mk = document.createElement('mark');
        mk.className = 'fz-find-hl';
        mk.textContent = s.slice(idx, idx + q.length);
        frag.appendChild(mk);
        findState.marks.push(mk);
        pos = idx + q.length;
        idx = low.indexOf(lq, pos);
      }
      if (pos < s.length) frag.appendChild(document.createTextNode(s.slice(pos)));
      node.parentNode.replaceChild(frag, node);
    }
    var cnt = document.getElementById('fz-find-cnt');
    if (cnt) cnt.textContent = findState.marks.length ? ('1/' + findState.marks.length) : '没找到';
    if (findState.marks.length && jump !== false) findJump(0);
  }
  function findJump(i) {
    var ms = findState.marks;
    if (!ms.length) return;
    findState.cur = (i + ms.length) % ms.length;
    ms.forEach(function (m, k) { m.classList.toggle('cur', k === findState.cur); });
    try { ms[findState.cur].scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { ms[findState.cur].scrollIntoView(); }
    var cnt = document.getElementById('fz-find-cnt');
    if (cnt) cnt.textContent = (findState.cur + 1) + '/' + ms.length;
  }
  var kbNativePx = 0;
  window.__fzKb = function (px) {
    try { kbNativePx = Math.max(0, Math.round((parseInt(px, 10) || 0) / (window.devicePixelRatio || 1))); } catch (e) { kbNativePx = 0; }
    placeFindBar();
  };
  var fabLiftNow = 0;
  function fabLift(px) {
    px = Math.max(0, Math.round(px || 0));
    if (px === fabLiftNow) { /* still sync native side below when needed */ }
    fabLiftNow = px;
    var fabDom = document.querySelector('.fz-fab');
    if (fabDom) {
      if (px > 0) fabDom.style.bottom = ((fabDom.classList.contains('fz-has-bot') ? 70 : 18) + px) + 'px';
      else fabDom.style.bottom = '';
    }
    try {
      if (window.JsBridge && window.JsBridge.setFabLift) {
        window.JsBridge.setFabLift(Math.round(px * (window.devicePixelRatio || 1)));
      }
    } catch (e) {}
  }
  function placeFindBar() {
    if (!findBar) return;
    if (!findBar.classList.contains('on')) { fabLift(0); return; }
    var kb = 0;
    try {
      if (window.visualViewport) {
        kb = Math.max(0, Math.round(window.innerHeight - window.visualViewport.height - window.visualViewport.offsetTop));
      }
    } catch (e) {}
    if (kbNativePx > kb) kb = kbNativePx;
    var bot = kb > 40 ? kb : (document.querySelector('.fz-bot') ? 54 : 0);
    findBar.style.bottom = bot + 'px';
    // 悬浮菜单按钮往上抬到查找条上面，别遮住查找条
    var bh = findBar.offsetHeight || 54;
    fabLift(bh + 12);
  }
  function openFind() {
    if (sheetOpen()) closeTools();
    if (!findBar) {
      findBar = document.createElement('div');
      findBar.id = 'fz-find-bar';
      findBar.innerHTML = '<input class="fzt-inp" id="fz-find-in" placeholder="输入关键词…" enterkeyhint="search"><span id="fz-find-cnt"></span><button type="button" class="fzt-b" id="fz-find-prev" title="上一个">\u2191</button><button type="button" class="fzt-b" id="fz-find-next" title="下一个">\u2193</button><button type="button" class="fzt-b" id="fz-find-clr" title="关闭">\u2715</button>';
      root().appendChild(findBar);
      findBar.addEventListener('click', function (e) {
        var t = e.target; if (!t || !t.id) return;
        if (t.id === 'fz-find-clr') { var i0 = document.getElementById('fz-find-in'); if (i0) i0.value = ''; closeFind(); return; }
        if (t.id === 'fz-find-prev' || t.id === 'fz-find-next') {
          var inp = document.getElementById('fz-find-in'); var q = inp ? inp.value : '';
          if (!findState.marks.length) { findRun(q); return; }
          findJump(findState.cur + (t.id === 'fz-find-next' ? 1 : -1)); return;
        }
      });
      findBar.addEventListener('keydown', function (e) { if (e.target && e.target.id === 'fz-find-in' && e.key === 'Enter') { e.preventDefault(); findRun(e.target.value); } });
      window.addEventListener('resize', placeFindBar);
      try { if (window.visualViewport) { window.visualViewport.addEventListener('resize', placeFindBar); window.visualViewport.addEventListener('scroll', placeFindBar); } } catch (e) {}
    }
    findBar.classList.add('on');
    syncNative();
    placeFindBar();
    var inp = document.getElementById('fz-find-in');
    if (inp) {
      inp.value = '';
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 80);
      setTimeout(placeFindBar, 250); setTimeout(placeFindBar, 500);
    }
  }
  function closeFind() { if (findBar) findBar.classList.remove('on'); clearFind(); fabLift(0); syncNative(); }

  /* ---------- 二维码 ---------- */
  function renderQr() {
    var box = document.getElementById('fz-qr-box');
    if (!box) return;
    try {
      if (typeof qrcode !== 'function') { box.textContent = '二维码模块不可用'; return; }
      var qr = qrcode(0, 'M');
      qr.addData(location.href);
      qr.make();
      box.innerHTML = '<div>' + qr.createSvgTag({ cellSize: 4, margin: 2 }) + '</div><p>' + esc(location.href) + '</p>';
      var svg = box.querySelector('svg');
      if (svg) { svg.removeAttribute('width'); svg.removeAttribute('height'); svg.style.width = '200px'; svg.style.height = '200px'; }
    } catch (e) { box.textContent = '生成二维码失败'; }
  }

  /* ---------- 窗口置顶（桌面端 Tauri） ---------- */
  function applyAlwaysTop() {
    var on0 = !!lsGet('fz_alwaystop', false);
    try {
      if (window.__TAURI_INTERNALS__ && typeof window.__TAURI_INTERNALS__.invoke === 'function') {
        window.__TAURI_INTERNALS__.invoke('plugin:window|set_always_on_top', { label: 'main', value: on0 });
      }
    } catch (e) {}
  }

  /* ---------- 复制全文 ---------- */
  function copyAllText() {
    var t = (document.body ? (document.body.innerText || document.body.textContent || '') : '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    if (!t) { toast('页面没有可复制的文字'); return; }
    function ok(okFlag) { toast(okFlag ? ('已复制全文 ' + t.length + ' 字') : '复制失败，可长按文字手动复制'); }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = t;
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        root().appendChild(ta);
        ta.focus(); ta.select();
        var done = false;
        try { done = document.execCommand('copy'); } catch (e) {}
        ta.remove();
        ok(done);
      } catch (e) { ok(false); }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(function () { ok(true); }, fallback);
        return;
      }
    } catch (e) {}
    fallback();
  }

  /* ---------- 清除本站数据 ---------- */
  function clearSiteData() {
    try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
    try {
      document.cookie.split(';').forEach(function (c) {
        var i = c.indexOf('=');
        var n = (i > -1 ? c.slice(0, i) : c).trim();
        if (n) document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
      });
    } catch (e) {}
    try { if (window.caches && caches.keys) caches.keys().then(function (ks) { ks.forEach(function (k) { caches.delete(k); }); }); } catch (e) {}
    try { if (window.indexedDB && indexedDB.databases) indexedDB.databases().then(function (ds) { (ds || []).forEach(function (d) { if (d && d.name) indexedDB.deleteDatabase(d.name); }); }); } catch (e) {}
    toast('已清除本站数据，正在刷新…');
    setTimeout(function () { try { location.reload(); } catch (e) {} }, 650);
  }

  /* ---------- 工具面板（底部九宫格）+ 公用工具弹窗 ---------- */
  function buildShellUi() {
    if (sheetEl) return;
    var mask = document.createElement('div');
    mask.id = 'fz-tools-mask';
    mask.innerHTML = '<div id="fz-tools-sheet"><div class="fzt-hd"><span class="t">工具</span><button type="button" class="fzt-x" id="fz-tools-close" aria-label="关闭">\u2715</button></div><div class="fzt-grid" id="fz-tools-grid"></div></div>';
    root().appendChild(mask);
    sheetEl = mask;
    var grid = document.getElementById('fz-tools-grid');
    ITEMS.forEach(function (it) {
      if (!HAS_MAP[it[0]]) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'fzt-cell';
      b.setAttribute('data-tool', it[0]);
      b.innerHTML = '<span class="ic" style="background:' + it[3] + ';color:' + it[4] + '">' + it[2] + '</span><span>' + it[1] + '</span>';
      grid.appendChild(b);
    });
    document.getElementById('fz-tools-close').addEventListener('click', function (e) { e.stopPropagation(); closeTools(); });
    // 点面板外空白处关闭工具面板（备忘录/书签等工具弹窗仍只能点右上角 ✕ 关闭）
    mask.addEventListener('click', function (e) { if (e.target === mask) closeTools(); });
    grid.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('.fzt-cell') : null;
      if (!t) return;
      onTool(t.getAttribute('data-tool'));
    });
    guardTouch(mask, '#fz-tools-sheet .fzt-grid');

    var dm = document.createElement('div');
    dm.id = 'fz-tools-dlg';
    dm.innerHTML = '<div class="fzt-dbox"><div class="fzt-dh"><span class="di" id="fz-dlg-i"></span><span class="dt" id="fz-dlg-t"></span><button type="button" class="fzt-x" id="fz-dlg-x" aria-label="关闭">\u2715</button></div><div class="fzt-dbody" id="fz-dlg-b"></div></div>';
    root().appendChild(dm);
    dlgEl = dm;
    dlgIcon = document.getElementById('fz-dlg-i');
    dlgTitle = document.getElementById('fz-dlg-t');
    dlgBody = document.getElementById('fz-dlg-b');
    document.getElementById('fz-dlg-x').addEventListener('click', function (e) { e.stopPropagation(); closeDlg(); });
    // 点遮罩空白处不关闭
    dlgBody.addEventListener('click', dlgClick);
    dlgBody.addEventListener('change', dlgChange);
    guardTouch(dm, '#fz-dlg-b, .fzt-list');
  }
  function syncCells() {
    if (!sheetEl) return;
    var d = !!lsGet('fz_dark', false), a = !!lsGet('fz_alwaystop', false);
    Array.prototype.forEach.call(sheetEl.querySelectorAll('.fzt-cell'), function (b) {
      var k = b.getAttribute('data-tool');
      var on0 = (k === 'dark' && d) || (k === 'alwaystop' && a);
      b.classList.toggle('on', on0);
    });
  }
  function openTools() { if (findOpenNow()) closeFind(); buildShellUi(); syncCells(); sheetEl.classList.add('on'); updateLock(); }
  function closeTools() { if (sheetEl) { sheetEl.classList.remove('on'); updateLock(); } }
  function openDlg(k, title, html) {
    buildShellUi();
    var meta = TOOL_META[k] || ['', '', '\u25CF', '#EEF2F7', '#334155'];
    dlgIcon.textContent = meta[2];
    dlgIcon.style.background = meta[3];
    dlgIcon.style.color = meta[4];
    dlgTitle.textContent = title;
    dlgBody.innerHTML = html;
    dlgBody.scrollTop = 0;
    dlgEl.classList.add('on');
    updateLock();
    if (k === 'bookmark') renderBookmarks();
    else if (k === 'memo') renderMemo();
    else if (k === 'fontsize') applyFs();
    else if (k === 'autorefresh') { var s = document.getElementById('fz-ar-sel'); if (s) s.value = String(parseInt(lsGet('fz_autorefresh', 0), 10) || 0); }
    else if (k === 'history') renderHistory();
    else if (k === 'qr') renderQr();
  }
  function closeDlg() { if (dlgEl) { dlgEl.classList.remove('on'); updateLock(); } }
  function onTool(k) {
    if (k === 'dark') { var v = !lsGet('fz_dark', false); lsSet('fz_dark', v); applyDark(); syncCells(); toast(v ? '夜间模式已开启' : '夜间模式已关闭'); return; }
    if (k === 'alwaystop') { var a = !lsGet('fz_alwaystop', false); lsSet('fz_alwaystop', a); applyAlwaysTop(); syncCells(); toast(a ? '窗口已置顶' : '已取消置顶'); return; }
    if (k === 'copyall') { closeTools(); copyAllText(); return; }
    if (k === 'cleardata') { closeTools(); clearSiteData(); return; }
    if (k === 'find') { closeTools(); openFind(); return; }
    closeTools();
    if (k === 'bookmark') openDlg('bookmark', '网页书签', '<button type="button" class="fzt-b pri blk" id="fz-bm-add">\u2605 收藏当前页</button><div class="fzt-list" id="fz-bm-list"></div>');
    else if (k === 'memo') openDlg('memo', '备忘录', '<textarea class="fzt-inp" id="fz-memo-in" placeholder="写点要记的事…"></textarea><div class="fzt-row" style="margin-top:10px"><button type="button" class="fzt-b pri blk" id="fz-memo-add">保存</button></div><div class="fzt-list" id="fz-memo-list"></div>');
    else if (k === 'fontsize') openDlg('fontsize', '字体缩放', '<div class="fzt-row" style="justify-content:space-between;gap:10px"><button type="button" class="fzt-b" id="fz-fs-dec">A-</button><span class="fzt-val" id="fz-fs-val">100%</span><button type="button" class="fzt-b" id="fz-fs-inc">A+</button></div><div class="fzt-row" style="margin-top:12px"><button type="button" class="fzt-b sm" id="fz-fs-rst">恢复 100%</button></div><p class="fzt-empty" style="text-align:left">调整整个网页的字号比例（70%~160%），下次打开还记得</p>');
    else if (k === 'autorefresh') openDlg('autorefresh', '定时刷新', '<div class="fzt-row"><span style="font-size:13px;color:#475569">每隔</span><select class="fzt-sel" id="fz-ar-sel"><option value="0">关闭</option><option value="10">10 秒</option><option value="30">30 秒</option><option value="60">1 分钟</option><option value="300">5 分钟</option></select></div><p class="fzt-empty" style="text-align:left">到点自动刷新当前页面，适合盯订单、看板</p>');
    else if (k === 'history') openDlg('history', '浏览记录', '<div class="fzt-row"><button type="button" class="fzt-b sm dgr" id="fz-hist-clear">清空记录</button></div><div class="fzt-list" id="fz-hist-list"></div>');
    else if (k === 'qr') openDlg('qr', '网页二维码', '<div class="fzt-qr" id="fz-qr-box"><span class="fzt-empty">生成中…</span></div>');
  }
  function dlgClick(e) {
    var t = e.target; if (!t || !t.getAttribute) return;
    var id = t.id;
    if (id === 'fz-bm-add') { addBookmark(); return; }
    if (id === 'fz-memo-add') { addMemo(); return; }
    if (id === 'fz-fs-dec' || id === 'fz-fs-inc' || id === 'fz-fs-rst') {
      var v = parseInt(lsGet('fz_fontsize', 100), 10) || 100;
      if (id === 'fz-fs-dec') v -= 10; else if (id === 'fz-fs-inc') v += 10; else v = 100;
      if (v < 70) v = 70; if (v > 160) v = 160;
      lsSet('fz_fontsize', v); applyFs(); return;
    }
    if (id === 'fz-hist-clear') { lsSet('fz_history', []); renderHistory(); return; }
    var d;
    if ((d = t.getAttribute('data-delbm')) !== null) { var a1 = lsGet('fz_bookmarks', []); a1.splice(parseInt(d, 10), 1); lsSet('fz_bookmarks', a1); renderBookmarks(); return; }
    if ((d = t.getAttribute('data-open')) !== null) { var b1 = lsGet('fz_bookmarks', []); if (b1[d]) { closeDlg(); location.href = b1[d].u; } return; }
    if ((d = t.getAttribute('data-delmemo')) !== null) { var a2 = lsGet('fz_memo', []); a2.splice(parseInt(d, 10), 1); lsSet('fz_memo', a2); renderMemo(); return; }
    if ((d = t.getAttribute('data-memo')) !== null) { return; }
    if ((d = t.getAttribute('data-hist')) !== null) { var h1 = lsGet('fz_history', []); if (h1[d]) { closeDlg(); location.href = h1[d].u; } return; }
  }
  function dlgChange(e) {
    var t = e.target; if (!t || !t.id) return;
    if (t.id === 'fz-ar-sel') {
      var v = parseInt(t.value, 10) || 0;
      lsSet('fz_autorefresh', v); armAuto();
      toast(v ? ('每 ' + v + ' 秒自动刷新') : '已关闭定时刷新');
    }
  }
  window.__fzToolsOpen = openTools;

  function start() {
    if (!document.body) { setTimeout(start, 60); return; }
    injectCss();
    if (HAS_MAP.dark) applyDark();
    if (HAS_MAP.fontsize) applyFs();
    if (HAS_MAP.gotop) ensureGoTop();
    if (HAS_MAP.autorefresh) armAuto();
    if (HAS_MAP.history) setTimeout(pushHistory, 500);
    window.addEventListener('scroll', syncGoTop, true);
    window.addEventListener('resize', syncGoTop);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
/* ===== 下拉刷新样式（非经典圆环时由网页层接管；经典圆环走原生下拉） ===== */
(function () {
  if (window.__FZ_PULL_READY) return;
  window.__FZ_PULL_READY = 1;
  var CFG = window.__FZ_CFG__ || {};
  var FEAT = CFG.feat || window.__FZ_FEAT__ || {};
  function on(k) { var v = FEAT[k]; return v === true || v === 1 || v === '1' || v === 'true'; }
  var OPTS = CFG.opts || {};
  var STYLE = (OPTS.swipe && OPTS.swipe.style) || 'spinner';
  if (!on('swipe') || STYLE === 'spinner') return;
  function css() {
    if (document.getElementById('fz-pull-style')) return;
    var st = document.createElement('style'); st.id = 'fz-pull-style';
    st.textContent = [
      '#fz-pull{position:fixed;left:0;right:0;top:0;height:76px;z-index:2147483005;display:none;align-items:center;justify-content:center;pointer-events:none;font-family:-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;transform:translateY(calc((var(--p,0) - 1) * 54px));opacity:var(--p,0);transition:opacity .1s linear}',
      '#fz-pull.on{display:flex}',
      '#fz-pull i,#fz-pull b,#fz-pull u{position:relative;display:block;text-decoration:none;font-style:normal}',
      '#fz-pull.fz-pull-spinner i{width:24px;height:24px;border:3px solid #DCE4EE;border-top-color:#18B67A;border-radius:50%;animation:fpSpin .9s linear infinite}',
      '@keyframes fpSpin{to{transform:rotate(360deg)}}',
      '#fz-pull.fz-pull-jelly i{width:30px;height:20px;border:3px solid #18B67A;border-radius:50% 50% 46% 46%;transform:scale(calc(.72 + var(--p,0) * .28), calc(.72 + var(--p,0) * .55));transition:transform .08s linear;animation:fpJelly 1.1s ease-in-out infinite}',
      '@keyframes fpJelly{0%,100%{border-radius:50% 50% 46% 46%}30%{border-radius:58% 58% 44% 44%}60%{border-radius:44% 44% 54% 54%}}',
      '#fz-pull.fz-pull-rope i{width:3px;height:26px;background:#8A919E;border-radius:2px}',
      '#fz-pull.fz-pull-rope b{position:absolute;top:24px;width:14px;height:16px;border-radius:7px 7px 9px 9px;background:#CBD5E1}',
      '#fz-pull.fz-pull-rope.fz-go b{background:#FFD166;box-shadow:0 0 16px 6px rgba(255,209,102,.7)}',
      '#fz-pull.fz-pull-drop i{width:11px;height:13px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#38BDF8;transform:translateY(calc(-14px + var(--p,0) * 18px))}',
      '#fz-pull.fz-pull-drop b{position:absolute;top:32px;width:28px;height:8px;border:1.5px solid #7DD3FC;border-radius:50%;transform:scale(calc(.4 + var(--p,0) * .8));opacity:var(--p,0)}',
      '#fz-pull.fz-pull-spring i{width:20px;height:24px;background:repeating-linear-gradient(180deg,#18B67A 0 3px,transparent 3px 7px);transform:scaleY(calc(.35 + var(--p,0) * .85));transform-origin:center}',
      '#fz-pull.fz-pull-arrow i{width:13px;height:13px;border-right:3px solid #18B67A;border-bottom:3px solid #18B67A;transform:rotate(45deg) translateY(calc(-6px + var(--p,0) * 8px))}',
      '#fz-pull.fz-pull-wave u{position:absolute;left:0;right:0;height:8px;background:radial-gradient(circle at 8px -1px,#38BDF8 5px,transparent 5.6px) repeat-x;background-size:16px 10px;animation:fpWave 1.1s linear infinite}',
      '#fz-pull.fz-pull-wave u:nth-of-type(1){top:24px;opacity:.9}',
      '#fz-pull.fz-pull-wave b{position:absolute;left:0;right:0;top:33px;height:8px;background:radial-gradient(circle at 8px -1px,#0EA5E9 5px,transparent 5.6px) repeat-x;background-size:16px 10px;animation:fpWave 1.1s linear infinite reverse}',
      '@keyframes fpWave{to{background-position:16px 0}}',
      '#fz-pull.fz-pull-meteor i{width:40px;height:3px;border-radius:2px;background:linear-gradient(90deg,transparent,#F59E0B,#FDE68A);transform:rotate(28deg) translate(calc(-12px + var(--p,0) * 22px), calc(-12px + var(--p,0) * 22px))}',
      '#fz-pull.fz-pull-blocks i,#fz-pull.fz-pull-blocks b,#fz-pull.fz-pull-blocks u{position:absolute;width:11px;height:11px;border-radius:3px;background:#18B67A}',
      '#fz-pull.fz-pull-blocks i{transform:translate(-9px,-9px)}',
      '#fz-pull.fz-pull-blocks b{transform:translate(9px,-9px)}',
      '#fz-pull.fz-pull-blocks u{transform:translate(-9px,9px)}',
      '#fz-pull.fz-pull-blocks.fz-go i,#fz-pull.fz-pull-blocks.fz-go b,#fz-pull.fz-pull-blocks.fz-go u{transform:translate(0,0) scale(1.2);transition:transform .18s ease}'
    ].join('');
    (document.head || document.documentElement).appendChild(st);
  }
  function mk() {
    var d = document.getElementById('fz-pull');
    if (d) return d;
    css();
    d = document.createElement('div'); d.id = 'fz-pull'; d.className = 'fz-pull-' + STYLE;
    var inner = { jelly:'<i></i>', rope:'<i></i><b></b>', drop:'<i></i><b></b>', spring:'<i></i>', arrow:'<i></i>', wave:'<u></u><b></b>', meteor:'<i></i>', blocks:'<i></i><b></b><u></u>' }[STYLE] || '<i></i>';
    d.innerHTML = inner;
    document.documentElement.appendChild(d);
    return d;
  }
  function blocked() {
    if (document.querySelector('#fz-tools-mask.on,#fz-tools-dlg.on,.fz-modal-mask.on,.fz-dmask.on,.fz-guide')) return true;
    try { if (document.documentElement.classList.contains('fz-tools-lock')) return true; } catch (e) {}
    return false;
  }
  var sy = 0, pulling = false, prog = 0, busy = false;
  function setP(p) {
    var d = mk();
    d.classList.add('on');
    d.style.setProperty('--p', p);
  }
  function hide(go) {
    var d = document.getElementById('fz-pull');
    if (!d) return;
    if (go) {
      d.classList.add('fz-go');
      setTimeout(function () { try { location.reload(); } catch (e) {} }, 420);
      return;
    }
    d.classList.remove('on', 'fz-go');
    d.style.setProperty('--p', 0);
  }
  document.addEventListener('touchstart', function (e) {
    if (busy || !e.touches || e.touches.length !== 1) return;
    if (blocked()) return;
    var atTop = (window.scrollY || document.documentElement.scrollTop || 0) <= 0;
    if (!atTop) return;
    sy = e.touches[0].clientY; pulling = true; prog = 0;
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    if (!pulling || busy || !e.touches || e.touches.length !== 1) return;
    var dy = e.touches[0].clientY - sy;
    if (dy <= 0) { prog = 0; var d0 = document.getElementById('fz-pull'); if (d0) { d0.classList.remove('on'); } return; }
    if ((window.scrollY || document.documentElement.scrollTop || 0) > 0) { pulling = false; return; }
    prog = Math.min(1, dy / 104);
    setP(prog.toFixed(2));
    try { e.preventDefault(); } catch (er) {}
  }, { passive: false });
  document.addEventListener('touchend', function () {
    if (!pulling) return;
    pulling = false;
    if (prog >= 0.96) { busy = true; setP(1); hide(true); setTimeout(function () { busy = false; }, 1600); }
    else hide(false);
  }, { passive: true });
  document.addEventListener('touchcancel', function () { pulling = false; hide(false); }, { passive: true });
})();
