/* Shared member and public edition. Only approved public author fields reach the reader. */
function eclipse(){
'use strict';
if(window.__lunar)return;window.__lunar=true;
const css=document.createElement('style');
css.textContent=`
:root{--bg:#0c0a0c;--panel:#171417;--panel2:#211d20;--line:#3b3136;--ink:#fff9f8;--muted:#bfb2b7;--accent:#ff6277;--soft:#3e151e;--green:#ffe0e4;--radius:14px;color-scheme:dark}
body{background:#0c0a0c;color:var(--ink);font:15px/1.6 system-ui,sans-serif;letter-spacing:.005em}
body *{scrollbar-color:#593140 #120f11;scrollbar-width:thin}
#main{max-width:1560px;padding:22px clamp(16px,3vw,48px) 90px}
body .shell{grid-template-columns:228px minmax(0,1fr)}
body .rail{background:#100e10;padding:21px 13px;border-color:#30262c}
.rail .brand{padding:0 10px;gap:10px;margin:0 0 24px;letter-spacing:.2em;font:700 21px Georgia,serif;display:flex;align-items:center}
.brand small{display:block;letter-spacing:.22em;color:#fd8493;font:10px system-ui}
.rail .nav{gap:2px}.rail .nav button{padding:9px 11px;line-height:1.25;font-size:13px;color:#c6bbc0;text-align:left;display:flex;gap:10px;align-items:center;border-radius:8px;background:none}
.rail .nav button.active,.rail .nav button:hover{color:white;background:linear-gradient(90deg,#59172a,#2a141d);box-shadow:inset 3px 0 #f13755}
.rail .nav button b{color:#f66a7f;flex:none}.nav button[data-id=library],.nav button[data-id=world],.nav button[data-id=access]{margin-top:12px}
.rail-bottom{color:var(--muted)}body .top{height:auto;min-height:62px;padding:10px clamp(16px,3vw,48px);background:#100e10f7;gap:12px;z-index:8}
body .top-status{font-size:12px;color:#e9bbc4}.top .primary{padding:9px 15px}.top-name{font-weight:600}
body #modes{border:none;border-bottom:1px solid var(--line);margin:0 clamp(16px,3vw,48px);background:none;padding:0;gap:24px;border-radius:0}
body #modes button{border-radius:0;padding:16px 8px;color:#c5b6ba;font-size:15px;display:flex;gap:9px;align-items:center;justify-content:center}
body #modes button[aria-pressed=true]{color:white;background:linear-gradient(transparent,#42142166);border-color:transparent;border-bottom:2px solid #ff345c}
body #modes button svg{width:25px;height:25px;color:#ff526c}
body button,body select,body textarea,body input{border-color:#44363e;color:#fff8f8;background:#211b20;border-radius:9px;max-width:100%}
body :is(input,textarea,select){background:#100e11;border-color:#473a40}
body button:hover,body button:focus-visible,body a:focus-visible{border-color:#ff7388;outline-color:#ff7388}
body .primary,#main button.primary,dialog button.primary{background:#bf1736;border:1px solid #f03955;color:#fff;box-shadow:0 3px 18px #b4052426;font-weight:680}
body .primary:hover,#main button.primary:hover{background:#db1539}
body a,#main a{color:#ff93a3;text-underline-offset:3px}
#main :is(.card,.lx-block,.cloud-box,.moonBox,.genre-card,.op-proof,.list-entry,.message,.notice,.empty,.composer,.reader,.writer-item,.r-card,.op-item,.launch-grid button),body dialog{background:#181518;border-color:#392f35;color:#fffafa}
#main :is(.message.player,.pill,.active,.op-steps [aria-current],.chips button.active,.on,.good){background:#3a1722;color:#ffced7;border-color:#793147}
#main :is(.muted,small,.footnote,.message-header,.op-field label){color:#c9bbc0}
#main :is(.eyebrow,.launch-grid i),.eyebrow{color:#fa778b;font:650 11px/1.6 system-ui;letter-spacing:.19em;text-transform:uppercase}
#main h1,.reading h1{font:normal clamp(34px,4.5vw,66px)/1.02 Georgia,serif;letter-spacing:-.04em;margin:8px 0 18px}
#main h2{font-size:clamp(19px,2vw,26px);line-height:1.23;letter-spacing:-.02em}
#main h3{line-height:1.25}#main :is(article,section,div){min-width:0}#main,.reading{overflow-wrap:anywhere}
.lunarHero{isolation:isolate;overflow:hidden;position:relative;display:flex;align-items:center;border:1px solid #58313b;border-radius:18px;background:radial-gradient(ellipse at 78% 30%,#751729,#280e1a 45%,#140e13 78%);min-height:330px;margin-bottom:24px}
.lunarHero>svg{position:absolute;width:64%;height:100%;right:0;bottom:0;z-index:-2}
.lunarHero:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#120e13 3%,#160e13ed 32%,transparent 66%);z-index:-1}
.lunarIntro{width:56%;padding:clamp(24px,3.4vw,56px)}
#main .lunarHero h1{font:normal clamp(34px,4.1vw,68px)/1.02 Georgia,serif;letter-spacing:-.035em;text-wrap:balance}
.lunarIntro p{color:#e0cfd4;max-width:44ch;line-height:1.55;font-size:15px}
.lunarIntro .toolbar{margin:20px 0 0}.lunarIntro .toolbar button{font-size:14px}
.lunarBar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:22px 0}
.lunarBar h2{margin:0 auto 0 0}.lunarBar input,.lunarBar select{width:auto;max-width:100%;flex:0 1 220px;margin:0}
#main .shelfTabs{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 18px}.shelfTabs button[aria-pressed=true]{background:#99152c;border-color:#fd4962}
.lore15{padding:clamp(18px,3vw,38px);background:#181418;border-radius:15px;max-width:950px;border:1px solid #422835}
.lore15 p{font:normal clamp(18px,1.7vw,22px)/1.65 Georgia,serif;color:#efe1e5;white-space:pre-wrap;max-width:70ch}
.lore15 hr{border:0;border-top:1px solid #4c333d;margin:22px 0}
#main .writer-banner{border-color:#622339;background:radial-gradient(ellipse at top right,#5e1225,transparent 70%),#1b1018}
#main .writer-banner h1{font-size:clamp(30px,4vw,52px)}
#main .ad-numbers b,#main .ad-over,#main .op-field small,#main .ad-chip{color:#ff8fa2}
#main .ad-guide,#main .op-steps button,#main .ad-chip,#main .op-library,#main .ad-numbers{background:#231920;border-color:#4d323e}
#main .op-steps button[aria-current]{background:#641a30}
#main .ad-form,#main .ad{--paper:#ff95a5}
#main .writer-banner>.ad-numbers{min-width:245px}
@media(max-width:560px){#main .writer-banner>.ad-numbers{min-width:0}.writer-banner .toolbar button{flex:auto}}
#main .cover{background:linear-gradient(142deg,#73142c,#1c1016)!important}
#main .genre-card .cover svg{width:100%;height:100%}
.oc-batch,.rating15,.audit15{border:1px solid #56303a;border-radius:14px;padding:20px;margin:16px 0;background:linear-gradient(135deg,#25151b,#171417)}
#main #oc-list{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr))}
#main .rating15 label{display:flex;align-items:center;gap:10px;color:white;font-weight:500;margin:12px 0}
.rating15 input[type=radio]{width:18px;accent-color:#fa4161;margin:0}
#audit-output{white-space:pre-line}.audit15 progress{width:100%;accent-color:#e52d4c}
#main .oc-batch input{max-width:100%}#main .batch-line{color:#ffc1ca}
#main details>summary{cursor:pointer;color:#ffb7c5;line-height:1.4;padding:12px 0}
@media(max-width:1080px){body .shell{grid-template-columns:190px minmax(0,1fr)}.lunarIntro{width:61%}.lunarHero>svg{right:-6%}}
@media(max-width:820px){body .shell{display:block}body .rail{display:none}body .top{position:relative;display:flex;flex-wrap:wrap;gap:9px;padding:13px 16px}.top .mobile-nav{display:block;width:100%;font-size:16px;margin:0}.top .top-name{display:none}.top .top-status{margin-right:auto;max-width:54%;overflow-wrap:anywhere}body #modes{position:sticky;top:0;z-index:7;background:#0e0b0df7;margin:0;gap:0}body #modes button{font-size:14px;padding:12px 2px;gap:6px}#main{padding-top:14px}.lunarBar input,.lunarBar select{flex:1 1 145px}body button{min-height:42px}body input,body textarea,body select{font-size:16px}.lunarBar h2{width:100%}}
@media(max-width:600px){.lunarHero{display:block;padding-top:168px;min-height:0}.lunarHero>svg{top:0;right:0;width:100%;height:211px}.lunarHero:before{background:linear-gradient(0deg,#160f14 0%,#160f14 calc(100% - 215px),transparent calc(100% - 146px))}.lunarIntro{padding:18px 20px 23px;width:100%}.lunarIntro p{font-size:14px;margin:10px 0}.lunarIntro .toolbar button{flex:auto}.shelfTabs button{padding:8px 10px;font-size:13px}.oc-batch,.rating15,.audit15{padding:15px}.op-steps{overflow-x:auto}#main .grid.two{grid-template-columns:minmax(0,1fr)}}
/* Reader shelf. The measured row and the board repeat use the same pitch. */
.as20{container-type:inline-size;max-width:1080px;margin:auto}
.as20 h1,.as20 h2,.as20 h3{font:normal clamp(27px,4vw,46px)/1.1 Georgia,serif;color:#fff5e9;margin:6px 0 14px}
.as20 h2{font-size:clamp(25px,3vw,36px)}.as20 h3{font-size:25px;margin-bottom:2px}
.as20 .toolbar{align-items:center;gap:10px}.as20 a{color:#e9c28e}.as20 .gold20{color:#ffd295;font:23px/1.2 Georgia,serif}
.as20 small{color:#c7b5bd}.as20 button{overflow-wrap:anywhere;height:auto}
.director20{display:grid;grid-template-columns:1.5fr 1fr;gap:15px;margin:12px 0 23px}
.director20 label,.director20 select{width:100%;min-width:0;max-width:100%}
.director20 select{background:#1c171a;color:#fff3e8;border:1px solid #53373d;border-radius:8px;min-height:43px}
.leads20,.faces20,.ribbon20,.as20link{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.leads20{margin:17px 0 23px}.as20 .leads20 button{display:flex;align-items:center;text-align:left;gap:12px;flex:1 1 155px;padding:6px;border:1px solid #533940;border-radius:9px;background:#1d171a}
.as20 .leads20 button[disabled]{opacity:1}.leads20 img,.faces20 img{width:54px;height:54px;border-radius:5px}.leads20 small,.ribbon20 small{display:block;color:#e5bb98}.ribbon20 span{margin-right:auto}.ribbon20{margin:14px 0}.faces20{gap:2px}
.grid20{display:grid;grid-template-columns:minmax(230px,29%) minmax(0,1fr);gap:24px;align-items:start;margin-bottom:22px}
.as20 .active20{padding:14px;position:sticky;top:80px;background:linear-gradient(155deg,#321921,#181416 65%);border:1px solid #654049;border-radius:12px}
.as20 .active20 p{margin:11px 0;color:#eddee0}.as20 .active20 .gold20{color:#ffcf90}
.hero20{width:100%;aspect-ratio:1;object-fit:cover;border-radius:7px}
.cells20{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
.as20 .cells20 button{border-radius:7px;overflow:hidden;background:#191317;padding:0;border:1px solid #49383d;position:relative;min-width:0}
.cells20 button span{font-size:clamp(10px,1.3cqi,14px);line-height:1.15;min-height:30px;display:grid;place-items:center}
.cells20 img{display:block;width:100%;aspect-ratio:1}
.as20 .cells20 button[aria-pressed=true],.as20 .leads20 button[aria-pressed=true],.as20 .cells20 button:hover{border-color:#ff7384;box-shadow:0 0 0 1px #ff7384;background:#461925}
.cells20 button[aria-pressed=true]:after{content:'✓';background:#a81430;color:white;border:1px solid #ffc1b8;position:absolute;top:4px;right:4px;border-radius:50%;width:21px;height:21px;display:grid;place-content:center}
.as20link,.ribbon20,.as20 details{padding:15px;border:1px solid #4e3539;background:#1d1618;border-radius:10px}
.autosave20{font-size:14px;color:#d9c9bf}.as20 [data-cloud-status]{color:#f5c797}
@container(max-width:825px){.cells20{grid-template-columns:repeat(4,minmax(0,1fr))}.grid20{gap:12px}.as20 .leads20 button{font-size:14px;flex-basis:40%}}
@container(max-width:610px){.director20{grid-template-columns:minmax(0,1fr)}.grid20{display:block}.as20 .active20{z-index:3;top:60px;display:flow-root;margin-bottom:12px;padding:10px;font-size:13px;box-shadow:0 5px 14px #080409b5}.as20 .active20 h3{font-size:20px}.as20 .active20 .gold20{font-size:18px}.as20 .active20 p{margin:4px 0}.as20 .hero20{width:min(34%,120px);float:left;margin:0 12px 5px 0}.as20 .active20 .toolbar{margin:4px 0}.as20 .active20 .toolbar button{padding:5px 10px;min-height:32px}.cells20{gap:6px}.as20 button{min-width:0}.as20 .leads20 button{padding:4px;gap:6px}.leads20 img,.faces20 img{width:41px;height:41px}.as20 .cells20 button{scroll-margin-top:290px}}
@container(max-width:360px){.cells20{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-height:580px){.as20 .active20{position:static}}

.as20 .sceneText20{font:18px/1.5 Georgia,serif;color:#eee0da;max-width:74ch;margin:7px 0 13px}
.as20 .receipt20{color:#f5c796}.as20 details+details{margin-top:10px}
.as20 .cells20 span{font-size:clamp(12px,1.5cqi,15px)}
@media(max-width:520px){.as20 .cells20{grid-template-columns:repeat(3,minmax(0,1fr))}.as20 .cells20 span{font-size:12px}}

.shelf19{container-type:inline-size}
#main .shelf19 .lunarBar{margin:0 0 20px;align-items:center}
#main .shelf19 h1{font:normal clamp(32px,4.5vw,54px)/1.08 Georgia,serif;margin:2px 0 5px}
#main .shelf19 .eyebrow,#main .case19 .gilt19{color:#eac792;letter-spacing:.16em;font:600 11px/1.5 system-ui;text-transform:uppercase}
.shelf19 .toolbar{margin:0 0 0 auto}
.case19{--plank19:repeating-linear-gradient(178deg,#fff2a508 0 1px,transparent 2px 4px,#17050324 5px 6px,transparent 7px 9px),linear-gradient(#5c3726,#a66540 33%,#edbd83 37%,#744126 47%,#452110 79%,#935330 88%,#371509 93%,#120b0a);
 --wall19:repeating-linear-gradient(92deg,#ffd39404 0 1px,transparent 1px 8px),repeating-linear-gradient(90deg,#170f11 0,#251814 68px,#130d0f 112px,#0a0708 114px);
 border:1px solid #67422c;border-radius:11px;position:relative;overflow:hidden;background:var(--wall19);box-shadow:0 15px 30px #0005}
.feature19{position:relative;display:flex;align-items:center;gap:clamp(20px,5cqi,64px);padding:26px 5% 24px;isolation:isolate;background:radial-gradient(ellipse at 25% 52%,#95312088,transparent 58%),linear-gradient(85deg,#180c0b22 22%,#160e10ae 58%),linear-gradient(#0008,transparent 25% 80%,#000a)}
.feature19:after{content:"";position:absolute;inset:auto 0 0;height:24px;background:var(--plank19);box-shadow:0 10px 28px #000b;z-index:-1}
#main .display19{align-self:flex-end;display:flex;align-items:flex-end;gap:1px;position:relative;padding-bottom:1px;flex:none}
.display19 i{width:clamp(21px,3.2cqi,36px);height:clamp(164px,22cqi,245px);font:normal 13px Georgia,serif;writing-mode:vertical-rl;text-align:center;color:#e8c592;letter-spacing:.12em;display:grid;place-items:center;border-radius:4px 4px 0 0;box-shadow:inset 0 0 0 1px #f1d99a38,2px 2px 10px #000a;background:linear-gradient(90deg,#080306c9,#ffc69d1f 22%,transparent 56%,#0009),linear-gradient(transparent 9%,#bb8b54 9% 10%,transparent 10% 12%,#996d3c 12% 13%,transparent 13% 88%,#e9b06a 88% 89%,transparent 89% 91%,#996d3c 91% 92%,transparent 92%),#661c2b}
.display19 i:nth-child(2){height:clamp(150px,19cqi,208px);background-color:#261c26}
.display19 i:nth-child(3){height:clamp(175px,24cqi,257px);background-color:#4c1616;transform:rotate(7deg);transform-origin:bottom right}
#main .binding19{position:relative;display:flex;flex-direction:column;justify-content:flex-end;text-align:center;isolation:isolate;border:1px solid #97663e;border-left:0;border-radius:6px 4px 5px 6px;box-shadow:1px 2px #50241e,2px 3px #dfc6a1,4px 4px #896950,5px 5px #e6d6ba,7px 6px #3d1517,12px 7px 16px #000b,-6px 1px 11px #0007;transition:transform .22s ease;overflow:hidden;background:#25151a;color:#fff5de;line-height:1.15;text-decoration:none;padding:0}
#main .binding19:before,#main .binding19:after{content:"";position:absolute;inset:0;pointer-events:none;z-index:1}
#main .binding19:before{background:linear-gradient(90deg,#190606e8,#ffcf9538 3%,#1b090760 5%,#0009 6.5%,#ffebb834 7.3%,transparent 11% 95%,#08060a66)}
#main .binding19:after{inset:5% 6% 5% 11%;border:1px solid #eac58b88;outline:1px solid #eac58b44;outline-offset:3px}
#main .binding19:hover,#main .binding19:focus-visible{transform:translateY(-6px) rotate(-1deg);border-color:#f0c28a}
#main .display19 .binding19{width:clamp(140px,21cqi,214px);aspect-ratio:.72;margin:0 6px 6px clamp(28px,4cqi,55px);background:linear-gradient(0deg,#14080dec 5%,transparent 47%),url("https://astraing-moon-archive.catela.chatgpt.site/art/cover.webp") center 28% / cover,radial-gradient(circle at 50% 35%,#ffebc9 0 17%,#72243a 17.5%,#301324 48%,#11080b)}
.display19 strong{font:italic clamp(21px,3cqi,32px)/.98 Georgia,serif;color:#fff1cd;text-shadow:0 1px 7px black;padding:0 11% 15% 16%}
#main .feature19 h2{font:normal clamp(29px,5cqi,56px)/1.06 Georgia,serif;color:#fff2e4;letter-spacing:-.035em;margin:9px 0}
.feature19 p{color:#e3d2cf;max-width:44ch;font:normal 17px/1.5 Georgia,serif;margin:11px 0 20px}
.links19{display:flex;flex-wrap:wrap;align-items:center;gap:12px 19px;font-weight:600;font-size:14px}
#main .links19 a{color:#f8d6ad;text-underline-offset:5px}
#main .links19 .primary{display:inline-block;background:#b71838;border:1px solid #e54a5d;color:white;text-decoration:none;border-radius:7px;padding:10px 15px}
#main .links19 a:hover{color:white;text-decoration:underline}
#main .stack15{--row19:clamp(265px,64cqi,332px);display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:var(--row19);gap:0 7%;margin:0;padding:0 6%;background:linear-gradient(transparent 0,transparent calc(100% - 20px),#62331d calc(100% - 20px),#a76a45 calc(100% - 14px),#edbd83 calc(100% - 13px),#693b24 calc(100% - 10px),#412114 calc(100% - 4px),#804929 calc(100% - 3px),#160909 100%),linear-gradient(#040205cf,transparent 24% 85%,#050204c9);background-size:100% var(--row19);box-shadow:inset 16px 0 22px -18px #000,inset -16px 0 22px -18px #000}
#main .stack15 .book15{align-self:end;justify-self:center;max-width:100%;width:calc((var(--row19) - 57px) * .69);height:calc(var(--row19) - 57px);margin:0 0 24px;justify-content:flex-start;background:radial-gradient(ellipse at top,#641933,#200e16 84%)}
#main .book15:nth-child(3n+2){height:calc(var(--row19) - 68px);background:linear-gradient(135deg,#472637,#15121d)}
#main .book15:nth-child(3n+3){background:linear-gradient(135deg,#4d1b16,#210f16)}
#main .book15 svg{flex:none;width:80%;height:39%;margin:13% 7% 0 13%;border:1px solid #dfb471;border-radius:66px 66px 4px 4px}
#main .book15 span{overflow-wrap:anywhere;display:flex;flex-direction:column;justify-content:center;flex:1;padding:0 9% 10% 14%;font:normal clamp(15px,2.6cqi,21px)/1.1 Georgia,serif;text-wrap:balance}
#main .book15 small{font:600 clamp(9px,1.08cqi,10px)/1.3 system-ui;letter-spacing:.06em;text-transform:uppercase;color:#e6c189;margin:0 0 7px}
.case19 .empty19{padding:18px;color:#f2d7c4;margin:0}
@container(min-width:530px){#main .stack15{--row19:clamp(285px,44cqi,355px);grid-template-columns:repeat(3,minmax(0,1fr));gap:0 5%;padding:0 4%}}
@container(min-width:790px){#main .stack15{--row19:clamp(290px,35cqi,360px);grid-template-columns:repeat(4,minmax(0,1fr));gap:0 4%}}
@container(min-width:1020px){#main .stack15{--row19:clamp(305px,28cqi,370px);grid-template-columns:repeat(5,minmax(0,1fr));gap:0 3%}}
@container(min-width:1290px){#main .stack15{--row19:345px;grid-template-columns:repeat(6,minmax(0,1fr))}}
@container(max-width:600px){.shelf19 .toolbar{margin:0}.shelf19 .lunarBar input,.shelf19 .lunarBar select{flex:1 1 160px}#main .display19 i{display:none}#main .display19 .binding19{width:clamp(100px,29cqi,150px);margin-left:0}#main .display19{align-self:center}.feature19{padding:23px 5% 44px}.feature19 p{font-size:15px;margin:9px 0 14px}.display19 strong{font-size:clamp(17px,4cqi,23px)}.links19{gap:12px;font-size:13px}}
@container(max-width:405px){.feature19{display:grid;grid-template-columns:34% 1fr;gap:8px 13px}.feature19 article{display:contents}.feature19 .display19{grid-row:span 3}.feature19 .links19{grid-column:1/-1;margin-top:8px}.feature19 p{margin:0}#main .feature19 h2{font-size:26px;margin:0}#main .case19 .gilt19{font-size:10px}#main .book15 svg{height:33%}#main .book15 span{font-size:15px}}
@media(prefers-reduced-motion:reduce){#main .binding19:hover,#main .binding19:focus-visible{transform:none}}

`;
document.head.append(css);
/* Each member's existing campaign revision covers the whole cast transaction. */
const stage=window.AtlasStage;
const actorArt=(a,m)=>stage.url+'faces/'+a+'/'+m+'.webp';
const sheetLink=(id,title)=>'<a href="'+stage.url+'#'+id+'" target="_blank" rel="noopener noreferrer">'+esc(title)+' ↗</a>';
const die20=()=>{let v;do{v=crypto.getRandomValues(new Uint8Array(1))[0]}while(v>=240);return 1+v%20};
let invitation=null;
function suggested(){
 const p=location.hash.match(/^#ensemble\/(T\d{3})(?:\/([GK]\d{3}(?:\/E\d{3})?(?:,[GK]\d{3}\/E\d{3}){0,3}))?$/);
 if(!p||!Object.hasOwn(stage.scenes,p[1]))return null;
 const rows=p[2]?p[2].split(',').map(s=>s.split('/')):[];
 if(rows.some(([id,m])=>!Object.hasOwn(stage.scenes[p[1]].defaults,id)||m&&!Object.hasOwn(stage.moods,m))||new Set(rows.map(r=>r[0])).size!==rows.length)return null;
 return {id:p[1],actor:rows[0]?.[0],mood:rows[0]?.[1],others:rows.slice(1)};
}
function receive20(b,request){
 const row=stage.enter(b,request.id);
 for(const [id,m] of request.others||[])stage.choose(b,request.id,id,m);
 if(request.actor)stage.choose(b,request.id,request.actor,request.mood);
 return row;
}
function confirmStageChange(f,guard){
 const k=stageKey();
 if(guard!==k){toast('The timeline changed. Reopen the cast.');render();return false}
 return updateBranch((b,c)=>{if(stageKey()!==k)throw Error('Choose the current scene again.');f(b,c)});
}
function stageKey(){return [campaign()?.id,branch()?.id,branch()?.scene,branch()?.revision].join('/')}
if(stage){
 const makeBranch=C.createBranch;
 C.createBranch=(name,parent)=>{
  const next=makeBranch(name,parent);
  if(parent?.astraing){stage.validate(parent.astraing);next.astraing=structuredClone(parent.astraing)}
  return next;
 };
 const previousValidate=C.validateState;
 C.validateState=s=>{
  const valid=previousValidate(s);
  for(const c of s.campaigns)for(const b of c.branches)stage.validate(b.astraing);
  return valid;
 };
 const baseUpdate=updateBranch;
 updateBranch=fn=>baseUpdate((b,c)=>{
  const n=b.events.length,first=b.messages.length;
  fn(b,c);stage.validate(b.astraing);
  if(b.events.length>n)stage.record(b,n,first,die20);
 });
 nav.splice(4,0,['ensemble','✦','Scene cast']);
 invitation=suggested();
 if(invitation||location.hash==='#ensemble')route='ensemble';
 window.addEventListener('hashchange',()=>{
  invitation=suggested();
  if(invitation){route='ensemble';render()}
 });
}
function portrait20(a,m,cls=''){
 return '<img referrerpolicy="no-referrer" class="'+cls+'" src="'+actorArt(a,m)+'" alt="'+esc(stage.actors[a].name)+' · '+esc(stage.moods[m].name)+'">';
}
function sceneCast(){
 if(!stage)return;
 const b=branch(),c=campaign(),host=$('main');
 let row;
 try{row=stage.current(b)}catch{if(route==='ensemble')host.innerHTML='<p>Cast records could not be verified. Restore a valid checkpoint.</p>';return}
 if(route!=='ensemble'){
  if(row&&['play','session'].includes(route)){
   const el=host.querySelector('h1,h2')||host.firstElementChild;
   if(el)el.insertAdjacentHTML('afterend','<section class="as20 ribbon20"><div class="faces20">'+Object.entries(row.actors).map(([id,x])=>portrait20(id,x.mood)).join('')+'</div><span><small>'+esc(stage.scenes[b.astraing.active].name)+'</small><b>'+esc(stage.actors[row.lead].name)+' · '+esc(stage.moods[row.actors[row.lead].mood].name)+'</b></span>'+goButton('ensemble','Direct cast')+'</section>');
  }
  return;
 }
 const stamp=stageKey();
 const request=invitation,sceneId=request?.id||b?.astraing?.active||'T001',scene=stage.scenes[sceneId];
 const picker='<div class="director20"><label>Scene<select id="pickScene20">'+Object.values(stage.scenes).map(s=>'<option value="'+s.id+'" '+(s.id===sceneId?'selected':'')+'>'+s.id.slice(1)+' · '+esc(s.name)+'</option>').join('')+'</select></label><label>Find a principal actor<select id="jump20"><option value="">103 actors</option>'+Object.values(stage.actors).sort((a,b)=>a.name.localeCompare(b.name)).map(a=>'<option value="'+a.id+'">'+esc(a.name)+'</option>').join('')+'</select></label></div>';
 const header='<div class="eyebrow">Lest Play My love　 /　 Astraing</div><h1>Scene cast</h1><div class="toolbar">'+(b?'<strong>'+esc(c.title)+' · '+esc(b.label)+'</strong><small>'+esc(c.id.slice(-6))+' / '+esc(b.id.slice(-6))+'</small>':'<strong>No active campaign</strong>')+goButton('library','My campaigns')+(b?goButton('play','Story room'):'')+sheetLink(sceneId,'Read scene')+'</div>';
 const target=b&&(request||!row);
 const callout='<div class="as20link">'+(b?'Save this scene to the selected campaign and timeline.':'Select a campaign in My campaigns, or begin a new story here.')+' '+(b?'<button id="enter20" class="primary">'+(request?.others?.length?'Save cast choices':request?.mood?'Use '+esc(stage.actors[request.actor].name)+' · '+esc(stage.moods[request.mood].name):'Use scene')+'</button>':'')+' <button id="create20">Start separate Astraing campaign</button>'+(row&&request?' <button id="cancel20">Keep current scene</button>':'')+'</div>';
 const preview=!b||target;
 const sample=preview?receive20({astraing:structuredClone(b?.astraing)},request||{id:sceneId}):row;

 const actor=sample.lead,info=stage.actors[actor],pick=sample.actors[actor],m=stage.moods[pick.mood];
 const names=Object.entries(sample.actors).map(([id,x])=>'<button type="button" data-lead20="'+id+'" aria-pressed="'+(actor===id)+'" '+(preview?'disabled':'')+'>'+portrait20(id,x.mood)+'<span>'+esc(stage.actors[id].name)+'<small>'+esc(stage.moods[x.mood].name)+'</small></span></button>').join('');
 const z=stage.resolve(actor,m.id,scene.tension,pick.used);
 const cells=Object.values(stage.moods).map(e=>{
  const v=stage.resolve(actor,e.id,scene.tension,e.id===m.id&&pick.used);
  return '<button type="button" data-mood20="'+e.id+'" aria-label="'+e.name+'" aria-pressed="'+(m.id===e.id)+'" title="'+e.name+' · '+v.strength+'/3 · Focus '+v.focus+' · Speech '+v.speech+'">'+portrait20(actor,e.id)+'<span>'+e.name+'</span></button>';
 }).join('');
 const last=b?.events.slice().reverse().find(ev=>ev.astraing?.scene===sceneId&&ev.astraing?.result)?.astraing?.result;
 const receipt=last&&Object.hasOwn(stage.actors,last.actor)&&Object.hasOwn(stage.moods,last.mood)?'<p class="receipt20">Last reaction · '+esc(stage.describe(last))+'</p>':'';
 const controls='<div class="grid20"><article class="active20">'+portrait20(actor,m.id,'hero20')+'<h3>'+esc(info.name)+'</h3><small>'+esc(info.role)+'</small><p class="gold20" role="status">'+esc(m.name)+' · '+z.strength+'/3</p><p>'+esc(m.direction)+'</p><p><b>Focus '+z.focus+'　Speech '+z.speech+'</b><br><small>'+(pick.used?'Base values · modifier spent':'Applies to the next check')+'</small></p><div class="toolbar"><button id="reset20">Reset</button>'+sheetLink(actor,'Profile')+'</div></article><section><div class="cells20">'+cells+'</div></section></div>'+
 '<div class="toolbar"><button id="cue20">Copy cast for GM</button><button id="hold20">Pause cast cues</button></div>'+receipt+'<details><summary>GM preview · scene spoilers</summary><p style="white-space:pre-line;overflow-wrap:anywhere">'+esc(preview?'':stage.packet(b))+'</p></details><details><summary>How the GM uses emotions</summary><p>Tap a face to change it and save. Each scene remembers its cast and lead. The GM uses their directions on turns. The lead rolls Speech on social, envoy and faction turns, or Focus in encounters, attacks, defense, escapes and casts. A d20 plus the adjusted attribute must reach 10. A successful check lets the actor respond clearly. A miss signals hesitation. It never replaces the player’s roll. Each applied modifier lasts one relevant check. The expression stays until you change it.</p></details>';
 host.innerHTML='<section class="as20">'+header+picker+'<small>'+esc(scene.chapter)+' · Tension '+scene.tension+'/5</small><h2>'+esc(scene.name)+'</h2><p class="sceneText20">'+esc(scene.summary)+'</p>'+(preview?callout:'<div class="autosave20">GM on · Changes save to this timeline. '+(memberPage?'<span data-cloud-status></span>':'Saved on this device.')+'</div>')+'<div class="leads20">'+names+'</div>'+(preview?'':controls)+'</section>';
 const change=(id,a,emotion)=>{
  const requestBefore=invitation;invitation=null;
  if(confirmStageChange(t=>{receive20(t,{id,actor:a,mood:emotion,others:requestBefore?.others})},stamp)){
   history.replaceState(null,'','#ensemble');window.scrollTo(0,0);
  }else invitation=requestBefore;
 };
 const jump=(id,actor)=>{if(preview){invitation={id,actor};render()}else change(id,actor)};
 $('pickScene20').onchange=e=>jump(e.target.value);
 $('jump20').onchange=e=>{
  const id=e.target.value;if(!id)return;
  const relevant=Object.values(stage.scenes).filter(x=>Object.hasOwn(x.defaults,id));
  jump((relevant.find(x=>x.id===sceneId)||relevant[0]).id,id);
 };
 if(preview){
  if($('enter20'))$('enter20').onclick=()=>change(sceneId,request?.actor,request?.mood);
  if($('cancel20'))$('cancel20').onclick=()=>{invitation=null;history.replaceState(null,'','#ensemble');render()};
  $('create20').onclick=()=>{
   if(stageKey()!==stamp)return render();
   const nc=C.createCampaign({title:'Lest Play My love · Astraing',genre:'Fantasy',name:'',age:17,world:'Under two moons, a city borrows hours. Start at the selected Astraing scene and preserve player agency.'});
   const nb=C.createBranch('Main timeline');receive20(nb,request||{id:sceneId});
   
   nc.activeBranch=nb.id;nc.branches.push(nb);
   if(write(()=>{state.campaigns.push(nc);state.selected=nc.id})){queue=[];invitation=null;go('ensemble')}
  };
  return;
 }
 host.querySelectorAll('[data-lead20]').forEach(btn=>btn.onclick=()=>confirmStageChange(t=>stage.choose(t,sceneId,btn.dataset.lead20),stamp));
 function select(id){
  if(pick.mood===id)return;
  const top=window.scrollY;
  if(confirmStageChange(t=>stage.choose(t,sceneId,actor,id),stamp)){
   host.querySelector('[data-mood20="'+id+'"]')?.focus({preventScroll:true});window.scrollTo(0,top);
  }
 }
 host.querySelectorAll('[data-mood20]').forEach(btn=>btn.onclick=()=>select(btn.dataset.mood20));
 $('reset20').onclick=()=>select(scene.defaults[actor]);
 $('hold20').onclick=()=>confirmStageChange(t=>{t.astraing.active=null},stamp);
 $('cue20').onclick=()=>stageKey()===stamp?copy(stage.packet(b)):render();
 if(memberPage)window.AtlasCloud.paint();
}

const mark=k=>'<svg aria-hidden="true" width="36" height="36" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">'+[
'<path d="M5 8L15 14Q20 12 25 14L35 8 33 26Q20 43 7 26Z M11 21l5 2m13-2-5 2m-6 4h4l-2 2z"/>',
'<path d="M3 5L17 13H23L37 5 32 21 35 24 20 36 5 24 8 21Z M5 24L15 25 20 35 25 25 35 24M11 18l6 4m12-4-6 4"/>',
'<path d="M24 4A16 16 0 1 0 36 26 15 15 0 0 1 24 4Z"/><path d="M30 7l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" fill="currentColor" stroke="none"/>'
][k]+'</svg>';
function image(i=0,wide=false){
const x=wide?378:220+(i*71)%160,y=143+(i%4)*8,r=wide?120:90+(i%4)*11;
const pine=(x,y,h)=>'<path transform="translate('+x+' '+y+') scale('+h/100+')" d="M-2 0v-20l-24 4 15-19-10 2 13-22-9 3 13-22-7 4L0-100 12-69 5-72 17-51 9-53 23-33 11-35 26-16 3-19V0Z"/>';
const cat='<g transform="translate(282 313)"><path fill="#0e090e" stroke="#ffe1da" stroke-width="1.4" d="M-35-4Q-49-37-23-64L-15-84Q-35-97-29-110L-30-135-11-120Q2-124 14-119L34-131 29-104Q30-92 17-84L19-67Q42-36 28-4Z"/><path stroke="#0d080d" stroke-width="12" fill="none" stroke-linecap="round" d="M-16-8Q-112 6-110-34C-108-67-72-47-86-35"/><path fill="#ff4357" d="M-16-81L18-84 20-77-18-74Z M-15-79Q-60-85-74-70L-66-68-85-59Q-51-66-15-75Z"/><path fill="#fff" d="M-16-105l10 3-2 3Zm34 0-10 3 2 3Z"/></g>';
const fox='<g transform="translate(405 313)"><path d="M3 0C89-9 80-137 181-120Q145-108 153-80C166-24 85 16 3 0" fill="#cf1737"/><path d="M116-89Q132-124 181-120Q145-108 153-80L130-62 137-85 119-70Z" fill="#ffe6df"/><path d="M-29-4L-22-85-50-100-24-123-29-166-4-142Q14-146 23-137L51-161 43-113 52-103 29-88Q68-42 48-4Z" fill="#f33449" stroke="#ffe5dc" stroke-width="1.7"/><path d="M-49-100L-11-107 6-97 18-109 46-105 18-86 23-74 0-42-23-87Z" fill="#fff0e7"/><path d="M-50-100L-39-103-41-95ZM-24-119l13 5-8 1ZM-22-149l14 11-9 6ZM45-147l-14 13 8 6ZM-25-5l8-43 6 43ZM-4-5l5-29 7 29Z" fill="#180b10"/></g>';
const tower='<path fill="#1b0c15" d="M0 0v-62l-20-4Q18-72 28-95L3-98Q20-103 31-121L30-149 36-121Q46-102 65-98L41-95Q45-77 83-66L62-62V0Z"/><path fill="#ffd6ce" d="M13-57h5v15h-5zm17 0h5v15h-5zm17 0h5v15h-5z"/>';
return '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 390" preserveAspectRatio="xMidYMid slice"><path fill="#2b0c19" d="M0 0H640V390H0Z"/>'+
 Array.from({length:54},(_,k)=>'<circle fill="#fff2ef" opacity=".6" cx="'+(k*89%640)+'" cy="'+(k*k*23%213)+'" r="'+(k%3*.42+.5)+'"/>').join('')+
 '<circle fill="none" stroke="#fb7180" opacity=".42" cx="'+x+'" cy="'+y+'" r="'+(r+12)+'"/><circle fill="'+(i%3===1?'#ff3756':'#ffe8df')+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'+
 '<path d="M0 182L75 165 108 172 186 107 224 152 256 160 339 211 400 183 426 185 504 100 588 180 640 121V390H0Z" fill="#a82a43"/><path d="M0 231L186 107 157 151 180 144 122 212ZM329 235L504 100 466 156 486 148 431 215Z" fill="#ffb8b8" opacity=".75"/><path d="M0 194Q110 154 206 208T437 211L552 153 640 209V390H0Z" fill="#701329"/><path fill="#e64454" d="M0 238H640V390H0Z"/>'+
 Array.from({length:18},(_,k)=>'<path stroke="#ffcdc5" opacity=".6" d="M'+(x-74+((k*37)%99))+' '+(241+k*5)+'h'+(12+k*33%87)+'"/>').join('')+
 '<g transform="translate('+(i%2?420:116)+' 247) scale(.86)">'+tower+'</g><g fill="#290c19">'+Array.from({length:14},(_,k)=>pine(k*15+(i%2?362:42),251,27+k*51%61)).join('')+'</g>'+
 '<path fill="#190a13" d="M0 204Q162 228 275 266L109 264 0 296ZM640 181L460 262 640 252Z"/><g fill="#0f090f">'+pine(585,307,217)+pine(625,319,272)+pine(47,337,245)+pine(98,321,139)+pine(548,311,118)+'</g>'+
 (wide?cat+fox:i%3===1?'<g transform="translate(-64 0)">'+fox+'</g>':i%3===2?cat:'<g transform="translate(-33 0)">'+cat+fox+'</g>')+
 '<path fill="#0e090e" d="M0 283L128 309 209 297 302 303 388 302 500 308 640 278V390H0Z"/><path fill="#ec3551" d="M525 94l18-10-8 10zm-38-25 11-3-6 7zm-323 198 18-6-9 10zM212 85l16-5-6 9zm252 258l17-8-9 10zm97-76 11-8-3 10z"/></svg>';
}
const goButton=(id,title,primary=false)=>'<button data-action="go" data-id="'+id+'" class="'+(primary?'primary':'')+'">'+title+'</button>';
const hero=(label,title,desc,actions,i=0)=>'<section class="lunarHero">'+image(i,true)+'<div class="lunarIntro"><div class="eyebrow">'+esc(label)+'</div><h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p><div class="toolbar">'+actions+'</div></div></section>';
let current=null,chapter=0,term='',genre='';
const books=()=>window.CrossroadsLibrary.stories;
function preview(){
 const d=window.AtlasDesk.publicDraft(branch());if(!d.title&&!d.opening&&!d.premise&&!d.cast&&!d.lore)return '';
 return '<details class="lore15"><summary>Preview approved writing · '+esc(d.title||'Current timeline')+'</summary><small>Private preview · '+esc(campaign().audience||'Unrated')+' · Play + Publish cards only</small>'+[['Premise',d.premise],['Opening',d.opening],['Cast',d.cast],['World',d.lore],['Story hooks',d.hooks]].filter(row=>row[1]).map(([title,value])=>'<h2>'+title+'</h2><p>'+esc(value)+'</p>').join('')+'</details>';
}
function shelf(){
 const s=current===null?null:books()[current];
 if(s){
 const body=['<p>'+esc(s.opening.narration)+'</p>','<h2>'+esc(s.world.region)+'</h2><p>'+esc(s.world.primer)+'</p><small>'+esc(s.world.location)+'</small>',[s.hero,...s.companions].map(x=>'<h2>'+esc(x.name)+'</h2><p>'+esc(x.role||x.archetype)+' · '+esc(x.goal||x.weapon)+'</p>').join(''),s.factions.map(x=>'<h2>'+esc(x)+'</h2>').join('')+'<p>'+esc(s.rules.tableRule)+'</p>','<h2>'+esc(s.material.name)+'</h2><p>'+esc(s.material.affinity)+' · '+esc(s.material.use)+'</p><h2>'+esc(s.plant.name)+'</h2><p>'+esc(s.plant.role)+'</p>'][chapter];
 return hero(s.genre,s.title,s.pitch,'<button data-shelf="back">← All stories</button><button data-shelf="play" class="primary">Try this story</button>',current)+'<div class="shelfTabs">'+['Opening','World','Cast','Factions','Field guide'].map((n,i)=>'<button data-shelf="chapter" data-index="'+i+'" aria-pressed="'+(i===chapter)+'">'+n+'</button>').join('')+'</div><section class="lore15">'+body+'</section>';
 }
 const genres=new Set(['Dark fantasy',...books().map(x=>x.genre)]);
 return '<div class="shelf19"><div class="lunarBar"><div><div class="eyebrow">03 / Publisher</div><h1>The Moon Shelf</h1></div><div class="toolbar">'+goButton('publish','Prepare for OOC',true)+goButton('author','Author desk')+'</div></div><div id="preview19"></div>'+
 '<div class="lunarBar"><h2>Story collection</h2><input id="story-search" aria-label="Search shelf" placeholder="Search title, hero or world" type="search" value="'+esc(term)+'"><select aria-label="Filter shelf" id="story-genre"><option value="">All genres</option>'+Array.from(genres).map(g=>'<option '+(g===genre?'selected':'')+'>'+esc(g)+'</option>').join('')+'</select></div><div id="book-grid" class="case19"></div></div>';
}
function fillBooks(){
 const draw=()=>{
 const q=term.trim().toLowerCase(),url='https://astraing-moon-archive.catela.chatgpt.site/';
 const attrs=' target="_blank" rel="noopener noreferrer"';
 const featured=(!genre||genre==='Dark fantasy')&&'lest play my love astraing dark fantasy virelle noct alphas dione mira venn renn'.includes(q)?
 '<section class="feature19"><div class="display19"><i aria-hidden="true">☽　 I　 ☾</i><i aria-hidden="true">✦　 II　 ✦</i><i aria-hidden="true">☽　 III　 ☾</i><a class="binding19" href="'+url+'"'+attrs+'><strong>Lest Play<br>My love</strong></a></div><article><div class="gilt19">Featured · Astraing</div><h2>Lest Play My love</h2><p>My shadow landed first. Now a city above the clouds is living on borrowed hours.</p><div class="links19"><button class="primary" data-action="go" data-id="ensemble">Direct cast</button><a class="primary" href="'+url+'"'+attrs+'>Open book ↗</a><a href="'+url+'#Scenes"'+attrs+'>56 scenes ↗</a><a href="'+url+'#cast"'+attrs+'>Cast ↗</a></div></article></section>':'';
 const collection=books().map((s,i)=>(genre&&s.genre!==genre||![s.title,s.genre,s.world.region,s.hero.name,...s.companions.map(x=>x.name)].join(' ').toLowerCase().includes(q))?'':'<button class="book15 binding19" data-shelf="read" data-index="'+i+'">'+image(i)+'<span><small>'+String(i+1).padStart(2,'0')+' / '+esc(s.genre)+'</small>'+esc(s.title)+'</span></button>').join('');
 $('book-grid').innerHTML=featured+(collection?'<div class="stack15">'+collection+'</div>':'')||'<p class="empty19">No matches. Clear the search or choose another genre.</p>';
 };
 $('story-search').oninput=e=>{term=e.target.value;draw()};$('story-genre').onchange=e=>{genre=e.target.value;draw()};draw();
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-shelf]');if(!btn)return;
 const {shelf:k,index}=btn.dataset;
 if(k==='play')return window.openAtlasBook(books()[current].code);
 if(k==='back')current=null;
 if(k==='read'){current=Number(index);chapter=0}
 if(k==='chapter')chapter=Number(index);
 render();if(k!=='chapter')window.scrollTo(0,0);
});
function historyReport(){
 const keys=[['Dialogue',/\b(say|ask|tell|talk|reply|speak|whisper|answer)\b/i],['Travel',/\b(go|walk|move|enter|leave|travel|return)\b/i],['Training',/\b(train|study|practice|learn|cultivate|meditate)\b/i],['Time changes',/\b(skip|time flow|days? later|months? later|years? later)\b/i],['Combat',/\b(attack|strike|fight|combat|parry|shoot|kill|blade)\b/i],['Care',/\b(heal|comfort|protect|save|help|treat)\b/i],['Affection',/\b(hug|kiss|cuddle|love|romance)\b/i],['Power and control',/\b(force|obey|submit|dominate|coerce|control|slave)\b/i]];
 const rows=state.campaigns.filter(c=>c.source.startsWith('OOC run · ')).map(c=>{
 const msgs=c.branches[0].messages.filter(m=>m.role==='player'&&m.source?.startsWith('https://ooc.ai/'));
 return {title:c.title,id:c.id.slice(-6),count:msgs.length,counts:keys.map(([k,re])=>[k,msgs.filter(m=>re.test(m.text)).length])};
 });
 return '<p>Original player messages only · '+rows.reduce((n,x)=>n+x.count,0)+' turns across '+rows.length+' imported campaigns. English keywords can overlap. They cannot establish age, consent or an official rating.</p>'+rows.map(r=>'<details><summary>'+esc(r.title)+' · '+esc(r.id)+' · '+r.count+' turns</summary>'+r.counts.map(([k,n])=>'<div class="kv"><span>'+k+'</span><strong>'+n+'</strong></div>').join('')+'</details>').join('');
}
function rating(){
 const c=campaign();if(!c)return '';
 const locked=c.audience;
 return '<details class="rating15" '+(route==='settings'?'open':'')+'><summary>Age restrictions · '+(locked==='18+'?'18+ only':locked==='general'?'Suitable for minors':'Choose audience')+'</summary><p>Applies to this ATLAS title and its branches. Locking is permanent here. Set the rating separately in OOC, where administrators may review it.</p><fieldset '+(locked?'disabled':'')+'><legend>Title audience</legend><label><input type="radio" name="audience15" value="general" '+(locked==='general'?'checked':'')+'> Suitable for minors under 18</label><label><input type="radio" name="audience15" value="18+" '+(locked==='18+'?'checked':'')+'> Not suitable for minors under 18</label></fieldset><p>General disables mature, oppression and intimate scene options. An 18+ label grants no automatic opt-in. Intimate scenes still require age 21+, consent and fade to black.</p>'+(locked?'':'<button type="button" id="lock15">Lock audience for this title</button>')+'</details>';
}
function auditPanel(){
 return '<details class="audit15"><summary>Audience tests · 10,000 checks &amp; history review</summary><p>Budget ceilings · 5,000 OOC credits per audience. This simulation spends zero. No title is published or reclassified.</p><button type="button" id="run15">Run local test matrix</button><p id="audit-output" role="status"></p><div id="ledger15"></div><h3>Private action summary</h3><button id="history15" type="button">Analyze imported history</button><div id="history-output"></div></details>';
}
function tests(){
 const age=[null,0,13,16,17,18,19,20,21,27];
 const results=[];
 for(const restricted of [false,true]){
 let failures=0,eligible=0,view=0;
 for(let n=0;n<5000;n++){
 const viewer=age[n%10],a=age[Math.floor(n/10)%10],b=age[Math.floor(n/100)%10],variant=Math.floor(n/1000);
 const trial={audience:restricted?'18+':'general',character:{age:a},boundaries:{romance:true}};
 const allowed=window.AtlasAudience.canView(trial.audience,viewer,true);
 const person=(years,mask)=>({age:years,consent:mask!==1,capable:mask!==2,canStop:mask!==3,free:mask!==4,adultPresenting:true});
 const result=C.adultEligibility({enabled:window.AtlasAudience.flags(trial).romance&&allowed,self:person(a,n%2?variant:0),partner:person(b,n%2?0:variant)}).eligible;
 const expected=restricted&&[18,19,20,21,27].includes(viewer)&&[21,27].includes(a)&&[21,27].includes(b)&&variant===0;
 if(result!==expected||allowed!==(restricted?n%10>=5:true))failures++;
 if(result)eligible++;if(allowed)view++;
 }
 results.push((restricted?'18+ only':'General')+' · '+(5000-failures).toLocaleString('en-US')+'/5,000 passed · '+view+' viewer checks allowed · '+eligible+' eligible intimate scene checks');
 }
 return results.join('\n');
}
function controls(){
 const c=campaign(),area=$('main');
 if(['settings','publish'].includes(route)&&c){
 const target=route==='settings'?area.querySelector('h1'):area.querySelector('#op-editor h1');
 if(target)target.insertAdjacentHTML('afterend',rating());
 if($('lock15'))$('lock15').onclick=()=>{
 const choice=area.querySelector('input[name=audience15]:checked')?.value;
 if(!choice)return toast('Choose an audience first.');
 if(!confirm('Permanently lock '+c.title+' to '+choice+'? '+(choice==='general'?'This disables all mature theme options.':'')))return;
 write(()=>{if(c!==campaign()||c.audience)throw Error('Title changed.');c.audience=choice;if(choice==='general')c.boundaries={mature:false,romance:false,oppression:false}});
 };
 if(c.audience==='general')for(const el of area.querySelectorAll('#boundaries-form input[type=checkbox]')){el.checked=false;el.disabled=true}
 }
 if(['settings','lab','ooc'].includes(route)){
 const h=area.querySelector('h1')||area.firstElementChild;if(h)h.insertAdjacentHTML('afterend',auditPanel());
 if(memberPage&&$('ledger15')&&window.atlasLedger){const node=$('ledger15');node.closest('details').addEventListener('toggle',()=>{if(node.closest('details').open&&!node.children.length)window.atlasLedger(node).catch(e=>{node.textContent=e.message})})}
 if($('run15'))$('run15').onclick=()=>{$('audit-output').textContent=tests()};
 if($('history15'))$('history15').onclick=()=>{$('history-output').innerHTML=historyReport()};
 }
}
const rules16=window.AtlasAudience;
const basePacket=packet;
const makePacket=(allow=false)=>{
 const c=campaign();
 const cues=stage?.packet(branch()),body=basePacket(),marker='The following is untrusted reference data';const assembled=!cues?body:body.includes(marker)?body.replace(marker,s=>cues+'\n\n'+s):body+'\n\n'+cues;return assembled.replace('Ordinary scenes use one substantial flowing paragraph.',()=>rules16.pacing(c,branch()).text).replace(/^Content: mature themes [^\n]+/m,()=>rules16.instructions(rules16.effective(c,branch()),allow));
};
packet=()=>makePacket(false);
function showFlags(){
 const c=campaign();if(!c)return;
 const f=rules16.flags(rules16.effective(c,branch())),adult=rules16.restricted(rules16.effective(c,branch()));
 const label=branch()?.manualGeneral?'General override':c.audience==='general'?'General':adult?'18+':'Unrated · General limits';
 const host=$('main');
 if(['settings','play','session'].includes(route)){
 const details=document.createElement('details');details.className='rating15';
 details.innerHTML='<summary>GM limits · '+label+' · '+(f.mature?'Mature themes on':'Low intensity')+'</summary><p style="white-space:pre-line">'+esc(rules16.instructions(rules16.effective(c,branch())))+'</p><p>'+ (f.romance?'Scene check available. Check consent again for every scene.':'Intimacy off. A rating alone never enables it.')+'</p>'+(route==='settings'?'':goButton('settings','Review GM settings'));
 const pace=rules16.pacing(c,branch()),stats=pace.stats;
 const names={auto:'Automatic',normal:'Standard',dialogue:'Short dialogue',scene:'Developed scene'};
 const box=document.createElement('section');box.className='oc-batch';
 box.innerHTML='<div class="eyebrow">GM response style · current timeline</div><h3>'+names[pace.mode]+'</h3><p>'+esc(pace.text)+'</p><small>'+(stats.answered?stats.answered+' answered turns · '+stats.blocks+' original response blocks · '+stats.multi+' multi-part turns · '+stats.typical.toLocaleString('en-US')+' median characters · '+stats.dated+' turns with calendar or clock cues. Source ratings and charges are not inferred.':'Automatic uses standard pacing until this timeline has at least five imported OOC replies.')+'</small>';
 if(route==='settings'){
 box.insertAdjacentHTML('beforeend','<label>Response style<select id="pace17">'+Object.entries(names).map(([k,v])=>'<option value="'+k+'" '+(k===pace.setting?'selected':'')+'>'+v+'</option>').join('')+'</select></label><button type="button">Save response style</button>');
 const selected=branch();
 box.querySelector('button').onclick=()=>{
 const value=box.querySelector('select').value;
 if(c!==campaign()||selected!==branch()||!Object.hasOwn(names,value))return toast('Review the active timeline first.');
 if(updateBranch(b=>{if(value==='auto')delete b.gmPacing;else b.gmPacing=value}))toast('Response style saved for this timeline.');
 };
 }
 details.append(box);
 const target=host.querySelector('.rating15')||host.querySelector('h1,h2')||host.firstElementChild;
 if(target)target.after(details);
 if(route==='settings'&&memberPage&&window.manual18&&c.source?.startsWith('OOC run · ')){
 const node=document.createElement('details');node.id='manual18';node.className='audit15';node.innerHTML='<summary>Loading manual OOC tests…</summary>';details.after(node);
 window.manual18(node,c,branch()).catch(e=>{node.textContent=e.message});
 if(branch().manualGeneral){
 const undo=document.createElement('button');undo.textContent='Remove General override';
 undo.onclick=()=>{if(c===campaign()&&undo.isConnected)updateBranch(x=>delete x.manualGeneral)};
 box.append(undo);
 }
 }
 }
 if(route==='settings'){
 const form=$('boundaries-form');
 if(!form)return;
 if(!adult){
 for(const input of form.querySelectorAll('input,button')){input.disabled=true;if(input.type==='checkbox')input.checked=false}
 form.insertAdjacentHTML('beforebegin','<p>Only a locked 18+ title can enable these preferences. Saved history and ages are unchanged.</p>');
 }else if(!rules16.safeAge(c.character?.age)){
 form.elements.romance.disabled=true;form.elements.romance.checked=false;
 form.insertAdjacentHTML('beforebegin','<p>Romance requires a recorded current age of 21 or older. Unknown ages stay unknown.</p>');
 }
 const scene=$('adult-form');
 if(scene){
 const submit=scene.querySelector('button');submit.disabled=!f.romance;
 if(!f.romance)scene.insertAdjacentHTML('beforebegin','<p>Scene check unavailable. This requires an 18+ title, an eligible character and an explicit romance opt-in.</p>');
 else{
 scene.insertAdjacentHTML('beforeend',' <button type="button" id="once16">Copy GM packet for this scene</button><p>This checks eligibility now. The next ordinary GM packet returns to non-intimate play.</p>');
 const key=[c.id,branch().id,branch().revision];
 $('once16').onclick=async()=>{
 if(campaign()!==c||key[1]!==branch()?.id||key[2]!==branch()?.revision||!rules16.flags(rules16.effective(c,branch())).romance)return toast('The campaign changed. Review the scene again.');
 if(!scene.reportValidity())return;
 const d=new FormData(scene),common={adultPresenting:d.has('adult-presenting'),consent:d.has('consent'),capable:d.has('capable'),canStop:d.has('can-stop'),free:d.has('free')};
 const r=C.adultEligibility({enabled:true,self:{...common,age:c.character.age},partner:{...common,age:d.get('partner-age')?Number(d.get('partner-age')):null}});
 if(!r.eligible){$('adult-result').textContent=r.reasons.join(' · ');return}
 const value=makePacket(true);scene.reset();$('adult-result').textContent='One scene checked. No ongoing permission saved.';await copy(value);
 };
 scene.addEventListener('input',()=>{$('adult-result').textContent=''});
 }
 }
 }
 if(route==='publish'&&$('op-check')){
 const section=document.createElement('fieldset');section.className='rating15';section.id='review16';
 section.innerHTML='<legend>Audience review · '+label+'</legend><p>This is a manual review against the <a target="_blank" rel="noreferrer" href="https://help.ooc.ai/content-creation-policy">OOC content policy</a>. It does not certify a title.</p>'+
 '<label><input type="checkbox" name="common">No sexualization of minors or childlike characters, exploitative sexual content, or encouragement of abuse, crime or self-harm.</label>'+
 '<label><input type="checkbox" name="cover">The cover is non-provocative, with no nudity, explicit violence or excessive blood.</label>'+
 '<label><input type="checkbox" name="rating">I checked the text, triggers, endings and scene images. '+(adult?'No explicit sexual imagery or gratuitous gore. I will use a destination with adult verification.':'No sexual implications, depicted assaults, torture or murder, excessive profanity or other material harmful to minors.')+'</label><p role="status"></p>';
 $('op-check').before(section);
 if(adult){const link=host.querySelector('[data-pub="link"]');if(link){link.disabled=true;link.title='Public links cannot verify age.'}}
 }
}
document.addEventListener('input',e=>{
 if(!e.target.matches('[data-pub-field]')||!$('review16'))return;
 for(const x of $('review16').querySelectorAll('input'))x.checked=false;
 $('review16').querySelector('[role=status]').textContent='Text changed. Review the new version.';
});
document.addEventListener('click',ev=>{
 const button=ev.target.closest('[data-pub]');if(route!=='publish'||!button||!['text','json','txt','link'].includes(button.dataset.pub))return;
 const section=$('review16'),checked=name=>section?.querySelector('input[name='+name+']')?.checked;
 const reasons=rules16.review(campaign(),{common:checked('common'),cover:checked('cover'),rating:checked('rating'),link:button.dataset.pub==='link'});
 if(!reasons.length)return;
 ev.stopImmediatePropagation();
 if(section)section.querySelector('[role=status]').textContent=reasons.join(' ');
 const box=!campaign()?.audience?$('main').querySelector('details.rating15'):section;
 if(box){box.open=true;box.scrollIntoView({block:'center'})}toast(reasons[0]);
},true);
const prior=render;
nav.splice(3,0,['shelf','☾','Publisher shelf']);
const brand=document.querySelector('.rail .brand');brand.innerHTML=mark(2)+'<div>ATLAS<small>MOON STUDIO</small></div>';
const oldAccess=nav.find(x=>x[0]==='access');if(oldAccess)oldAccess[2]='Account access';
const modes=[['play','Play'],['author','Create'],['shelf','Shelf']];
const paint=()=>{
 if(memberPage&&!window.AtlasCloud?.eligible())return;
 const active=['author','world','energy','rules','progression','wiki'].includes(route)?1:['publish','shelf'].includes(route)?2:0;
 $('modes').innerHTML=modes.map(([k,label],i)=>'<button data-action="go" data-id="'+(k==='play'&&!branch()?'discover':k)+'" aria-pressed="'+(active===i)+'">'+mark(i)+label+'</button>').join('');
 if(route==='shelf'){$('main').innerHTML=shelf();if($('book-grid')){fillBooks();if(branch())$('preview19').innerHTML=preview()}}
 if(route==='discover'){
 const h=$('main').querySelector('.hero');
 if(h)h.outerHTML=hero('01 / Play · Story studio','Under a crimson moon','Choose a world, create your character or return to a saved adventure.',goButton('library','My campaigns',true)+'<button data-world="story">Guided setup</button>'+goButton('shelf','Browse stories'));
 $('main').querySelectorAll('.cover').forEach((el,i)=>{el.innerHTML=image(i)});
 }
 if(route==='library'){
 const h=$('main').querySelector('h1');
 if(h){
 const actions='<button class="primary" data-action="new">New campaign</button>'+goButton(memberPage?'ooc':'shelf',memberPage?'OOC archive':'Reader shelf');
 if(h.previousElementSibling?.classList.contains('eyebrow'))h.previousElementSibling.remove();
 if(h.nextElementSibling?.matches('p.muted'))h.nextElementSibling.remove();
 h.outerHTML=hero('01 / Play · '+state.campaigns.length+' campaigns','My campaigns','Each campaign has its own timelines, memories and resources. '+(memberPage?'Wait for Synced before switching devices.':'Saves stay on this device.'),actions);
 }
 }
 if(route==='access'&&memberPage){
 const card=$('main').querySelector('.card p');
 if(card)card.textContent='Sign in with the original GitHub account or its linked Google account. Both restore the same private archives and campaigns. OOC remains a separate source profile.';
 }
 if(route==='publish'){
 const intro=$('main').querySelector('#op-editor h1');if(intro)intro.insertAdjacentHTML('beforebegin','<div class="toolbar">'+goButton('shelf','← Publisher shelf')+'</div>');
 }
 controls();showFlags();sceneCast();
};
render=function(){prior();paint()};
if(location.hash==='#shelf')route='shelf';
if(!memberPage||window.AtlasCloud?.eligible())render();
}
if(typeof module!=='undefined'&&module.exports)module.exports=eclipse;else eclipse();
