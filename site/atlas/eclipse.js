/* Shared member and public edition. Only approved public author fields reach the reader. */
function eclipse(){
'use strict';
if(window.__lunar)return;window.__lunar=true;
const css=document.createElement('style');
css.textContent=`.bell6{margin:22px auto 70px;max-width:1160px;color:#f9e5cd;font:17px/1.48 Georgia,serif}.turn6{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:14px 0}.bell6 .turn6>select{flex:1;min-width:115px;width:0}.bell6 select,.bell6 button,.bell6 input{max-width:100%;width:auto;font:600 14px system-ui;cursor:pointer;min-height:42px;color:#ffedda;background:#381424;border:1px solid #96654d;padding:9px;border-radius:7px}.bell6 button:hover{background:#80233d}.spread6{display:grid;grid-template-columns:1.25fr 1fr;box-shadow:0 6px #80573f,0 9px #261016,0 12px #644132,0 24px 38px #0008;border:5px solid #572437;border-radius:16px;overflow:hidden}.spread6>div{min-width:0;background:linear-gradient(90deg,#302129,#20161c 92%,#10090d);padding:clamp(18px,3vw,44px)}.spread6>div+div{background:linear-gradient(90deg,#0e090d,#25181e 8%,#301e24)}.bell6 .plate6{width:100%;height:auto;display:block;border:1px solid #996942}.bell6 h2{font:normal clamp(30px,4vw,55px)/1.05 Georgia;color:#fff3df;margin:20px 0}.bell6 small,.bell6 summary{color:#f5bb8b;font:600 12px/1.6 system-ui;letter-spacing:.07em}.bell6 summary{cursor:pointer}.bell6 p{color:#efdbca;margin:10px 0 16px}.bell6 .prose6{font:20px/1.6 Georgia}.prose6:first-letter{font-size:2em;color:#ffb493}.actor6{display:flex;align-items:center;gap:14px;margin:16px 0 8px;font:14px/1.6 system-ui}.actor6 img{width:clamp(74px,9vw,105px);height:133px;object-fit:cover;object-position:top;border-radius:48% 48% 5px 5px;border:1px solid #cca47d}.actor6 b{font:21px Georgia;color:#fff1df}.bell6 pre{white-space:pre-wrap;overflow-wrap:anywhere;font:14px/1.6 system-ui}.bell6 label{display:block;margin-top:16px}.bell6 input{vertical-align:middle;accent-color:#f48e96}.bell6 details{background:none;padding:0;border:none}.bell6 .turn6 button{width:auto}
@media(max-width:780px){.spread6{display:block}.spread6>div+div{border-top:2px solid #855;background:#25181e}.bell6 .turn6{gap:5px}.bell6 .turn6 button{padding:8px;font-size:13px}}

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
'use strict';
const bellClamp=(v,max=10,min=0)=>Math.min(max,Math.max(min,v));
function bellScore(a,e,tension){
 const sensitivity=['Fear','Conflict'].includes(e.sub)?10-a.courage:a.empathy;
 const shift=Math.floor((tension+sensitivity-a.composure)/6),strength=bellClamp(e.intensity+shift,3,1);
 const focus=bellClamp(a.attributes.focus+(strength>1?e.focusMod:0));
 const speech=bellClamp(a.attributes.speech+(strength>1?e.speechMod:0));
 return {strength,focus,speech,sensitivity,shift};
}
function bellReader(host,book,initial,state,save,go,url,mode){
 const scenes=book.scenes,idx=scenes.findIndex(s=>s.id===initial),s=scenes[Math.max(0,idx)];
 const esc6=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const getE=id=>book.emotions.find(x=>x.id===id)
 const line=state[s.id]||{},beat=Object.hasOwn(s.beats,line.beat)?line.beat:'opening',t=line.t??4;
 const actors=s.cast.map((id,i)=>{
 const a=book.actors[id],e=getE(line.moods?.[i])||getE(s.beats[beat][i]);
 const z=bellScore(a,e,t),face=id.startsWith('K')?url+'faces/'+id+'/'+e.id+'.webp':a.image;
 return {a,e,z,face}
 })
 const action=(key,label)=>'<button type="button" data-bell="'+key+'">'+label+'</button>'
 const button=(i,label)=>action(scenes[(i+20)%20].id,label)
 const packet=[book.title+' · 18+ · '+s.id+' · '+s.title+' · '+s.setting,book.scope,book.gm,'First person as '+actors[0].a.name+'. Current beat '+beat+'. '+(beat==='opening'?'Pause for a choice.':beat==='mutualYes'?'Fade to the next morning.':'End here.'),s[beat],'!['+s.title+']('+s.image+')',...actors.map(({a,e,z,face})=>[a.id,a.name,a.age+' years','Level '+a.level,'Max HP '+a.hpMax,'Max EU '+a.euMax,e.id,e.name,z.strength+'/3',e.direction,'Focus '+z.focus+' Speech '+z.speech,face].join(' · '))].join('\n')
 host.innerHTML='<div class="bell6"><div class="turn6">'+button(idx-1,'← Prev')+'<select aria-label="Scene">'+scenes.map(x=>'<option value="'+x.id+'" '+(s===x?'selected':'')+'>'+x.id.slice(2)+'　'+esc6(x.title)+'</option>').join('')+'</select>'+button(idx+1,'Next →')+'</div><div class="spread6"><div><small>☾　 AFTER THE LAST BELL　 /　 18+</small><h2>'+esc6(s.title)+'</h2><a target="_blank" rel="noopener noreferrer" href="'+s.image+'"><img class="plate6" alt="'+esc6(s.setting)+'" src="'+s.image.replace(url,mode==="public"?"":url)+'"></a><p>'+esc6(s.setting)+'　·　'+s.id+' / 20</p><small>'+esc6(actors[0].a.name)+'　 /　 '+beat.toUpperCase()+'</small><p class="prose6">'+esc6(s[beat])+'</p><div class="turn6">'+(beat==='opening'?action('mutualYes','Both freely agree')+action('stop','Stop here'):beat==='mutualYes'?action('after','Afterwards')+action('stop','Stop here'):action('opening','Read again'))+'</div></div><div><small>✦　CAST & EMOTIONS　 /　 '+(mode==='public'?'PREVIEW':'TIMELINE')+'</small>'+
 actors.map(({a,e,z,face},i)=>'<div class="actor6"><a href="'+url+'#'+a.id+'" target="_blank" rel="noopener noreferrer"><img alt="'+esc6(a.name)+'" src="'+face.replace(url,mode==="public"?"":url)+'"></a><div><b>'+esc6(a.name)+' ↗</b><br>'+esc6(a.role)+' · '+a.age+' yrs<br>Lv '+a.level+' · Max HP '+a.hpMax+' / EU '+a.euMax+'<br><select data-actor="'+i+'" aria-label="'+esc6(a.name)+' emotion">'+book.emotions.map(m=>'<option value="'+m.id+'" '+(m===e?'selected':'')+'>'+m.name+'</option>').join('')+'</select> '+z.strength+'/3</div></div><small>Focus '+z.focus+'　 Speech '+z.speech+'</small><p>'+esc6(e.direction)+'</p><details><summary>Skills & talents</summary>'+a.skills.map(v=>'<p><b>'+esc6(v.name)+'</b> · '+v.cost+' EU<br>'+esc6(v.effect)+'</p>').join('')+a.talents.map(v=>esc6(v.name||v)).join(' · ')+'</details>').join('')+
 '<label>Scene tension　'+t+'/10 <input type="range" min="0" max="10" value="'+t+'"></label><div class="turn6">'+action('auto','Auto emotions')+action('packet','Copy GM turn')+'</div><details><summary>GM text & image links</summary><pre>'+esc6(packet)+'</pre></details><p>'+(mode==='public'?'Preview only. No campaign changes.':'Choices save to this branch only.')+' NPC interlude only.</p>'+action('exit','Close volume')+'</div></div></div>'
 const el=host.querySelector('.bell6')
 el.querySelector('select').onchange=e=>go(e.target.value)
 el.querySelectorAll('[data-actor]').forEach(sel=>sel.onchange=()=>{const moods=actors.map(x=>x.e.id);moods[+sel.dataset.actor]=sel.value;save(s.id,{beat,t,moods})})
 el.querySelector('input').onchange=e=>save(s.id,{...line,beat,t:Number(e.target.value)})
 el.onclick=async e=>{
 let k=e.target.dataset.bell;if(!k)return
 if(k==='packet'){try{await navigator.clipboard.writeText(packet);e.target.textContent='Copied'}catch{el.querySelector('pre').parentNode.open=true}return}
 if(k==='exit'||scenes.some(x=>x.id===k))return go(k)
 if(k==='auto'||Object.hasOwn(s.beats,k))save(s.id,{beat:k==='auto'?beat:k,t})
 }
}

const bellData={"title":"After the Last Bell","rating":"18+","scope":"Separate adult NPC side stories. No player character or substitutions. Never merge into the adventure.","gm":"Use only the named adults. Read opening and pause. On refusal or uncertainty read stop and end. Only with mutual consent use mutualYes then after. Never roll for consent.","scenes":[{"id":"AB01","title":"The bell between us","category":"Bedroom","townsfolk":false,"cast":["K001","K021"],"narrator":"K001","setting":"Tower flat","pose":"Seated astride, face to face","opening":"Darin gets exactly three notes into the tune before I put a finger to his mouth. “If you sing the fourth, I’ll spend all night trying to fix it.” He kisses the nick on my knuckle. “What would you like me to do instead?”","stop":"I ask for a little space. We part with a smile and no promises.","mutualYes":"“Stay. I want you.” He says he wants me too. I settle across his lap against the headboard, his hands warm at my back. We make love to the uneven beat of the escapement. For once I let a missed stroke go by.","after":"Over breakfast he taps the tune in five. The tower has been striking it in four.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene01.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB01","beats":{"opening":["E003","E008"],"mutualYes":["E033","E005"],"after":["E008","E007"],"stop":["E001","E007"]}},{"id":"AB02","title":"Blue glass","category":"Bedroom","townsfolk":false,"cast":["K002","K023"],"narrator":"K002","setting":"Captain’s cabin","pose":"Side by side, facing each other","opening":"Voss sets the last vial in a drawer. “We could buy another hour.” I turn the little brass key. I’ve spent too many evenings counting what an hour costs. “I’d rather have this one with you.”","stop":"We settle for tea and a good story. Neither of us asks for more.","mutualYes":"“So would I.” The swell rolls us together on my narrow bunk. I hook a leg over his hip and we kiss until the glass stops clinking. When we make love I keep my eyes open. I want to remember the way he smiles when the ship leans.","after":"We wake to a blue light under the drawer. Neither of us winds the clock.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene02.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB02","beats":{"opening":["E001","E006"],"mutualYes":["E002","E033"],"after":["E024","E001"],"stop":["E001","E007"]}},{"id":"AB03","title":"In my own hand","category":"Bedroom","townsfolk":false,"cast":["K003","K011"],"narrator":"K003","setting":"Rooms above the bindery","pose":"Reclined against pillows, partner leaning over","opening":"Ravel brings me the paper showing he has stepped away from my case. I read it twice. “You understand I still won’t give you that ledger?” He smiles. “Lin, I was hoping you’d give me a little room on the bed.”","stop":"We stop here. I take a quiet moment before deciding what comes next.","mutualYes":"I move over and invite him to kiss me. “Further?” he asks against my cheek. “Yes.” I lie back on a slope of pillows and he leans close, braced on his arms. Our first time together is slow and a little clumsy. His sleeve stays caught on the bedpost until we both start laughing.","after":"I write the date in my own journal. For once there is no second copy.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene03.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB03","beats":{"opening":["E002","E034"],"mutualYes":["E031","E016"],"after":["E031","E002"],"stop":["E001","E007"]}},{"id":"AB04","title":"A remedy for cold feet","category":"Bedroom","townsfolk":false,"cast":["K004","K007"],"narrator":"K004","setting":"Herbalist’s attic","pose":"Under the quilt, back against chest","opening":"Renn has washed his hair with my most expensive tea. I know before he admits it because the entire room smells of pears. “You said the green tin.” I hold up the other green tin. He groans into the quilt.","stop":"We agree to sleep. I close my eyes, grateful for the quiet.","mutualYes":"I climb in beside him and draw his arm around my waist. “Still want me close?” he asks. I turn for a kiss. “Closer.” We make love curled together under the quilt, his cold feet carefully tucked away from mine. Halfway through, I go looking for them.","after":"At sunrise he labels both tins in charcoal. I find a third marked For emergencies of the heart.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene04.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB04","beats":{"opening":["E003","E034"],"mutualYes":["E033","E005"],"after":["E004","E024"],"stop":["E001","E007"]}},{"id":"AB05","title":"The unwritten hour","category":"Bedroom","townsfolk":false,"cast":["K005","K019"],"narrator":"K005","setting":"Courier lodge","pose":"Upright on both knees, chest to chest","opening":"Tir shuts the sunrise case. “Tell me how tonight ends.” I slip the silver oracle band off my brow. I have seen a hundred versions of this room. In none of them did I have the nerve to ask him first. “Would you like to stay with me?”","stop":"I ask for a little space. We part with a smile and no promises.","mutualYes":"“Very much.” We meet on our knees in the middle of the bed. He asks me to leave the future alone and I promise him tonight. When we make love, the small, surprised sound of his laugh is a thing I have never heard in any vision.","after":"We agree to meet again without consulting the sky.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene05.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB05","beats":{"opening":["E024","E017"],"mutualYes":["E002","E033"],"after":["E005","E007"],"stop":["E001","E007"]}},{"id":"AB06","title":"Soundings","category":"Bedroom","townsfolk":false,"cast":["K013","K008"],"narrator":"K013","setting":"Harbor guest room","pose":"At the foot of the bed, seated and standing","opening":"The silver earring whispers a diver’s name just as Jori kisses me. I pull away. He waits while I seal it in the padded case. “What did you hear?” he asks. “Someone who can wait until morning. Can we start again?”","stop":"We settle for tea and a good story. Neither of us asks for more.","mutualYes":"He says yes and offers me both hands. I sit at the foot of the bed and draw him between my knees. He bends to kiss me, slowly this time. We make love there, the soles of his feet firm on the boards while the tide climbs the stairs below.","after":"He remembers the name too. We mark the wreck on his chart together.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene06.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB06","beats":{"opening":["E033","E006"],"mutualYes":["E031","E016"],"after":["E008","E001"],"stop":["E001","E007"]}},{"id":"AB07","title":"The price of a pear","category":"Bedroom","townsfolk":false,"cast":["K014","K020"],"narrator":"K014","setting":"Orchard house","pose":"Reversed lap embrace, both seated","opening":"Olin hands me a pear with a tiny paper toll ticket stuck to the stem. I turn it over. On the back he has written Dinner, if you wish. “You’re a little late,” I tell him. “We’ve had dinner.”","stop":"We stop here. I take a quiet moment before deciding what comes next.","mutualYes":"“Then may I stay?” I kiss him and tell him exactly how much I want him to. I settle into his lap with my back to his chest and guide his arms around me. We make love facing the open shutters, the orchard ours alone beneath a wash of moonlight.","after":"He leaves the ticket on my pillow. Under Dinner I write Again.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene07.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB07","beats":{"opening":["E003","E002"],"mutualYes":["E033","E005"],"after":["E024","E002"],"stop":["E001","E007"]}},{"id":"AB08","title":"North by lamplight","category":"Bedroom","townsfolk":false,"cast":["K016","K022"],"narrator":"K016","setting":"Surveyor’s loft","pose":"On one side, partner kneeling alongside","opening":"Koro is trying to find north in the freckles on my shoulder. I tell him he’s a disgrace to his profession. He gets a laugh out of me, the first since my watch partner went missing. Then I feel guilty for it.","stop":"We leave the lamp burning and talk until the street falls quiet.","mutualYes":"“We can just sleep,” he says. I take a moment to think. “I want to make love to you.” He kisses my palm. “I’d like that.” I rest on my side as he kneels beside me. Every time I reach for him he comes a little closer, until my hand is quiet.","after":"Before we sleep I tell him my friend’s name. He asks what she was like.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene08.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB08","beats":{"opening":["E016","E033"],"mutualYes":["E002","E033"],"after":["E031","E024"],"stop":["E001","E007"]}},{"id":"AB09","title":"Room thirteen","category":"Bedroom","townsfolk":false,"cast":["K006","K012"],"narrator":"K006","setting":"The inn’s best room","pose":"Reclining together, one across the other’s chest","opening":"Osric brings up the extra pillows without being asked. Thirty years ago we spent our wedding night downstairs because the roof leaked. Tonight I have rented the best room to myself. “Does the landlady allow guests?” he asks.","stop":"We agree to sleep. I close my eyes, grateful for the quiet.","mutualYes":"“One. If he’s willing.” He hangs up his coat. I stretch diagonally across him, cheek against his chest, and feel his answer in the deep rumble of his laugh. We take our time making love, stopping once to rescue my hair from a button. Above us the roof holds.","after":"I give him the room key to keep. He already has the old one.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene09.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB09","beats":{"opening":["E002","E003"],"mutualYes":["E031","E016"],"after":["E004","E007"],"stop":["E001","E007"]}},{"id":"AB10","title":"The early loaf","category":"Bedroom","townsfolk":true,"cast":["N001CF","N002CM"],"narrator":"N001CF","setting":"Baker’s spare room","pose":"Cross-legged embrace at the center of the bed","opening":"Asa puts a misshapen loaf on my coverlet. “First one I made without your help.” I break it open. There’s a great hollow in the middle. “Room for improvement,” I say, and he falls back laughing.","stop":"We settle for tea and a good story. Neither of us asks for more.","mutualYes":"I ask if he wants to spend the night. He sits up, quite serious, and says yes. We sit cross-legged with our knees overlapping and trade buttery kisses. By the time we make love, the loaf is on the windowsill and the crumbs are absolutely everywhere.","after":"I wake to find him shaking the sheets out the window while the sparrows wait below.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene10.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB10","beats":{"opening":["E035","E003"],"mutualYes":["E033","E005"],"after":["E005","E001"],"stop":["E001","E007"]}},{"id":"AB11","title":"The fourth note","category":"Elsewhere","townsfolk":false,"cast":["K001","K021"],"narrator":"K001","setting":"Locked bell garden","pose":"Standing embrace against a stone arch","opening":"I brought Darin here to hear the bell without the gears. The fourth note comes clear across the grass. He closes his eyes. “It’s somebody answering,” he says. For ten minutes we wait. The garden stays quiet.","stop":"We stop here. I take a quiet moment before deciding what comes next.","mutualYes":"“Can I kiss you now?” he asks. I say yes, then ask for more. He grins and draws me beneath the arch. We make love standing against the sun-warmed stone, my arms around his shoulders. This time I hear the answer too.","after":"It comes from below the garden. I mark the stone with a smear of grease.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene11.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB11","beats":{"opening":["E006","E033"],"mutualYes":["E002","E033"],"after":["E008","E002"],"stop":["E001","E007"]}},{"id":"AB12","title":"A minute of our own","category":"Elsewhere","townsfolk":false,"cast":["K002","K023"],"narrator":"K002","setting":"Hidden tidal cove","pose":"Seated on a low rock, legs around a standing lover","opening":"Voss shows me how to pour one stolen minute back into the sea. A curl of foam runs backward. For a moment I see my ship as she was the day I bought her. Then I see the man beside me, soaked to the waist and shivering.","stop":"We stop here. We gather our things and walk back together at an easy pace.","mutualYes":"I pull him into the lee of the rock. “Do you want to stay here with me?” He nods. “I do.” I sit on the low ledge and wrap my legs around him. We make love with salt on our lips and the whole empty cove ringing like the inside of a shell.","after":"We walk home carrying our boots. The empty vial is warm.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene12.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB12","beats":{"opening":["E024","E016"],"mutualYes":["E031","E016"],"after":["E024","E024"],"stop":["E001","E007"]}},{"id":"AB13","title":"Margins","category":"Elsewhere","townsfolk":false,"cast":["K003","K011"],"narrator":"K003","setting":"Private map room","pose":"Seated sideways across a partner on a bench","opening":"I find Ravel in the map room of our rented house, reading the little notes I left in the margins of his atlas. He points to an island I’ve circled three times. “Is this a proposal?” I nearly drop the lamp.","stop":"I ask for a little space. We part with a smile and no promises.","mutualYes":"“It’s an invitation. Interested?” He draws me down beside him. “In both.” I sit sideways across his thighs on the wide oak bench. We kiss, pause to say yes to the rest, and make love with the atlas open to a place neither of us has been.","after":"He draws a small house beside the harbor. I add a library.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene13.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB13","beats":{"opening":["E008","E003"],"mutualYes":["E033","E005"],"after":["E031","E007"],"stop":["E001","E007"]}},{"id":"AB14","title":"The green tin","category":"Elsewhere","townsfolk":false,"cast":["K004","K007"],"narrator":"K004","setting":"Screened woodland spring","pose":"Kneeling behind a partner leaning on folded blankets","opening":"The spring has gone cold. Renn has carried two towels, a kettle and the proper tin six miles uphill for this. I start to laugh. After a second he joins in. We brew tea instead and watch steam rise from the cups.","stop":"We stop here. We gather our things and walk back together at an easy pace.","mutualYes":"I spread the thick blankets on dry moss. “I’d like you behind me. Would you like that?” His yes is soft against my ear. I lean on the folded edge as he kneels close. We make love in the hush between two showers, then lie listening to the leaves empty themselves.","after":"The sleepwort opens at the first drop of cold water. I put a flower in the tin.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene14.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB14","beats":{"opening":["E004","E007"],"mutualYes":["E002","E033"],"after":["E004","E001"],"stop":["E001","E007"]}},{"id":"AB15","title":"Daybreak by request","category":"Elsewhere","townsfolk":false,"cast":["K005","K019"],"narrator":"K005","setting":"Shuttered signal pavilion","pose":"Reclined on a cloak, partner across one hip","opening":"Tir has delivered the sunrise. The villagers are far down the valley, watching their shadows for the first time. Up here we have a pavilion to ourselves and a pair of shutters that won’t quite close. I wedge them with my oracle band.","stop":"We stop here. We gather our things and walk back together at an easy pace.","mutualYes":"“How long have we got?” he asks. “Long enough, if you want to.” He spreads his cloak and invites me down. I lie back and he settles across one hip. We make love in a thin line of gold that travels from his cheek to mine.","after":"When I take the band out, both shutters swing wide. He teaches me the courier salute for safe arrival.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene15.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB15","beats":{"opening":["E031","E016"],"mutualYes":["E031","E016"],"after":["E005","E002"],"stop":["E001","E007"]}},{"id":"AB16","title":"Slack water","category":"Elsewhere","townsfolk":false,"cast":["K013","K008"],"narrator":"K013","setting":"Moored houseboat behind reed screens","pose":"Reclined together in a broad hammock","opening":"Jori swears the hammock will take us both. I make him test it with two sacks of grain. The hook squeals. He spends half an hour replacing it while I lie on the deck and offer helpful remarks about harbor safety.","stop":"We agree to sleep. I close my eyes, grateful for the quiet.","mutualYes":"When he finally holds out his hand I take it. “Do you still want to?” I ask. “More than ever.” The canvas folds around us, cradling us at an angle as we make love. One experimental swing is enough. We find our rhythm by keeping very still between kisses.","after":"At dawn there’s a new line in his maintenance log. Load test passed.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene16.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB16","beats":{"opening":["E013","E003"],"mutualYes":["E033","E005"],"after":["E008","E024"],"stop":["E001","E007"]}},{"id":"AB17","title":"Windfalls","category":"Elsewhere","townsfolk":false,"cast":["K014","K020"],"narrator":"K014","setting":"Walled orchard after harvest","pose":"On a picnic rug, one reclining on elbows, the other astride","opening":"The last cart leaves and I lock the orchard gate. Olin shows me the bridge deed. His family has surrendered the toll, but the signature at the bottom is his sister’s. “I couldn’t get them to listen,” he admits. “She could.”","stop":"We stop here. We gather our things and walk back together at an easy pace.","mutualYes":"“And you let her speak.” I kiss him. He asks if I want him here tonight. I do. On the rug he leans back on his elbows and I settle astride him. We make love beneath the bare branches. A single late pear drops heavily into our basket and frightens us both silly.","after":"I send his sister the pear and an invitation to chair the next meeting.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene17.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB17","beats":{"opening":["E035","E013"],"mutualYes":["E002","E033"],"after":["E024","E007"],"stop":["E001","E007"]}},{"id":"AB18","title":"A better compass","category":"Elsewhere","townsfolk":false,"cast":["K016","K022"],"narrator":"K016","setting":"Private observatory dome","pose":"Standing behind a partner at a padded rail","opening":"I swing the dome shut against the snow. Koro has brought the chart I asked for, along with a much better gift. He has found someone else to take my watch. “What would you do with a whole night off?” he asks.","stop":"We settle for tea and a good story. Neither of us asks for more.","mutualYes":"“Come here and find out.” He does. I ask him to hold me from behind and he checks that I want to go further. I say yes. We make love against the padded viewing rail while the hand crank slowly unwinds and paints us with moving stars.","after":"I draw the pattern on his palm before it fades. This time he finds north.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene18.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB18","beats":{"opening":["E004","E011"],"mutualYes":["E031","E016"],"after":["E031","E001"],"stop":["E001","E007"]}},{"id":"AB19","title":"Burnt sugar","category":"Elsewhere","townsfolk":true,"cast":["N005CF","N008CM"],"narrator":"N005CF","setting":"Closed tea courtyard","pose":"On a deep cane chair, facing each other with one knee raised","opening":"Dax has spent all week trying to trap the smell of my tea in a sweet. I taste his latest attempt. “Well?” he asks. I kiss him so he can judge for himself. “Too much ginger,” he says mournfully.","stop":"We stop here. We gather our things and walk back together at an easy pace.","mutualYes":"The courtyard is locked for the evening. I ask him to stay and he says he was hoping I would. We share the cane chair, one of my knees resting on its wide arm. As we make love the chair creaks like a cricket. The real ones go silent.","after":"We agree on less ginger. Neither of us moves to fetch a pencil.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene19.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB19","beats":{"opening":["E032","E006"],"mutualYes":["E033","E005"],"after":["E004","E002"],"stop":["E001","E007"]}},{"id":"AB20","title":"Rain on the hoops","category":"Elsewhere","townsfolk":true,"cast":["N004CF","N006CM"],"narrator":"N004CF","setting":"Private covered terrace behind the cooperage","pose":"Curled together on a long cushion, legs woven face to face","opening":"Alden brings the soup in a pot I recognize. I made its little wooden lid the summer we parted. There’s a new handle on it, carved in the shape of a sleeping fox. “I kept the old one too,” he says.","stop":"We stop here. We gather our things and walk back together at an easy pace.","mutualYes":"I ask before I kiss him. He says yes, then asks if I want to spend the night. “Tonight,” I say. “Tomorrow we talk.” We curl together on the long sailcloth cushion, legs woven close, and make love to the rain drumming on the stacked barrel hoops.","after":"At first light I pour two bowls. He takes a breath and tells me why he left.","image":"https://astraing-moon-archive.catela.chatgpt.site/bell/scene20.webp","link":"https://astraing-moon-archive.catela.chatgpt.site/#bell/AB20","beats":{"opening":["E006","E024"],"mutualYes":["E002","E033"],"after":["E005","E024"],"stop":["E001","E007"]}}],"actors":{"K001":{"id":"K001","name":"Mira Venn","age":29,"role":"Bell mechanic","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-0.webp","level":16,"hpMax":67,"euMax":25,"attributes":{"body":3,"focus":7,"insight":5,"speech":1},"empathy":5,"courage":5,"composure":8,"skills":[{"name":"Dead stop","effect":"Hold the brake for one six-second round while an ally works. Check the load again next round.","cost":4,"cooldown":0},{"name":"Reverse engineering","effect":"Inspect one removed part to identify the tool needed to replace it.","cost":4,"cooldown":1},{"name":"Test bench","effect":"Predict the next point of failure in a model under load.","cost":5,"cooldown":2}],"talents":[{"name":"Fine adjustments","effect":"Once a scene, add 1 when repairing a delicate moving part."},{"name":"Maker’s eye","effect":"Once a scene, add 1 when spotting substituted materials."}]},"K021":{"id":"K021","name":"Darin Sable","age":44,"role":"Cipher tutor","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-20.webp","level":20,"hpMax":79,"euMax":88,"attributes":{"body":2,"focus":4,"insight":6,"speech":5},"empathy":5,"courage":6,"composure":6,"skills":[{"name":"Missing beat","effect":"Identify a break in the meter shared by two versions of a tune.","cost":6,"cooldown":2},{"name":"Pattern study","effect":"Compare two known examples and identify a variation in their structure.","cost":4,"cooldown":1},{"name":"Test a reading","effect":"Predict one detail that could disprove an interpretation.","cost":5,"cooldown":2}],"talents":[{"name":"Notation","effect":"Once a scene, add 1 when deciphering an unfamiliar sequence."},{"name":"Long attention","effect":"Once a scene, add 1 when maintaining focus on a repeated pattern."}]},"K002":{"id":"K002","name":"Asha Reef","age":48,"role":"Ship captain","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-1.webp","level":20,"hpMax":71,"euMax":32,"attributes":{"body":4,"focus":2,"insight":4,"speech":5},"empathy":6,"courage":7,"composure":5,"skills":[{"name":"Bottle wake","effect":"Use floating glass to trace the direction of a recent wake.","cost":7,"cooldown":3},{"name":"Read the current","effect":"Determine what will drift toward the nearest hazard within a minute.","cost":4,"cooldown":1},{"name":"Call a crossing","effect":"Mark a safe point of departure for the next short crossing.","cost":5,"cooldown":2}],"talents":[{"name":"Dead reckoning","effect":"Once a scene, add 1 when estimating distance in poor visibility."},{"name":"Shared signal","effect":"Once a scene, add 1 when coordinating a crew in motion."}]},"K023":{"id":"K023","name":"Voss Lilac","age":35,"role":"Glass alchemist","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-22.webp","level":19,"hpMax":74,"euMax":25,"attributes":{"body":4,"focus":7,"insight":4,"speech":2},"empathy":6,"courage":4,"composure":7,"skills":[{"name":"Polar glass","effect":"Reveal one fault line in an intact vessel before working it.","cost":7,"cooldown":2},{"name":"Reverse engineering","effect":"Inspect one removed part to identify the tool needed to replace it.","cost":4,"cooldown":1},{"name":"Test bench","effect":"Predict the next point of failure in a model under load.","cost":5,"cooldown":2}],"talents":[{"name":"Fine adjustments","effect":"Once a scene, add 1 when repairing a delicate moving part."},{"name":"Maker’s eye","effect":"Once a scene, add 1 when spotting substituted materials."}]},"K003":{"id":"K003","name":"Lin Orra","age":32,"role":"Archivist","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-2.webp","level":17,"hpMax":74,"euMax":39,"attributes":{"body":2,"focus":4,"insight":5,"speech":5},"empathy":7,"courage":6,"composure":7,"skills":[{"name":"Blind copy","effect":"Produce a comparison sheet with the witnesses’ names concealed.","cost":8,"cooldown":2},{"name":"Check the register","effect":"Verify one recorded name against a second available document.","cost":4,"cooldown":1},{"name":"Open hearing","effect":"Ask two willing witnesses to state exactly where their accounts diverge.","cost":5,"cooldown":2}],"talents":[{"name":"Small print","effect":"Once a scene, add 1 when examining a contract for hidden costs."},{"name":"Public record","effect":"Once a scene, add 1 when presenting evidence to an assembly."}]},"K011":{"id":"K011","name":"Ravel Nox","age":50,"role":"Court examiner","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-10.webp","level":21,"hpMax":91,"euMax":95,"attributes":{"body":1,"focus":4,"insight":5,"speech":5},"empathy":7,"courage":7,"composure":6,"skills":[{"name":"Ink sequence","effect":"Identify which of two crossing strokes was written first.","cost":8,"cooldown":3},{"name":"Check the register","effect":"Verify one recorded name against a second available document.","cost":4,"cooldown":1},{"name":"Open hearing","effect":"Ask two willing witnesses to state exactly where their accounts diverge.","cost":5,"cooldown":2}],"talents":[{"name":"Small print","effect":"Once a scene, add 1 when examining a contract for hidden costs."},{"name":"Public record","effect":"Once a scene, add 1 when presenting evidence to an assembly."}]},"K004":{"id":"K004","name":"Pella Wren","age":23,"role":"Field herbalist","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-3.webp","level":17,"hpMax":67,"euMax":46,"attributes":{"body":4,"focus":3,"insight":5,"speech":3},"empathy":7,"courage":7,"composure":5,"skills":[{"name":"Day blossom","effect":"Compare a flower’s opening time with the last known sunrise.","cost":8,"cooldown":3},{"name":"Read the verge","effect":"Identify a recent disturbance beside a marked trail.","cost":4,"cooldown":1},{"name":"Shelter sign","effect":"Find a defensible resting place in familiar terrain.","cost":5,"cooldown":2}],"talents":[{"name":"Patient tracking","effect":"Once a scene, add 1 when following faint tracks."},{"name":"Light step","effect":"Once a scene, add 1 when moving quietly through undergrowth."}]},"K007":{"id":"K007","name":"Renn","age":34,"role":"Forest scout","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-6.webp","level":16,"hpMax":67,"euMax":67,"attributes":{"body":4,"focus":4,"insight":6,"speech":1},"empathy":8,"courage":7,"composure":5,"skills":[{"name":"Quiet circle","effect":"Trace the perimeter of a moving sound without driving it toward a chosen exit.","cost":8,"cooldown":2},{"name":"Read the verge","effect":"Identify a recent disturbance beside a marked trail.","cost":4,"cooldown":1},{"name":"Shelter sign","effect":"Find a defensible resting place in familiar terrain.","cost":5,"cooldown":2}],"talents":[{"name":"Patient tracking","effect":"Once a scene, add 1 when following faint tracks."},{"name":"Light step","effect":"Once a scene, add 1 when moving quietly through undergrowth."}]},"K005":{"id":"K005","name":"Siv Anori","age":37,"role":"Night oracle","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-4.webp","level":19,"hpMax":66,"euMax":53,"attributes":{"body":2,"focus":7,"insight":5,"speech":4},"empathy":8,"courage":7,"composure":6,"skills":[{"name":"Two futures","effect":"Offer two plausible readings of an omen and a clue that could distinguish them.","cost":6,"cooldown":2},{"name":"Resonance","effect":"Compare the echoes of two known ritual objects.","cost":4,"cooldown":1},{"name":"Grounding refrain","effect":"Give a willing listener a steady sound to follow during a grounding scene.","cost":5,"cooldown":2}],"talents":[{"name":"Symbol lore","effect":"Once a scene, add 1 when identifying a familiar rite."},{"name":"Measured breath","effect":"Once a scene, add 1 when maintaining a chant under pressure."}]},"K019":{"id":"K019","name":"Tir Ansel","age":27,"role":"Sled courier","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-18.webp","level":17,"hpMax":75,"euMax":74,"attributes":{"body":7,"focus":5,"insight":4,"speech":3},"empathy":6,"courage":8,"composure":8,"skills":[{"name":"Sled glide","effect":"Move a sealed parcel over one rough stretch without shaking it.","cost":6,"cooldown":3},{"name":"Hold the line","effect":"Shield an ally within reach from 3 points of one physical hit.","cost":4,"cooldown":1},{"name":"Safe retreat","effect":"Point out an open route to cover before a group withdraws.","cost":5,"cooldown":2}],"talents":[{"name":"Footing","effect":"Once a scene, add 1 when keeping balance on difficult terrain."},{"name":"Lookout","effect":"Once a scene, add 1 when identifying a threat to a companion."}]},"K013":{"id":"K013","name":"Tala Reed","age":35,"role":"Lake interpreter","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-12.webp","level":19,"hpMax":80,"euMax":32,"attributes":{"body":6,"focus":3,"insight":5,"speech":3},"empathy":5,"courage":7,"composure":6,"skills":[{"name":"Sounding bowl","effect":"Locate the direction of a repeating underwater sound.","cost":7,"cooldown":2},{"name":"Read the current","effect":"Determine what will drift toward the nearest hazard within a minute.","cost":4,"cooldown":1},{"name":"Call a crossing","effect":"Mark a safe point of departure for the next short crossing.","cost":5,"cooldown":2}],"talents":[{"name":"Dead reckoning","effect":"Once a scene, add 1 when estimating distance in poor visibility."},{"name":"Shared signal","effect":"Once a scene, add 1 when coordinating a crew in motion."}]},"K008":{"id":"K008","name":"Jori Tide","age":30,"role":"Harbor pilot","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-7.webp","level":18,"hpMax":82,"euMax":74,"attributes":{"body":6,"focus":4,"insight":5,"speech":3},"empathy":5,"courage":6,"composure":6,"skills":[{"name":"Six-boat line","effect":"Signal the next safe order of passage through a narrow channel.","cost":5,"cooldown":2},{"name":"Read the current","effect":"Determine what will drift toward the nearest hazard within a minute.","cost":4,"cooldown":1},{"name":"Call a crossing","effect":"Mark a safe point of departure for the next short crossing.","cost":5,"cooldown":2}],"talents":[{"name":"Dead reckoning","effect":"Once a scene, add 1 when estimating distance in poor visibility."},{"name":"Shared signal","effect":"Once a scene, add 1 when coordinating a crew in motion."}]},"K014":{"id":"K014","name":"Yselle Briar","age":28,"role":"Garden envoy","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-13.webp","level":18,"hpMax":66,"euMax":39,"attributes":{"body":2,"focus":4,"insight":5,"speech":5},"empathy":7,"courage":6,"composure":8,"skills":[{"name":"Living petition","effect":"Identify which witness has standing to contest a tree’s removal.","cost":5,"cooldown":3},{"name":"Check the register","effect":"Verify one recorded name against a second available document.","cost":4,"cooldown":1},{"name":"Open hearing","effect":"Ask two willing witnesses to state exactly where their accounts diverge.","cost":5,"cooldown":2}],"talents":[{"name":"Small print","effect":"Once a scene, add 1 when examining a contract for hidden costs."},{"name":"Public record","effect":"Once a scene, add 1 when presenting evidence to an assembly."}]},"K020":{"id":"K020","name":"Olin Gale","age":26,"role":"Bridge heir","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-19.webp","level":17,"hpMax":76,"euMax":81,"attributes":{"body":2,"focus":3,"insight":6,"speech":6},"empathy":8,"courage":5,"composure":7,"skills":[{"name":"Cost of passage","effect":"Estimate how much a proposed toll would cost a working household.","cost":6,"cooldown":3},{"name":"Check the register","effect":"Verify one recorded name against a second available document.","cost":4,"cooldown":1},{"name":"Open hearing","effect":"Ask two willing witnesses to state exactly where their accounts diverge.","cost":5,"cooldown":2}],"talents":[{"name":"Small print","effect":"Once a scene, add 1 when examining a contract for hidden costs."},{"name":"Public record","effect":"Once a scene, add 1 when presenting evidence to an assembly."}]},"K016":{"id":"K016","name":"Ora Tern","age":39,"role":"Aurora chartist","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-15.webp","level":15,"hpMax":64,"euMax":53,"attributes":{"body":3,"focus":6,"insight":6,"speech":4},"empathy":7,"courage":7,"composure":7,"skills":[{"name":"Fixed seam","effect":"Measure how far a star has shifted against a known chart.","cost":6,"cooldown":2},{"name":"Pattern study","effect":"Compare two known examples and identify a variation in their structure.","cost":4,"cooldown":1},{"name":"Test a reading","effect":"Predict one detail that could disprove an interpretation.","cost":5,"cooldown":2}],"talents":[{"name":"Notation","effect":"Once a scene, add 1 when deciphering an unfamiliar sequence."},{"name":"Long attention","effect":"Once a scene, add 1 when maintaining focus on a repeated pattern."}]},"K022":{"id":"K022","name":"Koro Flint","age":46,"role":"Quarry foreman","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-21.webp","level":18,"hpMax":83,"euMax":95,"attributes":{"body":3,"focus":7,"insight":3,"speech":2},"empathy":6,"courage":4,"composure":7,"skills":[{"name":"Load path","effect":"Trace vibration to the nearest stressed support.","cost":7,"cooldown":3},{"name":"Reverse engineering","effect":"Inspect one removed part to identify the tool needed to replace it.","cost":4,"cooldown":1},{"name":"Test bench","effect":"Predict the next point of failure in a model under load.","cost":5,"cooldown":2}],"talents":[{"name":"Fine adjustments","effect":"Once a scene, add 1 when repairing a delicate moving part."},{"name":"Maker’s eye","effect":"Once a scene, add 1 when spotting substituted materials."}]},"K006":{"id":"K006","name":"Eda Hare","age":72,"role":"Innkeeper","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-5.webp","level":19,"hpMax":69,"euMax":60,"attributes":{"body":3,"focus":4,"insight":5,"speech":5},"empathy":9,"courage":4,"composure":6,"skills":[{"name":"Night register","effect":"Reconstruct one overnight movement from clean linen and muddy footprints.","cost":8,"cooldown":3},{"name":"Quiet table","effect":"Make a space for a private conversation away from the crowd.","cost":4,"cooldown":1},{"name":"Reserve stock","effect":"Locate a usable supply in a storeroom the actor knows.","cost":5,"cooldown":2}],"talents":[{"name":"Attentive care","effect":"Once a scene, add 1 when noticing a change in a familiar routine."},{"name":"Steady hands","effect":"Once a scene, add 1 when working with delicate supplies."}]},"K012":{"id":"K012","name":"Osric Dall","age":74,"role":"Pass warden","image":"https://astraing-moon-archive.catela.chatgpt.site/art/portraits1-11.webp","level":22,"hpMax":83,"euMax":25,"attributes":{"body":6,"focus":4,"insight":3,"speech":2},"empathy":6,"courage":8,"composure":7,"skills":[{"name":"Last wagon","effect":"Determine whether a marked route will carry the heaviest known load.","cost":8,"cooldown":3},{"name":"Hold the line","effect":"Shield an ally within reach from 3 points of one physical hit.","cost":4,"cooldown":1},{"name":"Safe retreat","effect":"Point out an open route to cover before a group withdraws.","cost":5,"cooldown":2}],"talents":[{"name":"Footing","effect":"Once a scene, add 1 when keeping balance on difficult terrain."},{"name":"Lookout","effect":"Once a scene, add 1 when identifying a threat to a companion."}]},"N001CF":{"id":"N001CF","name":"Brie Ivory","age":37,"role":"Baker","image":"https://astraing-moon-archive.catela.chatgpt.site/portraits/N001CF.webp","level":7,"hpMax":16,"euMax":14,"attributes":{"body":1,"focus":1,"insight":2,"speech":5},"empathy":5,"courage":6,"composure":8,"skills":[{"name":"Proofing bowl","effect":"Estimate whether a dough has risen longer than the recorded shift.","cost":3,"cooldown":1},{"name":"Doorstep news","effect":"Locate a neighbor likely to know a recent local event.","cost":2,"cooldown":1},{"name":"Reserve stock","effect":"Locate a usable supply in a storeroom the actor knows.","cost":5,"cooldown":2}],"talents":[{"name":"Attentive care","effect":"Once a scene, add 1 when noticing a change in a familiar routine."},{"name":"Neighborly","effect":"Once a scene, add 1 when asking for help in a familiar street."}]},"N002CM":{"id":"N002CM","name":"Asa Winter","age":38,"role":"Miller","image":"https://astraing-moon-archive.catela.chatgpt.site/portraits/N002CM.webp","level":6,"hpMax":20,"euMax":16,"attributes":{"body":3,"focus":3,"insight":3,"speech":5},"empathy":5,"courage":6,"composure":8,"skills":[{"name":"Mill rhythm","effect":"Find the obstruction behind a skipping millstone.","cost":3,"cooldown":1},{"name":"Doorstep news","effect":"Locate a neighbor likely to know a recent local event.","cost":2,"cooldown":1},{"name":"Reverse engineering","effect":"Inspect one removed part to identify the tool needed to replace it.","cost":4,"cooldown":1}],"talents":[{"name":"Fine adjustments","effect":"Once a scene, add 1 when repairing a delicate moving part."},{"name":"Neighborly","effect":"Once a scene, add 1 when asking for help in a familiar street."}]},"N005CF":{"id":"N005CF","name":"Daphne Lark","age":29,"role":"Tea blender","image":"https://astraing-moon-archive.catela.chatgpt.site/portraits/N005CF.webp","level":5,"hpMax":16,"euMax":14,"attributes":{"body":3,"focus":1,"insight":2,"speech":4},"empathy":8,"courage":8,"composure":7,"skills":[{"name":"Tea service","effect":"Offer a quiet moment for two willing speakers to compare notes.","cost":3,"cooldown":1},{"name":"Doorstep news","effect":"Locate a neighbor likely to know a recent local event.","cost":2,"cooldown":1},{"name":"Reserve stock","effect":"Locate a usable supply in a storeroom the actor knows.","cost":5,"cooldown":2}],"talents":[{"name":"Attentive care","effect":"Once a scene, add 1 when noticing a change in a familiar routine."},{"name":"Neighborly","effect":"Once a scene, add 1 when asking for help in a familiar street."}]},"N008CM":{"id":"N008CM","name":"Dax Flint","age":49,"role":"Confectioner","image":"https://astraing-moon-archive.catela.chatgpt.site/portraits/N008CM.webp","level":7,"hpMax":18,"euMax":14,"attributes":{"body":3,"focus":2,"insight":2,"speech":6},"empathy":6,"courage":6,"composure":5,"skills":[{"name":"Sugar mark","effect":"Leave a tiny edible sign on one parcel.","cost":3,"cooldown":1},{"name":"Doorstep news","effect":"Locate a neighbor likely to know a recent local event.","cost":2,"cooldown":1},{"name":"Quiet table","effect":"Make a space for a private conversation away from the crowd.","cost":4,"cooldown":1}],"talents":[{"name":"Attentive care","effect":"Once a scene, add 1 when noticing a change in a familiar routine."},{"name":"Neighborly","effect":"Once a scene, add 1 when asking for help in a familiar street."}]},"N004CF":{"id":"N004CF","name":"Kaede Morrow","age":48,"role":"Cooper","image":"https://astraing-moon-archive.catela.chatgpt.site/portraits/N004CF.webp","level":7,"hpMax":14,"euMax":14,"attributes":{"body":1,"focus":0,"insight":2,"speech":6},"empathy":4,"courage":7,"composure":6,"skills":[{"name":"Tight stave","effect":"Seal a small leak in a wooden container for a crossing.","cost":3,"cooldown":1},{"name":"Doorstep news","effect":"Locate a neighbor likely to know a recent local event.","cost":2,"cooldown":1},{"name":"Reverse engineering","effect":"Inspect one removed part to identify the tool needed to replace it.","cost":4,"cooldown":1}],"talents":[{"name":"Fine adjustments","effect":"Once a scene, add 1 when repairing a delicate moving part."},{"name":"Neighborly","effect":"Once a scene, add 1 when asking for help in a familiar street."}]},"N006CM":{"id":"N006CM","name":"Alden Quill","age":42,"role":"Soup seller","image":"https://astraing-moon-archive.catela.chatgpt.site/portraits/N006CM.webp","level":7,"hpMax":20,"euMax":10,"attributes":{"body":3,"focus":0,"insight":0,"speech":3},"empathy":9,"courage":5,"composure":7,"skills":[{"name":"Second ladle","effect":"Estimate how many people the current stockpot can feed.","cost":3,"cooldown":1},{"name":"Doorstep news","effect":"Locate a neighbor likely to know a recent local event.","cost":2,"cooldown":1},{"name":"Quiet table","effect":"Make a space for a private conversation away from the crowd.","cost":4,"cooldown":1}],"talents":[{"name":"Attentive care","effect":"Once a scene, add 1 when noticing a change in a familiar routine."},{"name":"Neighborly","effect":"Once a scene, add 1 when asking for help in a familiar street."}]}},"emotions":[{"id":"E001","name":"Calm","sub":"Joy","intensity":1,"direction":"Unclench one hand. Finish the thought without hurrying.","focusMod":0,"speechMod":0},{"id":"E002","name":"Joy","sub":"Joy","intensity":2,"direction":"Let a smile interrupt a sentence. Share one small detail.","focusMod":0,"speechMod":1},{"id":"E003","name":"Delight","sub":"Joy","intensity":3,"direction":"Laugh before answering. Look for someone to share it with.","focusMod":-1,"speechMod":1},{"id":"E004","name":"Awe","sub":"Joy","intensity":2,"direction":"Go still. Name the one thing that seems impossible.","focusMod":-1,"speechMod":0},{"id":"E005","name":"Gratitude","sub":"Joy","intensity":2,"direction":"Offer a small practical return. Thank the person by name.","focusMod":0,"speechMod":1},{"id":"E006","name":"Longing","sub":"Joy","intensity":1,"direction":"Let the gaze linger on a familiar detail. Leave a wish unfinished.","focusMod":0,"speechMod":0},{"id":"E007","name":"Attentive","sub":"Attention","intensity":1,"direction":"Lean closer and repeat the most important word.","focusMod":1,"speechMod":0},{"id":"E008","name":"Curiosity","sub":"Attention","intensity":2,"direction":"Turn the object or idea around. Ask one precise question.","focusMod":1,"speechMod":0},{"id":"E009","name":"Caution","sub":"Attention","intensity":3,"direction":"Check the nearest way out and offer a reversible step.","focusMod":1,"speechMod":-1},{"id":"E010","name":"Confusion","sub":"Attention","intensity":2,"direction":"Stop mid-sentence. Ask which detail to trust.","focusMod":-1,"speechMod":-1},{"id":"E011","name":"Focus","sub":"Attention","intensity":2,"direction":"Count softly. Describe exactly one moving part.","focusMod":2,"speechMod":-1},{"id":"E012","name":"Suspicion","sub":"Attention","intensity":1,"direction":"Keep a little distance. Ask for independent evidence.","focusMod":1,"speechMod":-1},{"id":"E013","name":"Startle","sub":"Fear","intensity":1,"direction":"Break off at the sound. Find its direction before speaking.","focusMod":-1,"speechMod":-1},{"id":"E014","name":"Fear","sub":"Fear","intensity":2,"direction":"Take a half step back. Ask for a moment to think.","focusMod":-1,"speechMod":-1},{"id":"E015","name":"Panic","sub":"Fear","intensity":3,"direction":"Give a fragment, a breath, then a clear request for help.","focusMod":-2,"speechMod":-2},{"id":"E016","name":"Relief","sub":"Fear","intensity":2,"direction":"Exhale and lower the shoulders. Check who made it through.","focusMod":0,"speechMod":1},{"id":"E017","name":"Anxiety","sub":"Fear","intensity":2,"direction":"Recheck a small detail. Ask how much time remains.","focusMod":-1,"speechMod":-1},{"id":"E018","name":"Fatigue","sub":"Fear","intensity":1,"direction":"Pause to lean on something solid. Shorten the answer.","focusMod":-1,"speechMod":-1},{"id":"E019","name":"Sadness","sub":"Loss","intensity":1,"direction":"Lower the voice. Notice what is missing.","focusMod":-1,"speechMod":-1},{"id":"E020","name":"Grief","sub":"Loss","intensity":2,"direction":"Repeat a remembered phrase. Allow the silence to last.","focusMod":-2,"speechMod":-1},{"id":"E021","name":"Loneliness","sub":"Loss","intensity":3,"direction":"Make room beside the chair. Offer company indirectly.","focusMod":0,"speechMod":-1},{"id":"E022","name":"Regret","sub":"Loss","intensity":2,"direction":"Name one past decision and propose a small repair.","focusMod":0,"speechMod":0},{"id":"E023","name":"Shame","sub":"Loss","intensity":2,"direction":"Look away before speaking. Keep a boundary around the cause.","focusMod":-1,"speechMod":-1},{"id":"E024","name":"Hope","sub":"Loss","intensity":1,"direction":"Look for a single workable opening. Ask who might help.","focusMod":0,"speechMod":1},{"id":"E025","name":"Irritation","sub":"Conflict","intensity":1,"direction":"Tap a finger. State the smallest thing that needs to change.","focusMod":-1,"speechMod":-1},{"id":"E026","name":"Anger","sub":"Conflict","intensity":2,"direction":"Hold the gaze. Name the crossed boundary without a threat.","focusMod":-1,"speechMod":-1},{"id":"E027","name":"Fury","sub":"Conflict","intensity":3,"direction":"Stop and step clear. Speak in clipped, deliberate phrases.","focusMod":-2,"speechMod":-2},{"id":"E028","name":"Disgust","sub":"Conflict","intensity":2,"direction":"Draw back and name the offending detail. Offer an alternative.","focusMod":-1,"speechMod":-1},{"id":"E029","name":"Resolve","sub":"Conflict","intensity":2,"direction":"Stand squarely. State one achievable next step.","focusMod":1,"speechMod":0},{"id":"E030","name":"Pride","sub":"Conflict","intensity":1,"direction":"Show the result. Give credit where it was earned.","focusMod":0,"speechMod":1},{"id":"E031","name":"Serenity","sub":"Rest","intensity":1,"direction":"Match the rhythm of the room. Speak after one full breath.","focusMod":1,"speechMod":0},{"id":"E032","name":"Confidence","sub":"Rest","intensity":2,"direction":"Set down the plan in a clear, even voice.","focusMod":0,"speechMod":1},{"id":"E033","name":"Tenderness","sub":"Rest","intensity":3,"direction":"Soften the voice. Offer help and wait for an answer.","focusMod":0,"speechMod":1},{"id":"E034","name":"Embarrassment","sub":"Rest","intensity":2,"direction":"Glance away. Recover with a small, self-aware joke.","focusMod":-1,"speechMod":-1},{"id":"E035","name":"Surprise","sub":"Rest","intensity":2,"direction":"Blink twice. Test the unexpected fact aloud.","focusMod":-1,"speechMod":0},{"id":"E036","name":"Drowsiness","sub":"Rest","intensity":1,"direction":"Lose a word in a yawn. Ask someone to take the next watch.","focusMod":-2,"speechMod":-1}]};
let bellAccess='',bellPage='';
function checkedBell(b){
 const r=b?.bell6;if(r===undefined)return;
 if(!r||!bellData.scenes.some(s=>s.id===r.page)||!r.pages||typeof r.pages!=='object'||Array.isArray(r.pages))throw Error('Invalid interlude');
 for(const [id,v] of Object.entries(r.pages)){
 if(!bellData.scenes.some(s=>s.id===id)||!['opening','mutualYes','after','stop'].includes(v?.beat)||!Number.isInteger(v.t)||v.t<0||v.t>10||v.moods!==undefined&&(!Array.isArray(v.moods)||v.moods.length!==2||!v.moods.every(m=>bellData.emotions.some(e=>e.id===m))))throw Error('Invalid interlude cue')
 }
}
function memberBell(){
 if(route!=='bell'){bellAccess='';bellPage='';return}
 const host=$('main'),b=branch(),c=campaign(),stamp=stageKey(),key=JSON.stringify([c?.id,b?.id]);
 const ok=b&&c&&rules16.flags(rules16.effective(c,b)).romance;
 if(!ok||key!==bellAccess){
 bellAccess='';bellPage='';
 host.innerHTML='<h1>After the Last Bell · 18+</h1><p>Optional adult NPC stories. No changes to the main character, time or inventory.</p>'+(ok?'<button id="admit6">I’m 18 or older · Read in this timeline</button>':'<p>For saved play, select an 18+ campaign with romance enabled and a character aged 21+. General campaigns stay separate.</p>'+goButton('library','My campaigns'))+' '+sheetLink('bell','Open standalone preview');
 if(ok)$('admit6').onclick=()=>{bellAccess=key;memberBell()};return
 }
 checkedBell(b)
 const page=bellPage||b.bell6?.page||'AB01'
 const save=(id,v)=>confirmStageChange(x=>{if(!rules16.flags(rules16.effective(c,x)).romance)throw Error('Review campaign limits');const r=x.bell6??={page:id,pages:{}};r.page=id;r.pages[id]=v;checkedBell(x)},stamp)
 bellReader(host,bellData,page,b.bell6?.pages||{},save,k=>{
 if(k==='exit'){bellAccess='';route='shelf';render();return}
 bellPage=k;save(k,b.bell6?.pages[k]||{beat:'opening',t:4});window.scrollTo(0,0)
 },stage.url,'member')
}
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
  for(const c of s.campaigns)for(const b of c.branches){stage.validate(b.astraing);checkedBell(b)}
  return valid;
 };
 const baseUpdate=updateBranch;
 updateBranch=fn=>baseUpdate((b,c)=>{
  const n=b.events.length,first=b.messages.length;
  fn(b,c);stage.validate(b.astraing);
  if(b.events.length>n)stage.record(b,n,first,die20);
 });
 nav.splice(4,0,['bell','☾','18+ book'],['ensemble','✦','Scene cast']);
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
 const genres=new Set(['Murim','Dark fantasy',...books().map(x=>x.genre)]);
 return '<div class="shelf19"><div class="lunarBar"><div><div class="eyebrow">03 / Publisher</div><h1>The Moon Shelf</h1></div><div class="toolbar">'+window.MoonPress.btn('new','New shelf book')+window.MoonPress.btn('tools','GM & matrix')+goButton('publish','Prepare for OOC',true)+goButton('author','Author desk')+'</div></div><div id="preview19"></div>'+
 '<div class="lunarBar"><h2>Story collection</h2><input id="story-search" aria-label="Search shelf" placeholder="Search title, hero or world" type="search" value="'+esc(term)+'"><select aria-label="Filter shelf" id="story-genre"><option value="">All genres</option>'+Array.from(genres).map(g=>'<option '+(g===genre?'selected':'')+'>'+esc(g)+'</option>').join('')+'</select></div><div id="book-grid" class="case19"></div></div>';
}
function fillBooks(){
 const draw=()=>{
 const q=term.trim().toLowerCase(),url='https://astraing-moon-archive.catela.chatgpt.site/';
 const attrs=' target="_blank" rel="noopener noreferrer"';
 const featured=(!genre||genre==='Dark fantasy')&&'lest play my love astraing dark fantasy virelle noct alphas dione mira venn renn'.includes(q)?
 '<section class="feature19"><div class="display19"><i aria-hidden="true">☽　 I　 ☾</i><i aria-hidden="true">✦　 II　 ✦</i><i aria-hidden="true">☽　 III　 ☾</i><a class="binding19" href="'+url+'"'+attrs+'><strong>Lest Play<br>My love</strong></a></div><article><div class="gilt19">Featured · Astraing</div><h2>Lest Play My love</h2><p>My shadow landed first. Now a city above the clouds is living on borrowed hours.</p><div class="links19"><button class="primary" data-action="go" data-id="ensemble">Direct cast</button><a class="primary" href="'+url+'"'+attrs+'>Open book ↗</a><a href="'+url+'#Scenes"'+attrs+'>56 scenes ↗</a><a href="'+url+'#bell"'+attrs+'>18+ book ↗</a><button data-action="go" data-id="bell">18+ GM</button><a href="'+url+'#cast"'+attrs+'>Cast ↗</a></div></article></section>':'';
 const collection=books().map((s,i)=>(genre&&s.genre!==genre||![s.title,s.genre,s.world.region,s.hero.name,...s.companions.map(x=>x.name)].join(' ').toLowerCase().includes(q))?'':'<button class="book15 binding19" data-shelf="read" data-index="'+i+'">'+image(i)+'<span><small>'+String(i+1).padStart(2,'0')+' / '+esc(s.genre)+'</small>'+esc(s.title)+'</span></button>').join('');
 $('book-grid').innerHTML=window.MoonPress.shelf(q,genre)+featured+(collection?'<div class="stack15">'+collection+'</div>':'')||'<p class="empty19">No matches. Clear the search or choose another genre.</p>';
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
 if(['author','publish','rules'].includes(route))$('main').insertAdjacentHTML('afterbegin','<div class="toolbar">'+goButton('shelf','Book shelf')+window.MoonPress.btn('tools','Book builder & GM')+'</div>');
 controls();showFlags();sceneCast();memberBell();
};
render=function(){prior();paint()};
if(location.hash==='#bell')route='bell';if(location.hash==='#shelf')route='shelf';
if(!memberPage||window.AtlasCloud?.eligible())render();
}
if(typeof module!=='undefined'&&module.exports)module.exports=eclipse;else eclipse();
