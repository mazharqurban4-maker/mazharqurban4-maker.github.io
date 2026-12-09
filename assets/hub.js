/* Draws the game cards on the home page from games.js. Plain JS, no library. */
(function(){
  var box=document.getElementById('games');if(!box||!window.GAMES)return;
  function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.textContent=h;return e}
  function btn(href,label,cls,dl){var a=el('a','btn '+cls,label);a.href=href;if(dl)a.setAttribute('download','');return a}
  box.textContent='';
  window.GAMES.forEach(function(g){
    var c=el('article','gcard');
    var h=el('div','ghead');var im=new Image();im.src=g.icon;im.alt=g.name+' icon';im.width=72;im.height=72;h.appendChild(im);
    var d=el('div');d.appendChild(el('h3','',g.name));d.appendChild(el('p','',g.kind));h.appendChild(d);c.appendChild(h);
    if(g.shots&&g.shots.length){var s=el('div','gshots');g.shots.slice(0,3).forEach(function(u){var i=new Image();i.src=u;i.alt=g.name+' screen';i.width=390;i.height=844;s.appendChild(i)});c.appendChild(s)}
    c.appendChild(el('p','',g.text));
    var b=el('div','gbtns');
    if(g.download)b.appendChild(btn(g.download,g.downloadLabel||'Download','go',true));
    if(g.play)b.appendChild(btn(g.play,'Play in browser','ghost'));
    if(g.page)b.appendChild(btn(g.page,'Details','ghost'));
    c.appendChild(b);box.appendChild(c);
  });
  var m=el('div','more');m.appendChild(el('b','','More games and apps coming'));m.appendChild(el('span','','New ones will appear here when they are ready.'));box.appendChild(m);
})();
