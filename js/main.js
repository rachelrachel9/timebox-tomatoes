/* Start-up, once every module has loaded */
(function(TT){
"use strict";
window.__tb={s:TT.s}; /* debug hook for tests and the console */
TT.startLayout();TT.renderVine();TT.render();TT.updateNotif();
})(TT);
