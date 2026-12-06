var ui = function(fr){
  var I;
  try { I = typeof window !== "undefined" ? window.KlirI18n : null; } catch (error) { I = null; }
  if (I && typeof I.t === "function") return I.t(fr);
  return fr;
}
var stageLabel = function(code){
  var labels={New:"Nouveau",Contacted:"Contacté",Qualified:"Qualifié",Proposal:"Proposition",Negotiation:"Négociation",Won:"Gagné",Lost:"Perdu"};
  return ui(labels[code]||code);
}
var KS=window.KlirStore, E=window.KlirEngine;
var App=document.getElementById("app");
var sel=new Set(), selExplicit=false, selSearch=null, curSearch=null, adv={industry:"all",city:"montréal",qty:100,size:""};
var authState={configured:false,user:null,profile:null,passwordRecovery:false,admin:false};
var historyLoading=false;
var historyLoadFailed=false;
var historyError="";
var syncSeq=0;
var searchRunning=false;
var radarRunning=false;
var pendingDebitKey="";
var serverLedgerApplied=false;
var serverSearches=null;
var profileNotice="";
var resyncing=false;
var appBootstrapped=false;
function nav(h){const next=h.charAt(0)==="#"?h:"#"+h;if(location.hash!==next)location.hash=next;render();}
window.addEventListener("hashchange",()=>{if(!searchRunning)render();});
window.addEventListener("klir-lang-change",()=>{if(!searchRunning)render();});
function onDelegatedClick(event){
  const node=event.target&&event.target.closest?event.target:null;
  if(!node)return;
  const langBtn=node.closest("[data-set-lang]");
  if(langBtn){const next=langBtn.getAttribute("data-set-lang");if((next==="fr"||next==="en")&&window.KlirI18n)window.KlirI18n.setLang(next);return;}
  const nav=node.closest("[data-nav]");
  if(nav){const hash=nav.getAttribute("data-nav")||"";if(/^#\/[A-Za-z0-9_./-]*$/.test(hash))location.hash=hash;return;}
  const scroll=node.closest("[data-scroll]");
  if(scroll){const target=document.getElementById(scroll.getAttribute("data-scroll")||"");if(target&&target.scrollIntoView)target.scrollIntoView();return;}
  const dismiss=node.closest("[data-dismiss]");
  if(dismiss&&dismiss.parentElement)dismiss.parentElement.remove();
}
document.addEventListener("click",onDelegatedClick);
window.addEventListener("klir-auth-change",event=>{syncAuthState(event.detail).then(()=>{if(!appBootstrapped)return;if(document.getElementById("authForm")&&!event.detail.user&&!event.detail.passwordRecovery)return;render();});});
function isAuth(){return !!(KS.S.user&&KS.S.org);}
function plainUi(value){
  return String(value == null ? "" : value)
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{2B00}-\u{2BFF}\u{25A0}-\u{25FF}\uFE0F\u200D]/gu, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/^[ \t]+|[ \t]+$/g, "");
}
function esc(value){return window.KlirSecurity.text(plainUi(value), 300);}
function hx(value){return window.KlirSecurity.html(plainUi(value));}
function absorbExternal(value){
  if(!window.KlirSecurity||typeof window.KlirSecurity.publishValue!=="function")return value;
  const clean=window.KlirSecurity.publishValue(value);
  if(!value||typeof value!=="object"||Array.isArray(value))return clean;
  Object.keys(value).forEach(function(key){if(!(key in clean))delete value[key];});
  Object.assign(value,clean);
  return value;
}
function applyAuthState(next){authState=next||authState;if(authState.user){KS.S.user={email:authState.user.email,id:authState.user.id};KS.S.org=KS.S.org||{name:esc((authState.profile&&authState.profile.display_name)||"")||"Mon espace",city:""};KS.save();}}
async function syncAuthState(next){
  authState=next||authState;
  const seq=++syncSeq;
  historyLoading=true;
  historyError="";
  KS.setTrustedLive(false);
  if(KS.setCloudPersistEnabled)KS.setCloudPersistEnabled(false);
  try{
    if(authState.user&&window.KlirAuth&&typeof window.KlirAuth.loadWorkspace==="function"){
      let cloud={data:null,error:null};
      try{cloud=await window.KlirAuth.loadWorkspace();}catch(error){cloud={data:null,error:{message:error.message}};}
      if(seq!==syncSeq)return;
      if(cloud.error){
        historyLoadFailed=true;
        historyError=cloud.error.message||"Impossible de charger l'historique.";
        KS.setTrustedLive(true);
      }else if(typeof window.KlirAuth.accountSessionPlan==="function"){
        historyLoadFailed=false;
        const plan=window.KlirAuth.accountSessionPlan(KS.S,cloud.data,authState.user.email);
        if(plan.source==="empty"){
          if(plan.stashDemo)KS.stashDemoState();
          KS.setTrustedLive(true);
          KS.S=KS.blankState();
        }else{
          KS.setTrustedLive(true);
          KS.S=plan.state;
        }
        const pending=KS.pendingOutbox?KS.pendingOutbox(authState.user.id):null;
        if(pending)KS.S=pending; // preserve the pending revision; never silently rebase a conflict
        if(KS.setCloudPersistEnabled)KS.setCloudPersistEnabled(true);
      }
    }
    if(seq!==syncSeq)return;
    applyAuthState(authState);
    await applyServerLedger();
    if(seq!==syncSeq)return;
    await restoreServerJobs(seq); // les appelants affichent ensuite l'état hydraté
  }finally{
    if(seq===syncSeq)historyLoading=false;
  }
}
async function leaveAccount(){
  const sameAccount=!!(authState.user&&KS.S&&KS.S.user&&KS.S.user.id===authState.user.id);
  if(KS.flushCloudPersist&&sameAccount){
    KS.setTrustedLive(true);
    const flushed=await KS.flushCloudPersist();
    if(flushed&&flushed.error)alert("La dernière recherche n'a pas pu être envoyée. Elle reste sur cet appareil et sera réessayée à la prochaine connexion.");
  }
  if(authState.user&&window.KlirAuth){
    const result=await window.KlirAuth.signOut();
    if(result.error)return alert(result.error.message);
  }
  KS.logoutUser();
  historyError="";
  profileNotice="";
  nav("/landing");
}
async function resyncAccount(){
  if(resyncing)return;
  if(!authState.user||!window.KlirAuth||typeof window.KlirAuth.loadWorkspace!=="function"){
    profileNotice="Session de compte requise.";
    render();
    return;
  }
  if(KS.pendingOutbox&&KS.pendingOutbox(authState.user.id)){
    const retried=await KS.flushCloudPersist();
    if(retried&&retried.error){profileNotice=retried.error.message;render();return;}
  }
  resyncing=true;
  profileNotice="Resynchronisation…";
  render();
  try{
    let cloud={data:null,error:null};
    try{cloud=await window.KlirAuth.loadWorkspace();}catch(error){cloud={data:null,error:{message:error.message||"Resynchronisation impossible."}};}
    if(cloud.error){
      profileNotice=(cloud.error.message||"Resynchronisation impossible.")+" Les recherches de cet appareil sont conservées.";
      return;
    }
    const merged=typeof window.KlirAuth.resyncWorkspace==="function"?window.KlirAuth.resyncWorkspace(KS.S,cloud.data):KS.S;
    const pending=KS.pendingOutbox?KS.pendingOutbox(authState.user.id):null;
    const next=pending&&window.KlirAuth.mergeWorkspace?window.KlirAuth.mergeWorkspace(merged,pending):merged;
    KS.setTrustedLive(true);
    if(KS.setCloudPersistEnabled)KS.setCloudPersistEnabled(true);
    KS.S=next;
    applyAuthState(authState);
    await applyServerLedger();
    const saved=KS.flushCloudPersist?await KS.flushCloudPersist():{error:null};
    const count=Array.isArray(KS.S.searches)?KS.S.searches.length:0;
    profileNotice=saved&&saved.error
      ?saved.error.message+" Les recherches restent sur cet appareil et seront réessayées."
      :(count?`Données resynchronisées. ${count} recherche(s) sur ce compte.`:"Données resynchronisées. Aucune recherche enregistrée sur ce compte pour l'instant.");
  }finally{
    resyncing=false;
    render();
  }
}
function syncFailureBanner(){const sync=KS.cloudSyncState?KS.cloudSyncState():{};return sync.status==="error"?'<div class="card trialReview" id="syncFailure" role="alert"><b>'+ui("Enregistrement du compte bloqué")+'</b><p>'+esc(sync.error)+'</p><p>'+ui("Ne fermez pas cet onglet avant d’avoir téléchargé votre copie. Ne remplacez pas automatiquement la version d’une autre session.")+'</p><button id="recoverWorkspaceBtn">'+ui("Télécharger ma copie locale JSON")+'</button></div>':"";}
function downloadLocalRecovery(){const clean=window.KlirAuth.workspaceRecovery?window.KlirAuth.workspaceRecovery(KS.S):window.KlirSecurity.cleanState(KS.S);const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(clean,null,2)],{type:"application/json;charset=utf-8"}));a.download="klir-copie-locale.json";a.click();}
window.addEventListener("klir-sync-error",()=>{const page=document.querySelector(".page");if(!page)return;const old=document.getElementById("syncFailure");if(old)old.remove();page.insertAdjacentHTML("afterbegin",syncFailureBanner());const button=document.getElementById("recoverWorkspaceBtn");if(button)button.onclick=downloadLocalRecovery;});
function isAdminSession(){
  return !!(authState.user&&authState.admin===true&&KS.S&&KS.S.demo!==true);
}
var ui = function(fr){
  var I;
  try { I = typeof window !== "undefined" ? window.KlirI18n : null; } catch (error) { I = null; }
  if (I && typeof I.t === "function") return I.t(fr);
  return fr;
}
function shell(body,active){
  const G=[["",[["dashboard","Tableau de bord"]]],["Prospection",[["prospecting/new","Nouvelle recherche"],["prospecting/searches","Historique"],["prospects","Prospects"],["radar","Radar de prospects"],["lists","Listes intelligentes"]]],["Client idéal",[["icp","Profil client idéal"]]],["CRM",[["crm/companies","Entreprises"],["crm/contacts","Contacts"],["crm/leads","Pistes"],["crm/deals","Affaires"],["crm","Activités"]]],["Assistant",[["ai","Assistant IA"],["copilot","Copilote commercial"]]],["Relances",[["outreach/messages","Messages"],["campaigns","Campagnes"]]],["Klir Web IA",[["webai/projects","Projets"],["webai/audits","Audits"],["webai/proposals","Propositions"],["webai/templates","Modèles"]]],["Projets",[["projects","Dossiers"]]],["Mon compte",[["profile","Session locale"],["abonnement","Abonnement"],["tarifs","Tarifs"]]],["",[["analytics","Analytique"],["settings","Réglages"]]],["Outils",[["import","Importation"]]]];
  if(isAdminSession()){const account=G.find((group)=>group[1].some((item)=>item[0]==="settings"));if(account&&!account[1].some((item)=>item[0]==="admin"))account[1].push(["admin","Administration"]);}
  const unread=KS.S.notifications.filter(n=>!n.read).length;
  return `<div class="lay"><div id="sideOverlay"></div><aside class="side" id="sideNav"><div class="brand"><img src="icons/logo.png" alt="KLIRProspect" width="960" height="253"><span>${ui("by Klirline")}</span></div>
  ${G.map(([group,items])=>`${group?`<div class="gtitle">${ui(group)}</div>`:""}${items.map(([k,l])=>`<a href="#/${k}" class="${active===k?"on":""}">${ui(l)}</a>`).join("")}`).join("")}
  <div class="sfoot" style="border-top:1px solid #262c5e;padding-top:10px"><a href="#/profile" class="${active==="profile"?"on":""}">${ui("Mon profil")}</a><a href="#/landing">${ui("Site")}</a><button id="logoutBtn" title="${ui("Fermer votre session sur cet appareil")}">${ui("Se déconnecter")}</button></div></aside>
  <main class="main"><header class="top"><button id="menuBtn" type="button" aria-label="${ui("Menu")}" aria-controls="sideNav" aria-expanded="false"><span class="ico ico-menu" aria-hidden="true"></span></button>${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<b>${hx(KS.S.org?ui(KS.S.org.name):"—")}</b><button class="aiBtn" data-nav="#/ai">${ui("Demander à Klir")}</button><button id="notifBtn" type="button" title="${ui("Notifications")}" aria-label="${ui("Notifications")}"><span class="ico ico-bell" aria-hidden="true"></span>${unread?` ${unread}`:""}</button><span class="pill" title="${ui("Crédits : recherche 5 + 1 par 10 résultats demandés, seulement si la collecte est complète et contient des fiches. Enrichissement 2, message IA 1. L'export ne débite pas de crédit. Forfaits et packs : menu Abonnement.")}">${ui("Crédits")} ${KS.S.credits?KS.S.credits.balance:0}</span><span class="top-spacer"></span><span class="pill" title="${ui("Compte connecté")}">${hx(KS.S.user?KS.S.user.email:"")}</span>${KS.S.demo?'<span class="pill" title="'+ui("Démonstration locale. Cette session n’interroge pas OpenStreetMap.")+'">'+ui("CET APPAREIL")+'</span>':'<span class="pill" title="'+ui("Session de compte connectée.")+'">'+ui("COMPTE")+'</span>'}<button id="topProfileBtn" title="${ui("Voir mon profil")}">${ui("Mon profil")}</button><button id="topLogoutBtn" title="${ui("Fermer votre session sur cet appareil")}">${ui("Se déconnecter")}</button></header><div class="page">${syncFailureBanner()}${body}</div></main><div id="modal"></div><button id="fab" data-nav="#/ai">${ui("Que voulez-vous faire ?")}</button></div>`;
}
function render(){
  if(window.KlirAuth&&window.KlirAuth.state().callbackError)return vAuthError();
  if(location.hash==="#/reset-password"&&!authState.user&&!(window.KlirAuth&&window.KlirAuth.state().pending))return vRecoverySessionRequired();
  const h=(location.hash||"#/landing").replace("#/","");
  const m=h.match(/([^\/]+)(\/(.+))?/)||[]; const page=m[1], arg=m[3];
  if(window.KlirAuth&&window.KlirAuth.state().pending&&page!=="auth")return nav("/auth/confirm");
  if(authState.user&&authState.passwordRecovery&&!(window.KlirAuth&&window.KlirAuth.state().pending)&&page!=="reset-password")return nav("/reset-password");
  if(page==="demo"){if(authState.user)return nav("/dashboard");KS.startDemo();return nav("/dashboard");}
  if(page==="team"||page==="api"||(page==="admin"&&!isAdminSession()))return nav("/settings");
  if(page==="abonnement"&&!authState.user&&!window.KlirStore.S.user)return nav("/login/abonnement");
  if(!window.KlirStore.S.user&&!["landing","login","register","forgot","reset-password","auth","offre","version","guide","tarifs","conditions"].includes(page))return nav("/landing");
  if(page==="landing")return vLanding();
  if(page==="offre")return vOffre(arg);
  if(page==="tarifs"&&window.KlirBilling)return window.KlirBilling.viewTarifs(App);
  if(page==="conditions"&&window.KlirBilling)return window.KlirBilling.viewConditions(App);
  if(page==="version")return vVersion();
  if(page==="guide")return vGuide();
  if(page==="login"||page==="register")return vAuth(page,arg);
  if(page==="forgot")return vForgot();
  if(page==="reset-password")return vResetPassword();
  if(page==="auth")return vAuthCallback();
  if(page==="onboarding")return vOnb();
  const b=App;
  if(page==="dashboard")b.innerHTML=shell(vDash(),"dashboard");
  else if(page==="prospecting"){
    if(arg==="new"||!arg)b.innerHTML=shell(vNew(),"prospecting/new");
    else if(arg==="searches")b.innerHTML=shell(vSearches(),"prospecting/searches");
    else if(arg.startsWith("results")){curSearch=arg.split("/")[1];b.innerHTML=shell(vResults(curSearch),"prospecting/searches");}
    else b.innerHTML=shell(vSearches(),"prospecting/searches");
  }
  else if(page==="prospects")b.innerHTML=shell(vProspects(),"prospects");
  else if(page==="crm"){const sub=arg||"activities";
    if(sub==="companies")b.innerHTML=shell(vCrmCompanies(),"crm/companies");
    else if(sub==="contacts")b.innerHTML=shell(vCrmContacts(),"crm/contacts");
    else if(sub==="leads")b.innerHTML=shell(vCrmLeads(),"crm/leads");
    else if(sub==="deals")b.innerHTML=shell(vCrmDeals(),"crm/deals");
    else b.innerHTML=shell(vCrmActivities(),"crm");}
  else if(page==="copilot")b.innerHTML=shell(vCopilotPage(),"copilot");
  else if(page==="outreach")b.innerHTML=shell(vMessages(),"outreach/messages");
  else if(page==="radar")b.innerHTML=shell(vRadar(),"radar");
  else if(page==="icp")b.innerHTML=shell(vIcp(),"icp");
  else if(page==="lists")b.innerHTML=shell(vLists(),"lists");
  else if(page==="import")b.innerHTML=shell(vImport(),"import");
  else if(page==="api")b.innerHTML=shell(vApi(),"api");
  else if(page==="campaigns")b.innerHTML=shell(vCamp(),"campaigns");
  else if(page==="ai")b.innerHTML=shell(vAI(),"ai");
  else if(page==="analytics")b.innerHTML=shell(vAnalytics(),"analytics");
  else if(page==="admin")b.innerHTML=shell(vAdmin(),"admin");
  else if(page==="settings")b.innerHTML=shell(vSettings(),"settings");
  else if(page==="webai")b.innerHTML=shell(window.WebAI?window.WebAI.view(arg||"projects"):"<p>"+ui("Chargement…")+"</p>","webai/"+String(arg||"projects").split("/")[0]);
  else if(page==="projects")b.innerHTML=shell(window.KlirProjects?window.KlirProjects.view(""):"<p>"+ui("Chargement…")+"</p>","projects");
  else if(page==="project")b.innerHTML=shell(window.KlirProjects?window.KlirProjects.view(arg||""):"<p>"+ui("Chargement…")+"</p>","projects");
  else if(page==="team")b.innerHTML=shell(window.KlirTeam?window.KlirTeam.view():"<p>"+ui("Chargement…")+"</p>","team");
  else if(page==="profile")b.innerHTML=shell(vProfile(),"profile");
  else if(page==="abonnement"&&window.KlirBilling){b.innerHTML=shell(window.KlirBilling.accountShell(),"abonnement");window.KlirBilling.viewAbonnement(document.getElementById("kpAbonnement"));}
  else b.innerHTML=shell(vDash(),"dashboard");
  const doLogout=()=>leaveAccount();
  const lo=document.getElementById("logoutBtn"); if(lo)lo.onclick=doLogout;
  const tlo=document.getElementById("topLogoutBtn"); if(tlo)tlo.onclick=doLogout;
  const tp=document.getElementById("topProfileBtn"); if(tp)tp.onclick=()=>nav("/profile");
  const mb=document.getElementById("menuBtn");const sn=document.getElementById("sideNav");const ov=document.getElementById("sideOverlay");
  if(mb&&sn){const setOpen=open=>{sn.classList.toggle("open",open);mb.setAttribute("aria-expanded",open?"true":"false");if(ov)ov.classList.toggle("show",open);};mb.onclick=()=>setOpen(!sn.classList.contains("open"));if(ov)ov.onclick=()=>setOpen(false);sn.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>setOpen(false)));}
  bind();
}
function vProfile(){
  const connected=authState.user&&authState.profile;
  if(!connected)return `<h1>${ui("Mon profil")}</h1><div class="card"><p><b>${ui("Démonstration locale")}</b></p><p><small>${ui("Les données restent limitées à cet onglet.")}</small></p><div class="rowb"><a class="cta" href="#/register">${ui("Créer un compte vérifié")}</a><button id="profLogout">${ui("Effacer et quitter")}</button></div></div>`;
  const name=esc(authState.profile.display_name||"");
  const email=esc(authState.user.email||"");
  const verified=authState.user.email_confirmed_at?"vérifié":"à vérifier";
  const stash=KS.peekDemoStash?KS.peekDemoStash():null;
  const stashCount=stash&&Array.isArray(stash.searches)?stash.searches.length:0;
  return `<h1>${ui("Mon profil")}</h1><div class="card"><label>${ui("Nom affiché")}<input id="profileName" maxlength="120" value="${name}"></label><p><small>${email} • e-mail ${verified}</small></p><p><small>${ui("Les recherches, prospects et données CRM de ce compte sont enregistrés. Connectez-vous avec le même compte sur un autre ordinateur pour retrouver les mêmes informations.")}</small></p><div class="rowb"><button class="cta" id="profileSave" type="button">${ui("Enregistrer")}</button><button class="sync" id="profileResync" type="button" aria-busy="${resyncing?"true":"false"}">${resyncing?"Resynchronisation…":"Resynchroniser mes données"}</button>${stashCount?`<button id="profileMigrate" type="button">Copier ${stashCount} recherche(s) démo vers ce compte</button>`:""}<button id="profLogout" type="button">${ui("Se déconnecter")}</button></div><p id="profileMsg" role="status">${esc(profileNotice)}</p></div><div class="card demoB"><h3>${ui("Supprimer définitivement le compte")}</h3><p><small>${ui("Le mot de passe est redemandé, les sessions sont révoquées, puis le compte Auth, son profil et ses données sont supprimés.")}</small></p><label>${ui("Mot de passe actuel")}<input id="deletePassword" type="password" autocomplete="current-password"></label><label>${ui("Écrivez SUPPRIMER")}<input id="deleteConfirm" autocomplete="off"></label><button id="deleteAccount">${ui("Supprimer mon compte")}</button></div>`;
}
function vLanding(){if(trialPreview()){App.innerHTML=`<div class="land"><nav class="land-nav" aria-label="${ui("Navigation principale")}"><a class="land-brand" href="#/landing"><img src="icons/logo.png" alt="KLIRProspect" width="960" height="253"></a><div class="land-actions">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<a href="#/login">${ui("Connexion")}</a><a href="#/register">${ui("Inscription")}</a><a class="cta" href="#/demo">${ui("Démo")}</a><a href="#/tarifs">${ui("Tarifs")}</a></div></nav>
<header class="hero"><h1>${ui("Recherchez des restaurants et des cafés, puis organisez vos suivis.")}</h1><p>${ui("Cette prévisualisation lit le catalogue Overture 2026-10-21.0 : restaurants et cafés accueillant du public, dans trois cercles de 2,2 km autour des centres de Montréal, Laval et Québec. Pas les villes entières, pas Toronto, Paris ou Lyon, pas une couverture mondiale. Le site public interroge OpenStreetMap sur un autre périmètre.")}</p>
<div class="ctaRow"><button class="cta big" data-nav="#/demo">${ui("Voir l'interface sans recherche")}</button><a class="ghost big" href="#/guide">${ui("Lire les limites")}</a></div><p class="reassure">${ui("La démonstration n'interroge pas Overture • Session limitée à cet onglet")}</p></header>
<section class="grid4" id="demo">
<div class="card"><h3>${ui("Périmètre du pilote")}</h3><p>${ui("Maximum 40 fiches par recherche. Un champ vide reste vide. Aucun nom, téléphone ou courriel n'est inventé.")}</p></div>
<div class="card"><h3>${ui("Un score n'est pas une vérification")}</h3><p>${ui("Une mention « à revoir » ou « non vérifiée » n'établit ni la taille, ni l'indépendance, ni un besoin commercial.")}</p></div>
<div class="card"><h3>${ui("Gardez une liste de travail")}</h3><p>${ui("Ajoutez les fiches au CRM avec une note et une prochaine action. Cela ne contacte aucune entreprise.")}</p></div>
<div class="card"><h3>${ui("Préparez, n'envoyez pas")}</h3><p>${ui("Aucun courriel commercial n'est envoyé pendant cet essai.")}</p></div></section>
<section class="card demo"><h3>${ui("Achat fermé")}</h3><p>${ui("Aucun prix commercial n'est retenu sur cette page. Il n'y a plus de plafond mensuel de recherches : le solde de crédits est la limite. Un garde-fou anti-abus limite chaque compte à 30 recherches par heure et 200 par jour. © Overture Maps et fournisseurs.")}</p></section>
<section class="card"><h2>${ui("Préparer la première recherche")}</h2><p>${ui("Le guide décrit le segment, les trois cercles et l'enregistrement. Le pilote payant n'est pas ouvert.")}</p><a class="cta" href="#/guide">${ui("Lire le guide de l'essai")}</a></section>
<footer>© Klirline — Prévisualisation régionale Overture · <a href="#/guide">${ui("Guide")}</a> · <a href="#/offre">${ui("Offre et données")}</a> · <a href="#/version">${ui("Version")}</a></footer></div>`;return;}App.innerHTML=`<div class="land"><nav class="land-nav" aria-label="${ui("Navigation principale")}"><a class="land-brand" href="#/landing"><img src="icons/logo.png" alt="KLIRProspect" width="960" height="253"></a><div class="land-actions">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<a href="#/login">${ui("Connexion")}</a><a href="#/register">${ui("Inscription")}</a><a class="cta" href="#/demo">${ui("Démo")}</a><a href="#/tarifs">${ui("Tarifs")}</a></div></nav>
<header class="hero"><h1>${ui("Recherchez des entreprises locales et organisez vos suivis.")}</h1><p>${ui("Pour les petites agences et les entreprises de services : recherchez des entreprises dans le catalogue Overture Maps, sélectionnez les fiches utiles et préparez vos prochaines relances dans un même espace. Une fiche ne prouve pas l'intérêt d'une entreprise pour votre offre.")}</p>
<div class="ctaRow"><button class="cta big" data-nav="#/demo">${ui("Voir l'interface sans recherche")}</button><button class="ghost big" data-scroll="demo">${ui("Lire les limites")}</button></div><p class="reassure">${ui("La démonstration n'interroge aucune source • Session limitée à cet onglet")}</p></header>
<section class="grid4" id="demo">
<div class="card"><h3>${ui("Repérez des entreprises")}</h3><p>${ui("Décrivez le type d'entreprise. KlirProspect interroge un catalogue Overture Maps (version 2026-10-21.0) pour sept villes : Montréal, Laval, Québec, Toronto, Paris, Lyon et Marseille. Un autre lieu n'est pas remplacé par Montréal. Pas une couverture mondiale.")}</p></div>
<div class="card"><h3>${ui("Priorisez sans confondre le score")}</h3><p>${ui("Un score aide à examiner une fiche. Il ne prouve pas un recrutement, une expansion ou une vérification du contact.")}</p></div>
<div class="card"><h3>${ui("Gardez une liste de travail")}</h3><p>${ui("Ajoutez les fiches à un pipeline local. Cela ne contacte aucune entreprise.")}</p></div>
<div class="card"><h3>${ui("Préparez, n'envoyez pas")}</h3><p>${ui("Un brouillon de message reste dans l'application. Aucun courriel commercial n'est envoyé.")}</p></div></section>
<section class="card demo"><h3>${ui("Pilote commercial")}</h3><p>${ui("La démonstration montre l'interface et n'envoie aucune requête. Les forfaits Gratuit et Starter et leurs prix sont publiés sur la page")} <a href="#/tarifs">${ui("Tarifs")}</a>. ${ui("© Overture Maps Foundation et fournisseurs. Aucun nom, téléphone ou courriel n'est inventé.")}</p></section>
<section class="card"><h2>${ui("Préparer votre première utilisation")}</h2><p>${ui("Consultez le guide pour comprendre la recherche, les crédits, l'enregistrement et l'export. Les forfaits, les prix et les conditions de vente sont publiés sur la page")} <a href="#/tarifs">${ui("Tarifs")}</a>.</p><a class="cta" href="#/guide">${ui("Lire le guide de démarrage")}</a></section>
<footer>© Klirline — ${ui("Prospection et préparation des suivis")} · <a href="#/guide">${ui("Guide")}</a> · <a href="#/offre">${ui("Offre et données")}</a> · <a href="#/version">${ui("Version")}</a></footer></div>`;}
function vGuide(){if(trialPreview()){App.innerHTML=`<main class="land card" style="max-width:820px;margin:24px auto"><h1>${ui("Essai gratuit accompagné — 15 minutes")}</h1><p>${ui("Cinq utilisateurs, achat fermé. Restaurants et cafés accueillant du public, restauration rapide comprise. Ni taille, ni indépendance, ni besoin commercial établis.")}</p><p>${ui("Trois cercles de 2,2 km seulement : Montréal (45.5017, −73.5673), Laval (45.6066, −73.7124), Québec (46.8139, −71.2080). Source Overture 2026-10-21.0 ; pas les villes entières.")}</p><ol><li>${ui("Connectez-vous à votre propre compte Test, puis demandez 10 restaurants dans une des trois zones.")}</li><li>${ui("Lisez « à revoir » ou « non vérifiée » avant de sélectionner jusqu’à trois candidats. Champs vides et absence d’annotation ne constituent pas une preuve.")}</li><li>${ui("Ajoutez au CRM une note et une prochaine action documentaire. Rechargez pour vérifier l’enregistrement.")}</li><li>${ui("Exportez le suivi CSV et retrouvez l’annotation, la provenance et votre note.")}</li><li>${ui("Expliquez les difficultés rencontrées et si vous souhaiteriez réutiliser l’outil.")}</li></ol><p>${ui("Aucun appel, courriel ou campagne pendant l’essai. Aucun engagement payant. Les crédits affichés sont des unités de test ; vide, partiel et erreur ne sont pas facturés. En cas d’interruption, reprenez les mêmes paramètres pour récupérer le reçu.")}</p><p>${ui("Récupération des résultats par reçu : 90 jours ; reçus conservés. Les notes et suivis du compte ne sont pas effacés par un changement de catalogue.")}</p><a class="cta" href="#/prospecting/new">${ui("Commencer avec l’accompagnant")}</a> <a href="#/login">${ui("Connexion")}</a></main>`;return;}App.innerHTML=`<div class="land"><nav class="land-nav" aria-label="${ui("Navigation principale")}"><a class="land-brand" href="#/landing"><img src="icons/logo.png" alt="KLIRProspect" width="960" height="253"></a><div class="land-actions">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<a href="#/landing">${ui("Accueil")}</a><a href="#/offre">${ui("Offre")}</a><a href="#/demo">${ui("Démo")}</a><a href="#/tarifs">${ui("Tarifs")}</a></div></nav><main class="card" style="margin:24px auto;max-width:820px"><h1>${ui("Première recherche et premier prospect enregistré")}</h1>
<p>${ui("La démonstration présente une interface vide et ne lance aucune recherche réelle. Pour rechercher, vous devez utiliser un compte autorisé dans le pilote de test.")}</p>
<ol><li><h2>${ui("Définir la recherche")}</h2><p>${ui("Dans « Nouvelle recherche », choisissez le secteur, la ville et une quantité maximale de 10 à 40 fiches. Les villes proposées sont Montréal, Laval, Québec, Toronto, Paris, Lyon et Marseille. Un lieu absent, introuvable, ambigu ou hors de ces sept villes n'est jamais remplacé par Montréal : la recherche ne part pas. Paris sans autre précision désigne Paris, Île-de-France ; Paris au Texas ou en Ontario demande une confirmation. La recherche porte sur le périmètre affiché, sans garantie de couverture exhaustive. Pas une couverture mondiale.")}</p></li>
<li><h2>${ui("Vérifier les paramètres et les crédits")}</h2><p>${ui("Relisez le récapitulatif et les paramètres avancés avant de lancer. Le tarif est de 5 crédits plus 1 par tranche de 10 fiches demandées : 10 coûte 6 crédits, 30 coûte 8 crédits et 40 coûte 9 crédits. Les crédits sont réservés avant la collecte. Une collecte complète avec fiches confirme le débit ; un résultat vide, partiel ou en erreur libère la réservation et rend les crédits. Chaque lancement compte dans le garde-fou anti-abus (30 par heure, 200 par jour). Le volume demandé reste un maximum.")}</p></li>
<li><h2>${ui("Examiner les résultats")}</h2><p>${ui("Ouvrez une fiche et vérifiez les informations publiées. Un champ vide signifie que l'information manque dans la source. Un site absent de la source peut exister. La date de collecte n'est pas une date de vérification ; un score est une aide à l'examen, sans garantie d'intérêt commercial.")}</p></li>
<li><h2>${ui("Enregistrer et organiser")}</h2><p>${ui("Sélectionnez les fiches utiles et ajoutez-les au CRM. Ouvrez le lead pour conserver une note, son statut, sa prochaine action et la date de suivi. Avant de vous déconnecter, vérifiez qu'aucune erreur de synchronisation n'est affichée.")}</p></li>
<li><h2>${ui("Préparer un suivi")}</h2><p>${ui("Les messages préparés sont des brouillons à relire. Aucun courriel commercial n'est envoyé par l'application. Vérifiez vous-même les coordonnées et les conditions applicables avant tout contact externe.")}</p></li>
<li><h2>${ui("Exporter et retrouver le travail")}</h2><p>${ui("Exportez les fiches sélectionnées au format CSV UTF-8 (aucun fichier Excel natif proposé). Contrôlez les noms, les accents et les coordonnées dans le fichier. Reconnectez-vous avec le même compte pour vérifier que recherches et suivis sont conservés ; l'espace de démonstration reste séparé.")}</p></li></ol>
<h2>${ui("Données et limites")}</h2><p>${ui("Source : catalogue Overture Maps 2026-10-21.0, © Overture Maps Foundation et fournisseurs, licences des fournisseurs (notamment CDLA-Permissive-2.0) : voir")} <a href="https://docs.overturemaps.org/attribution/" target="_blank" rel="noopener noreferrer">${ui("l'attribution Overture")}</a>. ${ui("Conservez l'attribution lors de la réutilisation ou du partage des données et consultez les conditions de licence. Aucun nom, téléphone ou courriel absent n'est inventé.")}</p>
<h2>${ui("Forfaits et support")}</h2><p>${ui("Les forfaits, leurs prix et les crédits inclus sont publiés sur la page")} <a href="#/tarifs">${ui("Tarifs")}</a> ; ${ui("les")} <a href="#/conditions">${ui("conditions de vente")}</a> ${ui("précisent l'annulation et les remboursements. Support :")} <a href="mailto:contact@klirline.ca">${ui("contact@klirline.ca")}</a>. ${ui("Responsable de la protection des renseignements personnels : voir la")} <a href="/confidentialite">${ui("politique de confidentialité")}</a>. ${ui("Aucun rendez-vous ni abonnement n'est réservé depuis cette page.")}</p><p><a class="cta" href="#/demo">${ui("Explorer la démonstration")}</a> · <a href="#/offre">${ui("Lire les règles des crédits")}</a></p></main></div>`;}
function vOffre(arg){if(trialPreview()){App.innerHTML=vTrialOffer();bindTrialCheckout(arg);return;}App.innerHTML=`<div class="land"><nav class="land-nav" aria-label="${ui("Navigation principale")}"><a class="land-brand" href="#/landing"><img src="icons/logo.png" alt="KLIRProspect" width="960" height="253"></a><div class="land-actions">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<a href="#/login">${ui("Connexion")}</a><a href="#/offre">${ui("Offre")}</a><a href="#/version">${ui("Version")}</a><a href="#/tarifs">${ui("Tarifs")}</a></div></nav><main class="card" style="margin:24px auto;max-width:820px"><h1>${ui("Offre, crédits et données")}</h1><p>${ui("KlirProspect repère des entreprises dans un catalogue Overture Maps (version 2026-10-21.0). © Overture Maps Foundation et fournisseurs ; licences des fournisseurs, notamment CDLA-Permissive-2.0. Ce n'est pas un registre officiel d'entreprises et cela ne garantit pas qu'un contact est joignable. Sept villes seulement : Montréal, Laval, Québec, Toronto, Paris, Lyon et Marseille. Un lieu refusé à la validation ne réserve aucun crédit et n'interroge pas une autre ville. Pas une couverture mondiale.")}</p><h2>${ui("Prix d'une recherche")}</h2><p>${ui("Le tarif est 5 + 1 crédit par tranche de 10 résultats demandés (")}<code>${ui("5 + ceil(quantité / 10)")}</code>). ${ui("La quantité maximale est comprise entre 10 et 40. Une demande de 30 entreprises coûte 8 crédits. Le nombre de fiches reçu dépend des données disponibles. Ce débit a lieu seulement pour une collecte complète qui contient des fiches.")}</p><h2>${ui("Limites d'usage")}</h2><p>${ui("Il n'y a pas de plafond mensuel de recherches : le solde de crédits est la seule limite d'usage. Une erreur technique, une collecte vide et une collecte partielle, avec ou sans fiches, ne débitent pas de crédit. Un garde-fou anti-abus limite chaque compte à 30 lancements par heure et 200 par jour. Le solde de crédits n'est pas rechargé automatiquement.")}</p><h2>${ui("Ce qui reste inconnu")}</h2><p>${ui("Un champ absent reste vide. La taille absente s'affiche « Non renseigné ». La date affichée est la date de collecte, pas une date de vérification. Deux entreprises homonymes restent distinctes tant qu'un téléphone, un courriel, un domaine ou une adresse de rue publiés ne concordent pas.")}</p><h2>${ui("Répétition")}</h2><p>${ui("Un double envoi de la même action de recherche ou de radar ne débite pas une seconde fois. Une nouvelle recherche, même avec le même texte, est une nouvelle action.")}</p><h2>${ui("Pilote")}</h2><p>${ui("Le radar suit la même règle : une collecte complète avec fiches débite 5 crédits et compte comme une recherche du mois. Une collecte partielle, vide ou en erreur ne débite rien et ne compte pas. La démonstration et une session sans compte sont refusées avant l'appel, pour qu'un bouton local ne lance aucune recherche. Ce garde-fou n'est pas un contrôle de sécurité. Le solde affiché dans le navigateur n'est pas un paiement.")}</p><h2>${ui("Paiement et support")}</h2><p>${ui("Une recherche ou un radar lancé depuis un compte réserve le montant sur le registre du compte avant d'interroger le catalogue, puis le confirme seulement si la collecte est complète et contient des fiches. L'abonnement se prend depuis la page")} <a href="#/tarifs">${ui("Tarifs")}</a> ${ui("(paiement sécurisé par Stripe). Support :")} <a href="mailto:contact@klirline.ca">${ui("contact@klirline.ca")}</a>. ${ui("Responsable de la protection des renseignements personnels : voir la")} <a href="/confidentialite">${ui("politique de confidentialité")}</a>. ${ui("Cette page n'est pas un avis juridique.")}</p><p><a href="#/landing">${ui("Retour")}</a></p></main></div>`;}
function versionSupabaseLabel(info){const source=info&&info.supabaseSource||"absent";const host=info&&info.supabaseHost?String(info.supabaseHost):"";if(source==="env"){const label=info.environment==="production"?"base de production":info.environment==="preview"?"base de test":"base configurée";return host?label+" ("+host+")":label;}if(source==="production-blocked")return "base de production écartée";if(source==="public-site")return host?"base du site public ("+host+")":"base du site public";return "base non configurée";}
function vVersion(){App.innerHTML=`<div class="land"><nav class="land-nav" aria-label="${ui("Navigation principale")}"><a class="land-brand" href="#/landing"><img src="icons/logo.png" alt="KLIRProspect" width="960" height="253"></a><div class="land-actions">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<a href="#/landing">${ui("Accueil")}</a><a href="#/offre">${ui("Offre")}</a><a href="#/tarifs">${ui("Tarifs")}</a></div></nav><main class="card" style="margin:24px auto;max-width:820px"><h1>${ui("Version servie")}</h1><p id="buildMeta">${ui("Lecture de la version…")}</p><p><a href="#/landing">${ui("Retour")}</a></p></main></div>`;fetch("build.json",{headers:{Accept:"application/json"}}).then(function(response){if(!response.ok)throw new Error("introuvable");return response.json();}).then(function(info){const el=document.getElementById("buildMeta");if(!el)return;el.textContent="Commit "+(info.commit||"inconnu")+" · environnement "+(info.environment||"inconnu")+" · "+versionSupabaseLabel(info)+" · compilé le "+(info.builtAt||"date inconnue")+".";}).catch(function(){const el=document.getElementById("buildMeta");if(el)el.textContent="La version compilée est introuvable. Le site sert peut-être une copie sans build.json.";});}
// Retour après connexion : liste blanche de pages (jamais une URL libre).
const AUTH_RETURN={abonnement:{path:"/abonnement",note:"Connectez-vous pour gérer votre abonnement."}};
// En-tête des pages de connexion : logo, promotion, installation de l'app.
const AUTH_PROMO="200 crédits offerts à l’inscription — trouvez vos prochains clients B2B en quelques minutes.";
function authBrand(){return `<div class="auth-brand"><a href="#/landing"><img src="icons/logo.png" alt="KlirProspect" width="960" height="253"></a><p class="auth-promo">${AUTH_PROMO}</p><p><small>Sans carte de crédit. <a href="/confidentialite">${ui("Confidentialité")}</a></small></p><button type="button" class="ghost" data-install-app hidden>${ui("Installer l’application")}</button></div>`;}
// Installation PWA (Android / Chrome) : le bouton n'apparaît que si le navigateur le propose.
let installPrompt=null;
function syncInstall(){if(typeof document==="undefined"||!document.querySelectorAll)return;for(const b of document.querySelectorAll("[data-install-app]"))b.hidden=!installPrompt;}
if(typeof window!=="undefined"&&typeof window.addEventListener==="function"&&typeof document!=="undefined"&&typeof document.addEventListener==="function"){
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();installPrompt=event;syncInstall();});
window.addEventListener("appinstalled",()=>{installPrompt=null;syncInstall();});
document.addEventListener("click",async event=>{const b=event.target&&event.target.closest&&event.target.closest("[data-install-app]");if(!b||!installPrompt)return;const p=installPrompt;installPrompt=null;syncInstall();try{await p.prompt();}catch(_){}});
if(typeof navigator!=="undefined"&&"serviceWorker" in navigator&&location.protocol==="https:")window.addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js",{scope:"/"}).catch(()=>{});});
}
function vAuth(mode,arg){const back=mode==="login"&&Object.prototype.hasOwnProperty.call(AUTH_RETURN,arg||"")?AUTH_RETURN[arg]:null;if(!authState.configured){const register=mode==="register";App.innerHTML=`<div class="auth">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<div class="card"><h2>${register?ui("Inscription"):ui("Connexion")}</h2><p>${ui("Les comptes ne sont pas encore disponibles sur cette version. Vous pouvez explorer la démonstration sans recherche réelle.")}</p><p><a class="cta" href="#/demo">${ui("Démo")}</a></p><p>${register?'<a href="#/login">'+ui("Déjà inscrit ?")+'</a>':'<a href="#/register">'+ui("Créer un compte")+'</a>'}</p></div></div>`;return;}const register=mode==="register";App.innerHTML=`<div class="auth">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<form class="card" id="authForm">${authBrand()}<h2>${register?ui("Créer mon compte"):ui("Connexion")}</h2>${back?`<p class="demoB" role="status" id="authReturnNote">${back.note}</p>`:""}${register?'<label>'+ui("Nom affiché")+'<input id="authName" maxlength="120" autocomplete="name" required></label>':""}<label>${ui("E-mail")}<input id="authEmail" type="email" autocomplete="email" required></label><label>${ui("Mot de passe")}<input id="authPassword" type="password" minlength="12" autocomplete="${register?"new-password":"current-password"}" required></label><button class="cta" type="submit">${register?"S’inscrire":"Se connecter"}</button>${register?'<button type="button" id="resendBtn">'+ui("Renvoyer l’e-mail de vérification")+'</button>':""}<p id="authMsg" role="status"></p><p>${register?'<a href="#/login">'+ui("Déjà inscrit ?")+'</a>':'<a href="#/forgot">'+ui("Mot de passe oublié ?")+'</a> · <a href="#/register">'+ui("Créer un compte")+'</a>'}</p></form></div>`;const msg=document.getElementById("authMsg");syncInstall();document.getElementById("authForm").onsubmit=async event=>{event.preventDefault();const values={email:document.getElementById("authEmail").value,password:document.getElementById("authPassword").value,displayName:register?document.getElementById("authName").value:""};const result=register?await window.KlirAuth.signUp(values):await window.KlirAuth.signIn(values);if(result.error){msg.textContent=result.error.message;return;}if(register&&!result.data.session){msg.textContent="Vérifiez votre e-mail, puis cliquez sur Confirmer dans l’application.";return;}const next=await window.KlirAuth.initialize();await syncAuthState(next);nav(back?back.path:"/dashboard");};const resend=document.getElementById("resendBtn");if(resend)resend.onclick=async()=>{const result=await window.KlirAuth.resendSignUp(document.getElementById("authEmail").value);msg.textContent=result.error?result.error.message:"Si un compte est en attente, un nouvel e-mail a été envoyé.";};}
function vForgot(){App.innerHTML=`<div class="auth">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<form class="card" id="forgotForm"><h2>${ui("Mot de passe oublié")}</h2><p><small>${ui("Si le compte existe, un lien de récupération sera envoyé.")}</small></p><p><small>${ui("Ouvrez le lien reçu par courriel (seul le plus récent fonctionne), puis choisissez un nouveau mot de passe dans l’application. Ne partagez jamais ce lien.")}</small></p><label>${ui("E-mail")}<input id="fEmail" type="email" autocomplete="email" required></label><button class="cta" type="submit">${ui("Envoyer le lien")}</button><p id="fMsg" role="status"></p><p><a href="#/login">${ui("← Retour")}</a></p></form></div>`;document.getElementById("forgotForm").onsubmit=async event=>{event.preventDefault();let error;try{const result=await window.KlirAuth.sendRecovery(document.getElementById("fEmail").value);error=result.error;}catch(failure){error=failure;}document.getElementById("fMsg").textContent=window.KlirAuth.recoveryRequestMessage(error);};}
function vRecoverySessionRequired(){App.innerHTML=`<div class="auth">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<div class="card"><h2>${ui("Session de récupération requise")}</h2><p>${ui("Cette page seule ne permet pas de changer le mot de passe. Ouvrez le lien reçu dans l’onglet et le navigateur de la demande. Si vous connaissez votre mot de passe actuel, connectez-vous d’abord.")}</p><a class="cta" href="#/login">${ui("Se connecter")}</a> <a href="#/forgot">${ui("Demander un lien")}</a></div></div>`;}
function vResetPassword(){App.innerHTML=`<div class="auth">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<form class="card" id="resetForm"><h2>${ui("Nouveau mot de passe")}</h2><label>${ui("Mot de passe (12 caractères minimum)")}<input id="resetPassword" type="password" minlength="12" autocomplete="new-password" required></label><button class="cta" type="submit">${ui("Mettre à jour")}</button><p id="resetMsg" role="status"></p></form></div>`;document.getElementById("resetForm").onsubmit=async event=>{event.preventDefault();const result=await window.KlirAuth.updatePassword(document.getElementById("resetPassword").value);document.getElementById("resetMsg").textContent=result.error?result.error.message:"Mot de passe mis à jour. Vous pouvez continuer.";if(!result.error)setTimeout(()=>nav("/dashboard"),800);};}
function vAuthError(){App.innerHTML=`<div class="auth">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<div class="card"><h2>${ui("Lien non valide")}</h2><p id="authErrorMessage" role="alert"></p><button class="cta" id="newRecoveryLink">${ui("Demander un nouveau lien")}</button><button id="backToLogin">${ui("Retour à la connexion")}</button></div></div>`;document.getElementById("authErrorMessage").textContent=window.KlirAuth.state().callbackError;document.getElementById("newRecoveryLink").onclick=()=>{window.KlirAuth.dismissCallback();nav("/forgot");};document.getElementById("backToLogin").onclick=()=>{window.KlirAuth.dismissCallback();nav("/login");};}
function vAuthCallback(){const pending=window.KlirAuth.state().pending;if(!authState.configured){App.innerHTML=`<div class="auth">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<div class="card"><h2>${ui("Supabase non configuré")}</h2><p>${ui("Le lien ne peut pas être validé tant que les variables publiques de build sont absentes.")}</p><a class="cta" href="#/demo">${ui("Essayer la démo")}</a></div></div>`;return;}if(!pending){App.innerHTML=`<div class="auth">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<div class="card"><h2>${ui("Lien invalide")}</h2><p>${ui("Ce lien est absent ou déjà utilisé.")}</p><a href="#/login">${ui("Retour à la connexion")}</a></div></div>`;return;}const recovery=pending.type==="recovery";App.innerHTML=`<div class="auth">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<div class="card"><h2>${recovery?"Nouveau mot de passe":"Confirmer l’e-mail"}</h2><p><small>${ui("Le lien a été retiré de l’adresse. Cliquez pour terminer, afin qu’un préchargement de messagerie ne consomme pas le jeton.")}</small></p><button class="cta" id="confirmBtn">${recovery?"Continuer":"Confirmer mon e-mail"}</button><button id="dismissBtn">${ui("Ignorer")}</button><p id="confirmMsg" role="status"></p></div></div>`;document.getElementById("confirmBtn").onclick=async()=>{const result=await window.KlirAuth.completeCallback();const msg=document.getElementById("confirmMsg");if(result.error){msg.textContent=result.error.message;return;}const next=window.KlirAuth.state();await syncAuthState(next);nav(next.passwordRecovery?"/reset-password":"/dashboard");};document.getElementById("dismissBtn").onclick=()=>{window.KlirAuth.dismissCallback();nav("/login");};}
function vOnb(){App.innerHTML=`<div class="auth">${(typeof window!=="undefined"&&window.KlirI18n)?window.KlirI18n.switchHtml():""}<div class="card wide"><h2>${ui("Bienvenue — configurons Klir Prospect")}</h2>
<label>${ui("Nom de l'entreprise")}<input id="o1" placeholder="${ui("Nom de l'entreprise")}"></label><label>${ui("Secteur")}<input id="o2" placeholder="${ui("Secteur (ex: santé, technologie, tous secteurs)")}"></label><label>${ui("Localisation")}<input id="o3" placeholder="${ui("Localisation (ex: Montréal)")}"></label><label>${ui("Que vendez-vous ?")}<input id="o4" placeholder="${ui("Que vendez-vous ?")}"></label><label>${ui("Client idéal")}<input id="o5" placeholder="${ui("Client idéal ?")}"></label>
<button class="cta" id="onbBtn">${ui("Créer ma première recherche →")}</button></div></div>`;
document.getElementById("onbBtn").onclick=()=>{KS.S.org={name:document.getElementById("o1").value||"Ma PME",sector:document.getElementById("o2").value,city:document.getElementById("o3").value||"Montréal"};KS.S.prefill=`Je vends ${document.getElementById("o4").value||"mes services"} et je cherche ${document.getElementById("o5").value||"des PME à Montréal"}`;KS.save();KS.addActivity("Onboarding terminé");nav("/prospecting/new");};}
var ui = function(fr){
  var I;
  try { I = typeof window !== "undefined" ? window.KlirI18n : null; } catch (error) { I = null; }
  if (I && typeof I.t === "function") return I.t(fr);
  return fr;
}
function sizeLabel(range){return range?String(range):ui("Non renseigné");}
function stripeCheckoutEnabled(){const config=window.__KLIR_CONFIG__||{};if(window.KlirBilling&&window.KlirBilling.inAndroidApp&&window.KlirBilling.inAndroidApp())return false;return trialPreview()&&config.stripeTestCheckout===true&&config.environment==="preview";}
function vTrialOffer(){const open=stripeCheckoutEnabled();const signed=!!(authState.user&&authState.user.email);const button=open&&signed?'<button type="button" class="cta" id="stripeTestCheckoutBtn">'+ui("Continuer vers Stripe Checkout (mode test)")+'</button>':'<button type="button" disabled>'+ui("Paiement de démonstration indisponible")+'</button>';const note=open?"<p>"+ui("Si ce bouton est actif, il ouvre seulement un Checkout Stripe de test au montant serveur de 49 $ CA, pour un compte connecté de cette prévisualisation. Ce n'est pas une décision de prix commercial. Le serveur fixe le prix et n’active l’accès qu’après la confirmation Stripe. Cette page ne choisit ni le prix, ni le nombre de crédits, ni la réussite du paiement. Le solde de crédits reste la seule limite d'usage, avec le garde-fou anti-abus de 30 recherches par heure et 200 par jour. Les conditions commerciales restent à valider.")+"</p>":"<p>"+ui("Le raccordement Stripe de test est préparé, mais l’achat reste fermé dans cet assemblage. Aucune clé et aucun paiement ne partent de cette page.")+"</p>";return `<main class="land card" style="max-width:820px;margin:24px auto"><h1>${ui("Offre régionale, crédits et données")}</h1><p>${ui("Achat fermé hors prévisualisation de test. Le pilote accompagné reste en préparation ; les crédits affichés sont des unités de test.")}</p><section class="card"><h2>${ui("Pilote accompagné — démonstration")}</h2><p>${ui("Le montant technique Stripe de test, imposé par le serveur s'il est un jour activé, est 49 $ CA en paiement ponctuel pour une durée technique de 30 jours. Ce n'est pas le prix de vente : aucun prix commercial n'est retenu ici. Le nombre de recherches vendues reste à déterminer.")}</p>${note}<p id="stripeTestStatus" role="status"></p>${button}${open&&!signed?'<p><a href="#/login">'+ui("Connectez-vous")+'</a> pour préparer le paiement de test.</p>':""}</section><h2>${ui("Source et couverture")}</h2><p>${ui("Le parcours régional utilise Overture Maps, version 2026-10-21.0 : restaurants et cafés, dans trois cercles de rayon 2,2 km autour des centres proposés de Montréal, Laval et Québec. Maximum 40 fiches par recherche ; pas les villes entières ni une couverture mondiale.")}</p><p>${ui("Les identifiants, provenances, licences et annotations des fiches sont conservés dans le CRM et les exports. Une fiche non vérifiée reste non vérifiée ; un champ inconnu reste inconnu. Aucune garantie d'exhaustivité, d'actualité des coordonnées ou de résultat commercial.")}</p><h2>${ui("Crédits et limites actuels")}</h2><p>${ui("Le serveur calcule le coût : 5 + ceil(quantité / 10), soit 6 à 9 crédits selon la quantité demandée. Seule une recherche complète avec des fiches consomme des crédits. Vide, partiel et erreur libèrent la réservation ; une nouvelle tentative avec le même reçu ne débite pas deux fois.")}</p><p>${ui("Il n'y a plus de plafond mensuel : le nombre de recherches dépend du solde de crédits. Un garde-fou anti-abus limite chaque compte à 30 recherches par heure et 200 par jour. Le solde ne se recharge pas automatiquement.")}</p><h2>${ui("Services et conditions")}</h2><p>${ui("Recherche, sélection, CRM, notes, prochaines actions datées et export CSV. Aucun envoi de campagne inclus. Prix, crédits vendus, dates d'accès, support, confidentialité et remboursement restent à approuver avant paiement. Aucun renouvellement ni encaissement n'est activé.")}</p><p><a href="#/guide">${ui("Guide de l'essai")}</a> · <a href="#/landing">${ui("Accueil")}</a> · <a href="#/version">${ui("Version")}</a></p></main>`;}
function bindTrialCheckout(arg){const button=document.getElementById("stripeTestCheckoutBtn");if(button)button.onclick=async()=>{button.disabled=true;const status=document.getElementById("stripeTestStatus");if(status)status.textContent="Préparation du paiement de test…";const started=await window.KlirAuth.startStripeTestCheckout();if(!started||!started.ok||!started.url){if(status)status.textContent="Le serveur n’a pas ouvert de paiement. Aucun accès n’a été activé.";button.disabled=false;return;}location.assign(started.url);};if(arg==="retour"||arg==="annule"){const status=document.getElementById("stripeTestStatus");if(!status||!window.KlirAuth||!window.KlirAuth.confirmStripeTestCheckout)return;if(arg==="annule"){status.textContent="Paiement de test interrompu. Aucun accès n’a été activé.";return;}const sessionId=sessionStorage.getItem("klir_stripe_test_session")||"";status.textContent="Vérification du paiement par le serveur…";window.KlirAuth.confirmStripeTestCheckout(sessionId).then(function(result){if(!result||!result.ok){status.textContent="Le serveur n’a pas confirmé le paiement. Le solde de cette page n’a pas été modifié.";return;}if(result.active&&Number.isInteger(result.balance)){if(KS.S.credits)KS.S.credits.balance=result.balance;KS.save();status.textContent="Paiement de test confirmé par le serveur. Solde lu sur le compte : "+result.balance+" crédits. Le solde de crédits reste la limite d'usage.";sessionStorage.removeItem("klir_stripe_test_session");return;}status.textContent="Le serveur a répondu sans activer l’accès. Aucun crédit n’a été ajouté par cette page.";});}}
function serverDiagnosticText(result){
  const outcome=result&&result.outcome;
  if(outcome==="deja_en_cours")return "Une vérification est déjà en cours. Aucune recherche n’a été lancée.";
  if(outcome==="session_requise"||outcome==="session_expiree")return "Session expirée ou absente. Reconnectez-vous avec le compte admin. Aucune recherche n’a été lancée.";
  if(outcome==="compte_non_admin")return "Ce compte n’est pas administrateur. Ouvrez une session avec le compte admin. Aucune recherche n’a été lancée.";
  if(outcome==="environnement_refuse")return "Ce contrôle n’existe que sur la prévisualisation du projet Test. Aucune recherche n’a été lancée.";
  if(outcome==="panne")return "Le serveur n’a pas répondu. Aucune recherche n’a été lancée. Vous pouvez réessayer.";
  if(outcome==="fournisseur_absent")return "Le runner refuse d’aller plus loin : le fournisseur est absent. Aucune recherche n’a été lancée.";
  if(outcome==="role_trop_large")return "Le rôle serveur est plus large que prévu. Aucune recherche n’a été lancée.";
  if(outcome==="connecte"&&result.summary&&result.summary.jobsEnabled===false&&result.summary.billing==="refuse"&&result.summary.provider==="absent"&&result.summary.executed===false)return "Connexion limitée confirmée. Rôle attendu : klir_job_runner. Moteur désactivé. Facturation refusée. Fournisseur absent. Aucun job exécuté. Ceci n’est pas une recherche prête.";
  return "Réponse inattendue. Aucune recherche n’a été lancée.";
}
function serverDiagnosticCard(){
  const signed=!!(authState.user&&authState.user.email);
  const admin=authState.admin===true;
  const action=signed&&admin?'<button type="button" class="cta" id="serverDiagnosticBtn">'+ui("Vérifier la connexion serveur")+'</button> <button type="button" id="serverCycleBtn">'+ui("Lancer un cycle")+'</button>':signed?'<p><a href="#/login">Ouvrez une session avec le compte admin</a>. Ce compte n’est pas autorisé à lancer le diagnostic.</p>':'<p><a href="#/login">Connectez-vous avec le compte admin</a> pour vérifier la connexion.</p>';
  return `<div class="card" id="serverDiagnostic"><h3>${ui("Connexion serveur")}</h3><p>${ui("Contrôle de la session actuelle vers le runner de Test. Il ne lance pas de recherche, n’active pas le moteur et ne débite aucun crédit.")}</p>${action}<p id="serverDiagnosticStatus" role="status"></p>${signed&&admin?'<p><small>« Lancer un cycle » envoie seulement { action: "cycle" } au runner Test. La page ne choisit aucun job : le serveur traite le job approuvé posé dans KLIR_JOB_TEST_JOB_ID, sinon la file normale de Test.</small></p><pre id="serverCycleResult" aria-live="polite" style="white-space:pre-wrap;max-height:320px;overflow:auto"></pre>':""}</div>`;
}
function vTrialSettings(){return `<h1>${ui("Réglages")}</h1><div class="card demoB"><h3>${ui("Recherche régionale Overture")}</h3><p>${ui("Restaurants et cafés dans les trois cercles de 2,2 km de Montréal, Laval et Québec. Maximum 40 fiches ; annotations, provenances et licences conservées. Achat fermé.")}</p><p>${ui("Coût serveur : 6 à 9 crédits selon la quantité. Vide, partiel et erreur ne sont pas facturés. Pas de plafond mensuel : le solde de crédits est la limite ; garde-fou anti-abus de 30 recherches par heure et 200 par jour ; aucune recharge automatique.")}</p><p><a href="#/offre">${ui("Offre et données")}</a> · <a href="#/version">${ui("Version servie")}</a></p></div>${serverDiagnosticCard()}<div class="card"><h3>${ui("Données de session")}</h3><p><small>${ui("Conservées uniquement dans cet onglet. Aucune donnée personnelle n'est écrite dans localStorage.")}</small></p><button id="wipeBtn">${ui("Effacer cette session")}</button></div>`;}
function exportCrmCsvText(leads,prospects){
  const header=exportCsvText([])+",Lead Stage,Owner,Potential Value,Next Action,Follow Up,Notes";
  const rows=(leads||[]).map(l=>{
    const p=(prospects||[]).find(p=>p.id===l.prospectId);if(!p)return null;
    const notes=(l.log||[]).filter(x=>String(x.t||"").startsWith("Note : ")).map(x=>x.t.slice(7)).join(" | ");
    return [...exportValues(p),l.stage||"",l.owner||"",l.value??0,l.nextAction||"",l.nextDate||"",notes].map(window.KlirSecurity.csvCell).join(",");
  }).filter(Boolean);
  return [header,...rows].join("\n");
}
function exportCrmCsv(){
  if(!KS.S.crm.length)return KS.notify("Aucun suivi CRM à exporter.");
  const csv=exportCrmCsvText(KS.S.crm,KS.S.prospects);
  const a=document.createElement("a"),url=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));
  a.href=url;a.download="klir-crm.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  KS.addActivity("Export des suivis CRM : "+KS.S.crm.length);KS.save();
}
function collectedLabel(value){if(!value)return "";const parsed=Date.parse(value);if(Number.isNaN(parsed))return "";return ui("Collecté le ")+new Date(parsed).toISOString().slice(0,10);}
function stampCollected(rows){const at=new Date().toISOString();for(const row of rows){if(!row||row.source!=="OpenStreetMap")continue;row.collected_at=at;row.last_verified="";}return rows;}
function trialPreview(){return !!(window.KlirAuth&&window.KlirAuth.overturePreview&&window.KlirAuth.overturePreview());}
function reviewLabel(p){if(!p||!p.overture_id)return "";return p.review?"À revoir — "+(p.review.reason||"Identité ambiguë"):"Non vérifiée — aucune revue concluante enregistrée";}
function reviewNotice(p){return p&&p.overture_id?'<p class="trialReview"><b>'+esc(reviewLabel(p))+'</b><br><small>Taille, indépendance et besoin commercial : inconnus. Source publiée ≠ vérification actuelle.</small></p>':"";}
function sourceDateLabel(p){const collected=collectedLabel(p&&p.collected_at);return (collected||ui("Date de collecte non renseignée"))+(p&&p.review?" · "+ui("À revoir")+" : "+esc(p.review.reason||"Identité ambiguë"):"");}
function radarSuggestion(p,icp){const published=(p&&p.signals&&p.signals[0])||"";const relevance=p&&p.rel!=null?p.rel:"n.d.";const fit=icp&&p&&p.icp!=null?", ICP "+p.icp+"/100":"";const noted=published?" Indication déjà sur la fiche : "+published+". Elle n'a pas été revérifiée.":"";return {kind:"Prospect pertinent à examiner",signal:"Pertinence calculée",why:(p&&p.industry||"Secteur n.d.")+" à "+((p&&p.city)||"—")+", pertinence "+relevance+"/100"+fit+". Suggestion calculée à partir du score, pas un événement confirmé. Source : "+((p&&p.source)||"—")+"."+noted,action:"Examiner la fiche avant toute démarche."};}
function collectedExport(value){if(!value)return "";const parsed=Date.parse(value);if(Number.isNaN(parsed))return "";return new Date(parsed).toISOString().slice(0,10);}
function signalExport(p){return ((p&&p.opp_signals)||[]).map(function(g){const label=window.OppEngine&&window.OppEngine.signalLabel?window.OppEngine.signalLabel(g.signal_name):"";return label||(g&&g.evidence)||"";}).filter(Boolean).join("; ");}
function rowsForExport(prospects,searchId,selection,explicit,selectionSearch){const displayed=(prospects||[]).filter(p=>p&&p.searchId===searchId&&p.status!=="Archived");if(explicit&&selectionSearch===searchId){const ids=selection||new Set();return displayed.filter(p=>ids.has(p.id));}return displayed;}
function overtureOriginal(p){try{return p&&p.overture_payload_b64?JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(p.overture_payload_b64),c=>c.charCodeAt(0)))):null;}catch(e){return null;}}
function provenanceExport(p){if(p&&p.overture_id){const f=overtureOriginal(p);return JSON.stringify({release:p.overture_release,revision:p.overture_revision||"legacy",original:f,sources:f?f.properties.sources:p.source_provenance,review:p.review,review_label:reviewLabel(p),unknown_characteristics:["taille","indépendance","besoin commercial"]});}const sources=p&&p.field_sources||{};return Object.keys(sources).map(function(field){return field+"="+sources[field];}).join("; ");}
function osmIdsExport(p){if(p&&p.overture_id)return p.overture_id;return Array.isArray(p&&p.osm_ids)?p.osm_ids.join("; "):"";}
function exportLicenseValues(p){if(p&&p.source==="Overture Maps"&&!p.overture_id)return ["© Overture Maps Foundation et fournisseurs","CDLA-Permissive-2.0 et licences des fournisseurs","https://docs.overturemaps.org/attribution/"];if(p&&p.overture_id)return ["Overture Maps et fournisseurs : voir provenance",(p.source_licenses||[]).join("; "),"https://docs.overturemaps.org/attribution/"];const fromOsm=p&&(p.source==="OpenStreetMap"||(Array.isArray(p.osm_ids)&&p.osm_ids.length>0));return fromOsm?["© les contributeurs OpenStreetMap","ODbL 1.0","https://opendatacommons.org/licenses/odbl/1-0/"]:["","",""];}
function exportValues(p){const https=p.website_https===true?"yes":p.website_https===false?"no":"";const digital=window.WebIntel?window.WebIntel.digitalOpp(p).level:"";return [p.company_name||"",p.industry||"",p.website||"",p.website_status||"",p.domain_status||"",p.website_http_status||"",https,p.dns_status||"",p.ssl_status||"",p.website_last_checked||"",p.website_confidence||0,p.domain_confidence||0,digital,p.opp_score==null?"insufficient":p.opp_score,p.opp_priority||"",p.opp_icp||"",p.opp_signal_score||"",p.opp_need||"",signalExport(p),"Examiner la fiche avant toute démarche.",p.phone?"'"+String(p.phone):"",p.public_email||"",p.address||"",p.city||"",p.province||"",p.country||"",p.source||"",collectedExport(p.collected_at),p.dq==null?"":p.dq,p.rel==null?"":p.rel,osmIdsExport(p),provenanceExport(p),p.collection_status||"",sizeLabel(p.employee_range),...exportLicenseValues(p),reviewLabel(p),p.review?p.review.reason||"":"",p.overture_id?"Taille, indépendance, besoin commercial inconnus":"",...webSignalExport(p)];}
function webSignalExport(p){const r=window.WebIntel&&window.WebIntel.webSignals?window.WebIntel.webSignals(p):{known:false};if(!r.known)return ["",""];return [r.signals.map(x=>x.label).join("; ")||"Aucun",String(r.score)];}
function exportCsvText(rows){const head="Company,Industry,Website,Website Status,Domain Status,HTTP Status,HTTPS,DNS,SSL,Last Checked,Website Confidence,Domain Confidence,Digital Opportunity,Opportunity Score,Priority,ICP Score,Signal Score,Need Score,Detected Signals,Recommended Action,Phone,Public Email,Address,City,Province,Country,Source,Collected At,Quality,Relevance,Source Ids,Field Sources,Collection Status,Size,Attribution,License,License URL,Review Status,Review Reason,Unknown Characteristics,Web Signals,Web Opportunity Score";return [head,...rows.map(p=>exportValues(p).map(window.KlirSecurity.csvCell).join(","))].join("\n");}
function osmSearchAllowed(){
  const email=authState.user&&authState.user.email?String(authState.user.email).trim():"";
  if(!email||!KS.S||KS.S.demo)return false;
  return true;
}
function searchAccounting(kind){
  if(kind==="complete")return {debit:true,searches:1};
  return {debit:false,searches:0};
}
function spendCredits(n,label){if(window.KlirAuth&&window.KlirAuth.overturePreview&&window.KlirAuth.overturePreview()){KS.notify("Cette fonction est indisponible pendant la validation du pilote.");return false;}if(serverLedgerApplied)return true;return chargeOnce(n,label);}
async function applyServerLedger(){
  if(!authState.user||!KS.S||KS.S.demo)return;
  if(!window.KlirAuth||typeof window.KlirAuth.readCreditAccount!=="function")return;
  const account=await window.KlirAuth.readCreditAccount();
  if(!account.ok||account.balance==null)return;
  if(!KS.S.credits)KS.S.credits={balance:200};
  KS.S.credits.balance=account.balance;
  if(!KS.S.usage)KS.S.usage={searches:0,prospects:0,ai:0,exports:0};
  if(account.searches!=null)KS.S.usage.searches=account.searches;
  KS.save();
}
function applyServerUsage(){if(serverSearches!=null)KS.S.usage.searches=serverSearches;}
function chargeOnce(n,label){
  const receipt=pendingDebitKey||"";
  if(!Array.isArray(KS.S.creditReceipts))KS.S.creditReceipts=[];
  if(receipt&&KS.S.creditReceipts.some(function(row){return row&&row.receipt===receipt;}))return true;
  const c=KS.S.credits;if(c.balance<n){alert(`Crédits insuffisants (${c.balance} restants, ${n} requis pour : ${label}). Forfaits et packs : menu Abonnement. Le solde reste celui de cette session.`);return false;}
  c.balance-=n;KS.S.creditLog.unshift({label,n,at:new Date().toLocaleString()});KS.S.creditLog=KS.S.creditLog.slice(0,50);
  if(receipt)KS.S.creditReceipts.unshift({receipt:receipt,n:n,label:label});
  KS.S.creditReceipts=KS.S.creditReceipts.slice(0,80);KS.save();return true;
}
function sectorLabel(key){return E.industryLabel?E.industryLabel(key):"Tous les secteurs";}
function vIcp(){const icp=KS.S.icp||{industry:"all",city:"Montréal",size:"11–50",services:"",budget:"",signals:[]};const sigs=["Entreprise récente","Recrutement","Expansion","Nouveau site","Présence numérique active","Activité récente"];
return `<h1>${ui("Mon ICP — client idéal")}</h1><div class="card"><p><small>${ui("Sans secteur précis, les recherches couvrent tous les domaines. L'ICP sert au Radar et aux Smart Lists.")}</small></p><div class="grid4">
<label>${ui("Secteur")}<select id="icpInd"><option value="all" ${icp.industry==="all"?"selected":""}>${ui("Tous les secteurs")}</option>${Object.entries(KlirData.INDUSTRIES).map(([k,v])=>`<option value="${k}" ${icp.industry===k?"selected":""}>${v.label}</option>`).join("")}</select></label>
<label>${ui("Ville")}<select id="icpCity">${E.supportedCityKeys().map(k=>`<option ${KlirData.CITIES[k].city===icp.city?"selected":""}>${KlirData.CITIES[k].city}</option>`).join("")}</select></label>
<label>${ui("Taille")}<select id="icpSize">${["1–10","11–50","51–200","201–500","500+"].map(s=>`<option ${icp.size===s?"selected":""}>${s}</option>`).join("")}</select></label>
<label>${ui("Budget potentiel")}<input id="icpBudget" value="${hx(icp.budget||"")}" placeholder="${ui("ex : 5–20 k€")}"></label></div>
<label>${ui("Services / besoin")}<input id="icpSvc" value="${hx(icp.services||"")}" placeholder="${ui("ex : logiciel de gestion")}"></label>
<h4>${ui("Signaux recherchés")}</h4><div>${sigs.map(s=>`<label style="display:inline-block;width:auto;margin-right:12px"><input type="checkbox" data-sig="${s}" ${(icp.signals||[]).includes(s)?"checked":""} style="width:auto"> ${s}</label>`).join("")}</div>
<div class="rowb"><button class="cta" id="icpSave">${ui("Enregistrer mon ICP")}</button>${KS.S.icp?`<button id="icpUse">${ui("Construire une recherche depuis mon ICP")}</button>`:""}</div></div>
${KS.S.icp?`<div class="card"><h3>Mon ICP : ${sectorLabel(KS.S.icp.industry)} — ${hx(KS.S.icp.city)}</h3><p><small>${hx(KS.S.icp.size)} employés • ${hx(KS.S.icp.services||"—")} • Budget ${hx(KS.S.icp.budget||"—")} • Signaux : ${hx((KS.S.icp.signals||[]).join(", ")||"—")}</small></p></div>`:""}`;}
function vRadar(){const opps=KS.S.opps;return `<h1>${ui("Prospect Radar")}</h1><div class="card demoB">Le radar n'interroge pas OpenStreetMap depuis une démonstration ou une session sans compte. © les contributeurs OpenStreetMap. Une collecte complète avec fiches débite 5 crédits et compte comme une recherche du mois. Une collecte partielle, vide ou en erreur ne débite rien et ne compte pas. Dernier scan : ${KS.S.lastRadar||"jamais"}. ${KS.S.icp?"Basé sur votre ICP.":"<a href='#/icp'>Définissez d'abord votre ICP.</a>"}</div>
<div class="card row"><div><b>${ui("Surveillance")}</b><br><small>${KS.S.watch.length} prospect${KS.S.watch.length>1?"s":""} suivi${KS.S.watch.length>1?"s":""} • dernier scan : ${KS.S.lastRadar||"jamais"}</small></div><button class="cta" id="radarBtn">${ui("Lancer le scan Radar (5 crédits)")}</button></div>
${KS.S.radarStats?`<div class="card"><b>Dernier scan : ${KS.S.radarStats.at}</b> <small>• ${KS.S.radarStats.added} nouvelles opportunités • ${KS.S.radarStats.changes} changements détectés • Fréquence : ${KS.S.radarCfg.freq==="daily"?"Quotidienne":"Hebdomadaire"}</small></div>`:""}<div class="card"><h3>${ui("Configuration du Radar")}</h3><p><small>ICP : ${KS.S.icp?sectorLabel(KS.S.icp.industry)+" — "+hx(KS.S.icp.city):"non défini"}</small></p><div>${["Entreprise récente","Recrutement","Expansion","Nouveau site","Présence numérique active","Activité récente"].map(sg=>`<label style="display:inline-block;margin-right:12px"><input type="checkbox" data-rsig="${sg}" ${KS.S.radarCfg.signals.includes(sg)?"checked":""} style="width:auto"> ${sg}</label>`).join("")}</div><label>Fréquence <select id="rFreq"><option value="daily" ${KS.S.radarCfg.freq==="daily"?"selected":""}>${ui("Quotidienne")}</option><option value="weekly" ${KS.S.radarCfg.freq==="weekly"?"selected":""}>${ui("Hebdomadaire")}</option></select></label></div>${opps.slice(0,20).map(o=>{const p=KS.S.prospects.find(x=>x.id===o.prospectId);if(!p)return "";return `<div class="card"><b>${hx(p.company_name)}</b> <span class="br">${o.score}/100</span> <span class="pill">Opp ${E.oppOf(p)}</span> <span class="pill">${hx(o.kind)}</span><p><small>Signal : ${hx(o.signal)} • Source : ${hx(p.source)}</small></p><p><b>${ui("Pourquoi ce prospect ?")}</b> ${hx(o.why)}</p><p><b>${ui("Action recommandée :")}</b> ${hx(o.action)}</p><div class="rowb"><button data-oid="${hx(p.id)}">${ui("Ajouter au CRM")}</button><button data-owatch="${hx(p.id)}">${KS.S.watch.includes(p.id)?"Ne plus suivre":"Surveiller"}</button><button data-view="${hx(p.id)}">${ui("Voir")}</button></div></div>`;}).join("")||"<p>"+ui("Aucune opportunité pour l'instant. Lancez un scan.")+"</p>"}`;}
function smartEval(f){return KS.S.prospects.filter(p=>{if(f.minRel&&p.rel<f.minRel)return false;if(f.minDq&&p.dq<f.minDq)return false;if(f.city&&p.city!==f.city)return false;if(f.ind&&p.industry_key!==f.ind)return false;if(f.onlyNew&&p.inCrm)return false;if(f.noContact&&(p.phone||p.public_email))return false;if(f.crmOnly&&!p.inCrm)return false;if(f.minOpp!=null&&window.OppEngine){window.OppEngine.ensure(p);if(p.opp_score==null||p.opp_score<f.minOpp)return false;}if(f.oppPriority){if(window.OppEngine)window.OppEngine.ensure(p);if((p.opp_priority||"")!==f.oppPriority)return false;}if(f.oppService){if(window.OppEngine)window.OppEngine.ensure(p);if(p.opp_top_service!==f.oppService||(p.opp_services||{})[f.oppService]<70)return false;}if(f.webKey&&window.WebIntel){window.WebIntel.ensure(p);var wf={};wf[f.webKey]=true;if(f.webKey==="noSite"){if(!(p.website_status==="INACTIVE"||p.website_status==="REGISTERED_INACTIVE"||p.website_status==="AVAILABLE"||(!p.domain_name)))return false;}else if(!window.WebIntel.match(p,wf))return false;}return true;});}
function vLists(){const presets=[{name:"Prospects prioritaires",f:{minRel:85,minDq:80}},{name:"Nouveaux cette semaine",f:{onlyNew:true}},{name:"Sans contact direct",f:{noContact:true}},{name:"Forte pertinence (ICP)",f:{minRel:80}},{name:"CRM à relancer",f:{crmOnly:true}},{name:"No Active Website",f:{webKey:"noSite"}},{name:"Registered Domain / Inactive Website",f:{webKey:"regInactive"}},{name:"HTTPS Issues",f:{webKey:"httpsIssue"}},{name:"Digital Opportunities",f:{webKey:"noSite"}},{name:"High Digital Need",f:{webKey:"noSite",minOpp:60}},{name:"High Opportunity (80+)",f:{minOpp:80}},{name:"Construction High Priority",f:{oppPriority:"VERY HIGH"}}];
return `<h1>${ui("Listes intelligentes")}</h1><div class="card demoB">${ui("Listes dynamiques recalculées à chaque visite à partir de vos filtres.")}</div>
${presets.map((L,i)=>{const r=smartEval(L.f);return `<div class="card row"><div><b>${L.name}</b><br><small>${r.length} prospect(s)</small></div><div><button data-pl="${i}">${ui("Voir")}</button> <button data-plcrm="${i}">→ CRM</button></div></div><div id="pl${i}"></div>`;}).join("")}
<div class="card"><h3>${ui("Liste personnalisée")}</h3><div class="grid4"><label>${ui("Pertinence min")}<input id="clRel" type="number" value="80" min="0" max="99"></label><label>${ui("Qualité min")}<input id="clDq" type="number" value="70" min="0" max="100"></label><label>${ui("Ville")}<input id="clCity" placeholder="${ui("(toutes)")}"></label><label>${ui("Secteur")}<select id="clInd"><option value="">${ui("(tous)")}</option>${Object.entries(KlirData.INDUSTRIES).map(([k,v])=>`<option value="${k}">${v.label}</option>`).join("")}</select></label></div><div class="rowb"><button id="clBtn">${ui("Créer ma liste")}</button></div><div id="clOut"></div></div>`;}
function vImport(){return `<h1>${ui("Import de listes")}</h1><div class="card demoB">Import CSV (exportez en CSV depuis Excel) → normalisation → déduplication vs existants → CRM. Colonnes reconnues : nom, ville, téléphone, email, industrie, site.</div>
<div class="card"><label>${ui("Fichier CSV")}<input type="file" id="impFile" accept=".csv,.txt"></label><div class="rowb"><button class="cta" id="impPrev">${ui("Analyser")}</button></div><div id="impOut"></div></div>`;}
function vApi(){return `<h1>${ui("API & Webhooks (locale)")}</h1><div class="card demoB">${ui("Simulation locale : mêmes contrats que la future API publique. Clé requise pour tester.")}</div>
<div class="card"><h3>${ui("Clé API")}</h3><div class="rowb"><input id="apiKey" value="${KS.S.apiKey||""}" placeholder="${ui("— aucune clé —")}"><button id="apiGen">${ui("Générer")}</button></div></div>
<div class="card"><h3>${ui("Endpoints")}</h3><table><tr><th>${ui("Méthode")}</th><th>${ui("Route")}</th><th>${ui("Description")}</th></tr>
<tr><td>${ui("POST")}</td><td>/v1/prospect-search</td><td>${ui("lancer une recherche")}</td></tr><tr><td>${ui("GET")}</td><td>/v1/prospects?minRel=80</td><td>${ui("lister prospects")}</td></tr><tr><td>${ui("POST")}</td><td>/v1/leads</td><td>${ui("ajouter au CRM")}</td></tr><tr><td>${ui("POST")}</td><td>/v1/campaigns</td><td>${ui("créer campagne")}</td></tr></table>
<h3>${ui("Console de test")}</h3><div class="rowb"><select id="apiEp"><option value="prospects">GET /v1/prospects</option><option value="searches">${ui("GET recherches")}</option><option value="opps">${ui("GET opportunités")}</option></select><button id="apiRun">${ui("Exécuter")}</button></div><pre id="apiOut" style="background:#0e1230;padding:10px;border-radius:8px;overflow:auto"></pre></div>
<div class="card"><h3>${ui("Webhooks (événements futurs)")}</h3><p><small>prospect.created • prospect.qualified • prospect.imported • lead.created • campaign.started • message.sent • message.replied — journal local ci-dessous :</small></p>${KS.S.audit.slice(0,10).map(a=>`<div class="row"><span>${a.action}</span><small>${a.at}</small></div>`).join("")||"<small>"+ui("Rien.")+"</small>"}</div>`;}
function vDash(){const q=KS.S.prospects.filter(p=>p.rel>=75).length;
const openOpps=KS.S.opps.filter(o=>{const p=KS.S.prospects.find(x=>x.id===o.prospectId);return p&&!p.inCrm;});
const drafts=KS.S.campaigns.flatMap(c=>c.drafts||[]).filter(d=>d.status==="Draft").length;
const pend=KS.S.approvals.filter(a=>a.status==="Pending").length; const pipe=KS.S.deals.filter(d=>!["Won","Lost"].includes(d.stage)).reduce((a,d)=>a+(d.value||0),0)+KS.S.crm.filter(l=>l.stage!=="Won"&&l.stage!=="Lost").length*2500;
const icp=KS.S.icp;
return `<h1>${ui("Bonjour")}</h1>${KS.S.demo?`<section class="card demoB"><h2>${ui("Découvrez le parcours KlirProspect")}</h2><p>${ui("Cette démonstration montre une interface vide. Elle ne contient aucun prospect réel et ne lance aucune recherche OpenStreetMap.")}</p><ol><li>${ui("Ouvrez")} <a href="#/prospecting/new">${ui("Nouvelle recherche")}</a> ${ui("pour définir le secteur, la ville et la quantité maximale.")}</li><li>${ui("Examinez le récapitulatif, la zone et le coût avant de lancer une recherche depuis un compte autorisé.")}</li><li>${ui("Depuis les résultats d'un compte, sélectionnez des fiches, préparez votre suivi et exportez votre sélection.")}</li></ol><p><a href="#/offre">${ui("Consulter les limites et les règles de crédits")}</a></p></section>`:""}<p>${ui("Voici vos opportunités commerciales.")}</p><div class="grid4">
${[["PROSPECTS",KS.S.prospects.length],["QUALIFIÉS",q],["OPPORTUNITÉS",openOpps.length],["PIPELINE $",pipe.toLocaleString()]].map(([k,v])=>`<div class="card stat"><span>${ui(k)}</span><b>${v}</b></div>`).join("")}</div>
${window.OppEngine?window.OppEngine.dashStats():""}
${window.WebAI?window.WebAI.dashCard():""}
${window.KlirProjects?window.KlirProjects.dashCard():""}
<div class="card"><h3>${ui("Opportunités détectées")}</h3><p><small>${openOpps.length} suggestion(s) à examiner. Un score n'est pas un événement confirmé.</small> <a href="#/radar">${ui("Voir les opportunités →")}</a></p>${openOpps.slice(0,3).map(o=>{const p=KS.S.prospects.find(x=>x.id===o.prospectId);return `<div class="row"><div><b>${hx(p.company_name)}</b> <span class="br">${o.score}%</span><br><small>${hx(o.kind)} • ${hx(o.signal)}</small></div><button data-dashopp="${hx(p.id)}">→</button></div>`;}).join("")||"<p><small>Aucune opportunité. Lancez le <a href='#/radar'>"+ui("Radar")+"</a>.</small></p>"}</div>
<div class="cols"><div class="card"><h3>${ui("Votre ICP")}</h3>${icp?`<p><small>${sectorLabel(icp.industry)} • ${hx(icp.city)} • ${hx(icp.size)} employés</small></p><button class="cta" data-nav="#/prospecting/new">${ui("Trouver des prospects")}</button>`:`<p><small>${ui("Non défini.")}</small></p><button class="cta" data-nav="#/icp">${ui("Construire mon ICP")}</button>`}</div>
<div class="card"><h3>Klir AI</h3><p><small>${ui("« Que dois-je faire aujourd'hui ? »")}</small></p><div class="rowb"><button id="copilotBtn">${ui("Analyser mon pipeline")}</button><button data-nav="#/copilot">${ui("Ouvrir Copilot")}</button></div><div id="copilotOut"></div></div></div>
<div class="card"><h3>${ui("Activité récente")}</h3>${KS.S.activities.slice(0,5).map(a=>`<div class="row">• ${hx(a.t)} <small>${a.at}</small></div>`).join("")||"<p>"+ui("Aucune activité.")+"</p>"}</div>`;}
function formControls(){
  const field=id=>document.getElementById(id);
  if(!field("aQty"))return null;
  return {
    industry:field("aInd").value,cityKey:field("aCity").value,
    quantity:field("aQty").value,size:field("aSize").value||null,area:field("aArea").value
  };
}
function formSearchParams(text,savedParams){
  const parsed=E.parseQuery(text||"");
  if(savedParams&&typeof savedParams==="object")return E.applyExplicitPlace(parsed,savedParams);
  const controls=formControls();
  if(!controls)return parsed;
  return E.applyExplicitPlace(parsed,controls);
}
function quotedSearchCost(text,params){const qty=E.normalizeSearchParams(params||E.parseQuery(text||"")).quantity;return 5+Math.ceil(qty/10);}
function syncSearchFields(params){
  if(trialPreview())params={...params,industry:"restauration",size:null,area:"radius"};
  const place=params.place||{};
  const values={aInd:params.industry,aQty:params.quantity,aSize:params.size||"",aArea:params.area};
  if(place.status==="supported"&&params.cityKey){
    const trialOk=!trialPreview()||["montréal","laval","québec"].includes(params.cityKey);
    if(trialOk)values.aCity=params.cityKey;
  }
  for(const [id,value] of Object.entries(values)){const el=document.getElementById(id);if(el&&value!=null)el.value=String(value);}
}
function searchRunnable(params){
  return !!(params&&params.place&&params.place.status==="supported"&&params.city);
}
function updateSearchQuote(){
  const input=document.getElementById("qInput");if(!input)return;
  const params=formSearchParams(input.value);
  const runnable=searchRunnable(params);
  const price=document.getElementById("searchPrice");if(price)price.textContent=runnable?String(quotedSearchCost(input.value,params)):"0";
  const summary=document.getElementById("searchSummary");
  if(summary){
    const overture=!!(window.KlirAuth&&window.KlirAuth.overturePreview&&window.KlirAuth.overturePreview());
    const pilot=["montréal","laval","québec"].includes(params.cityKey)&&params.industry==="restauration"&&params.area==="radius";
    if(summary.dataset)summary.dataset.searchState=(params.place&&params.place.status)||"";
    summary.textContent=!runnable
      ?(params.place&&params.place.message)||"Ce lieu n'est pas recherché. Aucun crédit n'est réservé."
      :overture&&pilot
      ?`Restaurants et cafés · ${params.city.city} · ${params.quantity} résultats maximum · cercle de 2,2 km, catalogue Overture 2026-10-21.0 (pas la ville entière, pas une couverture mondiale). Le nombre demandé n'est pas garanti. Pas de plafond mensuel : le solde de crédits est la limite (anti-abus : 30 par heure, 200 par jour).`
      :overture
      ?`${params.city.city} n'est pas dans les trois cercles Overture de cette prévisualisation (Montréal, Laval, Québec, 2,2 km). Aucune autre ville n'est recherchée. Pas une couverture mondiale.`
      :E.describePlace(params);
  }
}
function showPlaceBlock(params){
  const place=params&&params.place||{};
  const prog=document.getElementById("prog");
  const parsed=document.getElementById("parsed");
  const message=place.message||"Ce lieu n'est pas recherché. Aucun crédit n'est réservé.";
  if(parsed)parsed.innerHTML=`<div class="card" data-search-state="${hx(place.status||"not_found")}"><b>${hx(place.title||"Lieu non recherché")}</b><p>${hx(message)}</p></div>`;
  if(!prog)return;
  const buttons=(place.candidates||[]).map(candidate=>{
    const id=candidate.cityKey||candidate.id;
    const kind=candidate.status==="supported"?"pris en charge":"non pris en charge";
    return `<button type="button" data-place-confirm="${hx(id)}">${hx(candidate.label)} — ${kind}</button>`;
  }).join("");
  prog.innerHTML=`<div class="card" data-search-state="${hx(place.status||"not_found")}"><p><b>${hx(place.title||"Lieu non recherché")}</b><br>${hx(message)}</p>${buttons?`<div class="rowb">${buttons}</div>`:""}</div>`;
  if(typeof prog.querySelectorAll==="function")prog.querySelectorAll("[data-place-confirm]").forEach(button=>{
    button.onclick=()=>runSearch((document.getElementById("qInput")||{}).value||params.raw||"",{
      placeConfirmation:button.getAttribute("data-place-confirm"),
      cityKey:(document.getElementById("aCity")||{}).value,
      industry:params.industry,quantity:params.quantity,size:params.size,area:params.area
    });
  });
}
function vNew(){return `<h1>${ui("Trouver des prospects")}</h1><div class="card demoB">${window.KlirAuth&&window.KlirAuth.overturePreview()?"Essai gratuit accompagné — cinq utilisateurs. Segment : restaurants et cafés accueillant du public (y compris restauration rapide). Bars/pubs seuls et catégories hors segment exclus ; catégorie absente à revoir. Taille, indépendance et besoin commercial inconnus. Trois cercles de 2 200 m : Montréal (45.5017, −73.5673), Laval (45.6066, −73.7124), Québec (46.8139, −71.2080), pas les villes entières. Maximum 40 candidats non vérifiés. Aucun contact à envoyer pendant cet essai. Achat fermé. ":"Entreprises repérées dans le catalogue Overture Maps 2026-10-21.0. © Overture Maps Foundation et fournisseurs. Ce n'est pas un registre officiel ni une liste exhaustive. Le téléphone, le site, le courriel et l'adresse restent vides s'ils ne sont pas publiés. Aucune entreprise n'est inventée. Sept villes seulement, pas une couverture mondiale. Un lieu non reconnu n'est pas remplacé par Montréal. Rayon par défaut 2,2 km (1,5 km pour tous les secteurs). L'emprise de l'île de Montréal est optionnelle et ne s'applique pas à Laval. Au plus 40 objets sont demandés, puis la quantité affichée est bornée. "}${trialPreview()?"Unités de test, sans paiement : ":"Prix des paramètres affichés : "}<b id="searchPrice">${quotedSearchCost(KS.S.prefill||"")}</b> crédits, débités seulement si la collecte est complète et contient des fiches. Recherches comptées ce mois : ${KS.S.usage.searches||0}. Pas de plafond mensuel : le solde de crédits est la limite (anti-abus : 30 par heure, 200 par jour).</div><div class="card"><h3>${ui("Que recherchez-vous ?")}</h3>${trialPreview()?'<p><a href="#/guide">'+ui("Guide de l’essai gratuit accompagné")+'</a></p>':""}
<label for="qInput">${trialPreview()?"Ville et quantité — segment restaurants et cafés fixé":"Formulation de la recherche"}</label><textarea id="qInput" rows="3" placeholder="${ui("10 restaurants à Montréal")}">${esc(KS.S.prefill||(trialPreview()?"10 restaurants à Montréal":""))}</textarea>
<p id="searchSummary" role="status" aria-live="polite"></p>
<div class="rowb"><button class="cta" id="runBtn" ${osmSearchAllowed()?"":"disabled aria-describedby=\"searchAccessNotice\""}>${ui("Trouver mes prospects")}</button><button id="advBtn">Recherche avancée </button></div>
${osmSearchAllowed()?"":'<p id="searchAccessNotice">La démonstration permet de régler les paramètres. Connectez-vous à un compte du pilote pour lancer une recherche réelle. <a href="#/login">'+ui("Connexion")+'</a></p>'}
<div id="advBox" hidden><div class="grid4">
<label>${ui("Industrie")}<select id="aInd">${trialPreview()?'<option value="restauration" selected>'+ui("Restaurants et cafés")+'</option>':`<option value="all" selected>${ui("Tous les secteurs")}</option>${Object.entries(KlirData.INDUSTRIES).map(([k,v])=>`<option value="${k}">${v.label}</option>`).join("")}`}</select></label>
<label>${ui("Ville")}<select id="aCity">${(trialPreview()?["montréal","laval","québec"]:E.supportedCityKeys()).map(k=>`<option value="${k}">${KlirData.CITIES[k].city} — ${KlirData.CITIES[k].country}</option>`).join("")}</select></label>
<label>${ui("Quantité maximale")}<input id="aQty" type="number" value="${E.SEARCH_LIMITS.defaultQuantity}" min="${E.SEARCH_LIMITS.min}" max="${E.SEARCH_LIMITS.max}" step="1"></label>
${trialPreview()?'<input id="aSize" type="hidden" value=""><input id="aArea" type="hidden" value="radius">':'<label>'+ui("Taille")+'<select id="aSize"><option value="" selected>'+ui("Non renseigné")+'</option><option>1–10</option><option>11–50</option><option>51–200</option><option>201–500</option><option>500+</option></select></label><label>'+ui("Zone")+'<select id="aArea"><option value="radius" selected>'+ui("Rayon fixe autour du centre")+'</option><option value="montreal_island">'+ui("Emprise de l'île de Montréal")+'</option></select></label>'}</div><p><small>${trialPreview()?"Trois cercles de 2,2 km seulement : Montréal, Laval ou Québec. Pas la ville entière et pas d'autre ville.":"Le rayon fixe reste 2,2 km (1,5 km tous secteurs). L’emprise de l’île ne s’applique qu’à Montréal."}</small></p></div>
<div id="parsed"></div><div id="prog"></div><div class="card"><h3>${ui("Présence numérique (Website Intelligence)")}</h3><p><small>${trialPreview()?"Filtres indisponibles : aucune vérification active des sites pendant cet essai.":"Filtre appliqué après la recherche. La vérification réelle des sites se fait en arrière-plan dans les résultats."}</small></p><div>${trialPreview()?"":["webActive|Website active","webInactive|Website inactive","noSite|No active website detected","regInactive|Registered domain / inactive website","domainAvailable|Domain available","domainRegistered|Domain registered","httpsIssue|HTTPS unavailable"].map(s=>{const kv=s.split("|");return `<label style="display:inline-block;margin-right:12px"><input type="checkbox" data-webf="${kv[0]}" style="width:auto"> ${kv[1]}</label>`;}).join("")}</div></div></div>`;}
function searchFilters(search){
  const info=window.KlirAuth&&window.KlirAuth.describeSearch?window.KlirAuth.describeSearch(search):{};
  const bits=[];
  if(info.industry)bits.push(sectorLabel(info.industry));
  if(info.city)bits.push(info.city);
  if(info.size)bits.push(info.size);
  if(info.quantity)bits.push(info.quantity+" résultats");
  if(info.web&&info.web.length)bits.push("web : "+info.web.join(", "));
  return bits.join(" · ")||"—";
}
function vSearches(){
  const em=KS.S.user?KS.S.user.email:"—";
  const sync=KS.cloudSyncState?KS.cloudSyncState():{status:"idle",error:""};
  const syncNote=KS.S.demo?"Démonstration : ces recherches restent dans cet onglet. Connectez-vous pour les enregistrer sur votre compte.":sync.status==="saving"?"Enregistrement des recherches sur le compte…":sync.status==="error"?"Les recherches de cet appareil sont conservées. L'envoi vers le compte sera réessayé.":"Ces recherches sont enregistrées sur le compte. Le même compte sur un autre ordinateur retrouve les mêmes recherches, prospects et CRM.";
  if(historyLoading)return `<h1>${ui("Historique des recherches")}</h1><div class="card"><p>${ui("Chargement de l'historique…")}</p></div>`;
  const err=historyError||(sync.status==="error"?sync.error:"");
  const cards=KS.S.searches.map(s=>{
    const info=window.KlirAuth&&window.KlirAuth.describeSearch?window.KlirAuth.describeSearch(s):{keywords:s.label||"",date:s.date||"",status:s.status||"enregistrée"};
    const saved=KS.S.prospects.filter(p=>p.searchId===s.id&&p.status!=="Archived").length;
    return `<div class="card row"><div><b>${esc(s.label||info.keywords||"Recherche")}</b><br><small>${esc(info.date||"—")} · Mots-clés : ${esc(info.keywords||"—")} · Filtres : ${esc(searchFilters(s))} · Statut : ${esc(info.status)} · ${saved} résultat(s) enregistré(s)</small></div><div class="rowb"><button type="button" data-open="${esc(s.id)}">${ui("Voir")}</button><button type="button" data-rerun="${esc(s.id)}">${ui("Relancer")}</button><button type="button" data-delsearch="${esc(s.id)}">${ui("Supprimer")}</button></div></div>`;
  }).join("");
  return `<h1>${ui("Historique des recherches")}</h1><div class="card"><small>Compte : <b>${esc(em)}</b> • ${KS.S.searches.length} recherche(s) • ${KS.S.prospects.length} prospect(s). ${syncNote}</small></div>${err?`<div class="card"><p>${esc(err)}</p><button type="button" id="historyRetry">${historyLoadFailed?"Réessayer le chargement":"Réessayer l'enregistrement"}</button></div>`:""}${cards||"<div class='card'>Aucune recherche enregistrée sur ce compte. Lancez-en une via <a href='#/prospecting/new'>"+ui("Nouvelle recherche")+"</a>.</div>"}`;
}
function dupPairs(rows){ rows=rows.filter(p=>!p.overture_id);const byN={},byP={},out=[],seen=new Set(); for(const p of rows){ const k=E.normStr(p.company_name); (byN[k]=byN[k]||[]).push(p); if(p.phone){ const ph=E.normPhone(p.phone); (byP[ph]=byP[ph]||[]).push(p); } } const byE={}; for(const p of rows){ if(!p.public_email)continue; const e=p.public_email.toLowerCase().trim(); (byE[e]=byE[e]||[]).push(p); } const push=(a,b,why,lv)=>{ const key=[a.id,b.id].sort().join("+"); if(a.id!==b.id&&!seen.has(key)){ seen.add(key); const exact=lv||((a.domain&&a.domain===b.domain)||(a.phone&&a.phone===b.phone)); out.push({a,b,why,level:exact?"exact":"possible"}); } }; for(const k of Object.keys(byN)){ const g=byN[k]; if(g.length>1&&k){ for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++)push(g[i],g[j],"même nom normalisé"); } } for(const k of Object.keys(byP)){ const g=byP[k]; if(g.length>1&&k){ for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++)push(g[i],g[j],"même téléphone","exact"); } } for(const k of Object.keys(byE)){ const g=byE[k]; if(g.length>1&&k){ for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++)push(g[i],g[j],"même email","exact"); } } return out; } function mergeProspects(aId,bId){ const a=KS.S.prospects.find(x=>x.id===aId),b=KS.S.prospects.find(x=>x.id===bId); if(!a||!b||a.overture_id||b.overture_id)return; const keep=a.rel>=b.rel?a:b,drop=keep===a?b:a; for(const f of ["website","domain","phone","public_email","address","description","website_url","website_status","website_http_status","website_https","website_redirect_url","website_last_checked","domain_name","domain_status","domain_source","domain_last_checked","dns_status","ssl_status","website_confidence","domain_confidence"])if(!keep[f]&&drop[f])keep[f]=drop[f]; keep.signals=[...new Set([...keep.signals,...drop.signals])]; drop.status="Archived"; KS.save(); KS.addActivity("Doublons fusionnés : "+keep.company_name); KS.audit("prospect.merged",keep.company_name); } function vResults(id){const s=KS.S.searches.find(x=>x.id===id); if(!s)return "<p>"+ui("Recherche introuvable.")+"</p>";
const rows=KS.S.prospects.filter(p=>p.searchId===id&&p.status!=="Archived");
const arch=KS.S.prospects.filter(p=>p.searchId===id&&p.status==="Archived").length; const dups=dupPairs(rows);
const osm=rows.some(p=>p.source==="OpenStreetMap");
return `${s.source==="Overture Maps"?`<div class="card"><b>${ui("Pilote Overture — candidats à vérifier")}</b><p>${overtureHeaderFacts(s,KS.S.prospects).map(esc).join(" · ")}. Les champs non renseignés et les identités ambiguës restent à vérifier. © Overture Maps et fournisseurs, licences conservées dans les exports.</p></div>`:""}<h1>Résultats — ${esc(s.label)}</h1>${s.status==="partielle"?`<div class="card"><p><b>${ui("Collecte partielle, non exhaustive.")}</b> OpenStreetMap n'a pas terminé la requête. Les fiches affichées sont seulement celles déjà reçues. Aucun crédit n'a été débité.${s.osmRemark?`<br><small>${esc(s.osmRemark)}</small>`:""}</p></div>`:""}${s.osmAreaFallback?`<div class="card"><p>${ui("L'emprise de l'île de Montréal s'applique seulement à Montréal. Cette recherche a conservé le rayon fixe de la ville choisie.")}</p></div>`:""}<div class="card demoB">${osm?"Entreprises publiées sur OpenStreetMap. © les contributeurs OpenStreetMap. Téléphone, site et courriel seulement s'ils sont dans la source. ":"Source enregistrée avec la fiche. "}${s.total} trouvés • ${rows.length} uniques • ${s.dups||0} doublons écartés • ${s.source==="Overture Maps"?"aucune qualification commerciale établie":s.qual+" qualifiés (pertinence estimée, pas une garantie d'achat)"}${arch?` • ${arch} archivé(s)`:""}</div>${dups.length?`<div class="card dup"><h3>Doublons possibles (${dups.length}) — à fusionner</h3>${dups.slice(0,5).map(d=>`<div class="row"><div><b>${hx(d.a.company_name)}</b> <small>vs ${hx(d.b.company_name)}</small><br><small>${hx(d.why)} • ${d.level==="exact"?"Exact duplicate":"Possible duplicate"} • tél: ${hx(d.a.phone||"—")} / ${hx(d.b.phone||"—")}</small></div><button data-merge="${hx(d.a.id)}|${hx(d.b.id)}">${ui("Fusionner")}</button></div>`).join("")}</div>`:""}<div class="toolbar"><button id="selAll">${ui("Tout sélectionner")}</button><button class="cta" id="toCrm">${ui("Ajouter au CRM (")}<span id="nSel">${sel.size}</span>)</button><button id="csvBtn">${selExplicit&&selSearch===id?"Exporter la sélection CSV":"Exporter les résultats CSV"}</button><small>${ui("CSV UTF-8 uniquement — importable dans un tableur ; aucun fichier Excel natif proposé.")}</small><button id="campBtn">${ui("Créer campagne")}</button><button id="msgBtn">${ui("Messages IA")}</button><button id="enrichBtn">${ui("Enrichir (waterfall)")}</button><button id="webCheckBtn">${ui("Check Websites")}</button><button id="findMailSel">${ui("Trouver les courriels (sélection, 25 max)")}</button><button id="archBtn">${ui("Archiver")}</button></div>
<div class="card"><small><b>${ui("Courriels publics")}</b> : lus seulement sur le site de l'entreprise (accueil et pages contact, robots.txt respecté), adresses professionnelles affichées publiquement. 1 crédit par courriel trouvé, remboursé si aucun. Usage B2B conforme à la LCAP, à la Loi 25 et au RGPD : prospection pertinente, identification de l'expéditeur, désabonnement dans chaque message. Une entreprise peut demander le retrait de son domaine à contact@klirline.ca.</small></div>
<div class="card" id="webProgCard"><small id="webProg">${ui("Website Intelligence : cliquez sur « Check Websites » pour vérifier les domaines (cache 24h, max 100/batch).")}</small><div class="bar" style="margin-top:6px"><div id="webBar" style="width:0%"></div></div></div>
<div class="toolbar"><label>Tri <select id="oppSort"><option value="opp">${ui("Opportunity Score")}</option><option value="icp">${ui("ICP Score")}</option><option value="need">${ui("Need Score")}</option><option value="signal">${ui("Signal Score")}</option><option value="dq">${ui("Data Quality")}</option><option value="rel">${ui("Relevance")}</option><option value="conf">${ui("Confidence")}</option></select></label><label style="display:inline-block;margin-right:8px"><input type="checkbox" id="webOppOnly" style="width:auto"> Opportunités web seulement</label><span><small>${ui("Priorité :")}</small>${["VERY HIGH","HIGH","MEDIUM","LOW"].map(l=>`<label style="display:inline-block;margin-right:8px"><input type="checkbox" data-oppf="${l}" checked style="width:auto"> ${l}</label>`).join("")}</span></div>
<div class="tbl tbl-results"><table><colgroup><col class="col-check"><col class="col-company"><col class="col-industry"><col class="col-city"><col class="col-phone"><col class="col-email"><col class="col-web"><col class="col-opp"><col class="col-dq"><col class="col-rel"><col class="col-source"><col class="col-actions"></colgroup><tr><th><span class="visually-hidden">${ui("Sélection")}</span></th><th>${ui("Entreprise / Site")}</th><th>${ui("Secteur")}</th><th>${ui("Ville")}</th><th>${ui("Tél pro")}</th><th>${ui("Email pro")}</th><th>${ui("Website")}</th><th>${ui("Opportunity")}</th><th>${ui("Data Quality")}</th><th>${ui("Relevance")}</th><th>${ui("Source / Collecte")}</th><th></th></tr>
${rows.map(p=>`<tr data-webopp="${window.WebIntel&&window.WebIntel.webSignals(p).web?"1":"0"}" data-opp="${p.opp_score==null?"-1":p.opp_score}" data-prio="${hx(p.opp_priority||"")}" data-svc="${hx(p.opp_top_service||"")}"><td><input type="checkbox" aria-label="${hx((p.company_name||"")+" — "+reviewLabel(p))}" data-id="${hx(p.id)}" ${sel.has(p.id)?"checked":""}></td><td class="cell-company"><b>${hx(p.company_name)}</b>${reviewNotice(p)}<br><small class="cell-url">${hx(p.website||p.domain||"—")}</small></td><td class="cell-compact">${hx(p.industry||"—")}</td><td class="cell-compact">${hx(p.city)}</td><td class="cell-compact cell-phone">${hx(p.phone||"—")}</td><td class="cell-email">${emailCell(p)}</td><td class="cell-web"><small><span class="cell-url">${hx(p.website||p.domain||"—")}</span><br>${window.WebIntel?window.WebIntel.webBadges(p):""}${window.WebIntel&&window.WebIntel.webSignals(p).known?"<br>":""}${window.WebIntel?window.WebIntel.badgeSite(p):""}${p.website_last_checked?`<br><small>Last checked: ${hx(p.website_last_checked)}</small>`:""}</small></td><td data-oppv="${p.opp_score==null?"-1":p.opp_score}"><small><b>${p.opp_score==null?"—":p.opp_score}</b> ${hx(p.opp_priority_badge||"")}</small></td><td><button class="scoreBtn" data-dq="${hx(p.id)}"><span class="bq">${p.dq}</span></button></td><td><button class="scoreBtn" data-rel="${hx(p.id)}"><span class="br">${p.rel}</span></button></td><td><small>${hx(p.source)}<br>${sourceDateLabel(p)}</small></td><td class="cell-actions"><button data-view="${hx(p.id)}">${ui("Voir")}</button> <button data-oid2="${hx(p.id)}">${ui("Ajouter au CRM")}</button></td></tr>`).join("")}</table></div>
<div id="drawer"></div><div id="msgOut"></div>`;}
function vProspects(){return `<h1>Prospects (${KS.S.prospects.length})</h1><input id="fInput" placeholder="${ui("Filtrer par nom, ville, secteur...")}"><div class="tbl"><table id="pTbl"><tr><th>${ui("Entreprise")}</th><th>${ui("Secteur")}</th><th>${ui("Ville")}</th><th>${ui("Q/R")}</th><th>${ui("Opp")}</th><th>${ui("CRM")}</th><th></th></tr>
${KS.S.prospects.slice(0,200).map(p=>`<tr data-r="${hx((p.company_name+p.city+(p.industry||"")).toLowerCase())}"><td><b>${hx(p.company_name)}</b></td><td>${hx(p.industry||"—")}</td><td>${hx(p.city)}</td><td>${p.dq}/${p.rel}</td><td>${window.OppEngine?(window.OppEngine.ensure(p),p.opp_score==null?"—":p.opp_score+" "+hx(p.opp_priority_badge||"")):(p.dq+"/"+p.rel)}</td><td>${p.inCrm?"Oui":"—"}</td><td><button data-view="${hx(p.id)}">${ui("Voir")}</button></td></tr>`).join("")}</table></div><div id="drawer"></div>`;}
function vCrmLeads(){const cols=["New","Contacted","Qualified","Proposal","Negotiation","Won","Lost"];
return `<h1>${ui("CRM — Leads")}</h1><button id="crmCsvBtn">${ui("Exporter les suivis CRM CSV")}</button><div class="card subnav">${crmNav("crm/leads")}</div><div class="kanban">${cols.map(c=>{const ls=KS.S.crm.filter(x=>x.stage===c);const tv=ls.reduce((a,x)=>{const d=KS.S.deals.find(dd=>dd.prospectId===x.prospectId);return a+(d?d.value:(x.value??0));},0);return `<div class="col"><h4>${stageLabel(c)} (${ls.length})</h4><small>$${tv.toLocaleString()} potentiel</small>${ls.map(x=>{const d=KS.S.deals.find(dd=>dd.prospectId===x.prospectId);const prospect=KS.S.prospects.find(pp=>pp.id===x.prospectId);return `<div class="lead"><b><button class="scoreBtn" data-lead="${esc(x.id)}">${esc(x.company_name)}</button></b> <small>${window.OppEngine?window.OppEngine.leadBadge(x.prospectId):""}</small>${x.nextDate&&x.nextDate<=new Date().toISOString().slice(0,10)?" (en retard)":""} <small>$${(d?d.value:(x.value??0)).toLocaleString()}</small><br>${reviewNotice(prospect)}<small>${esc(x.city)}${esc(x.nextAction?" • "+x.nextAction:"")}</small><div><button data-mv="${esc(x.id)}" title="${ui("Avancer")}">→</button> <button data-deal="${esc(x.id)}" title="${ui("Créer un deal")}">+</button></div></div>`;}).join("")}</div>`;}).join("")}</div>`;}
function crmNav(on){return [["crm/companies","Entreprises"],["crm/contacts","Contacts"],["crm/leads","Pistes"],["crm/deals","Affaires"],["crm","Activités"]].map(([k,l])=>`<a href="#/${k}" class="${on===k?"on":""}" style="margin-right:10px">${ui(l)}</a>`).join("");}
var ui = function(fr){
  var I;
  try { I = typeof window !== "undefined" ? window.KlirI18n : null; } catch (error) { I = null; }
  if (I && typeof I.t === "function") return I.t(fr);
  return fr;
}
var stageLabel = function(code){
  var labels={New:"Nouveau",Contacted:"Contacté",Qualified:"Qualifié",Proposal:"Proposition",Negotiation:"Négociation",Won:"Gagné",Lost:"Perdu"};
  return ui(labels[code]||code);
}
function vCrmCompanies(){const cos={};for(const l of KS.S.crm){const p=KS.S.prospects.find(x=>x.id===l.prospectId);const k=p&&p.overture_id?p.overture_id:l.company_name;cos[k]=cos[k]||{name:l.company_name,city:l.city,industry:p?p.industry:"—",dq:p?p.dq:"—",rel:p?p.rel:"—",leads:0,deals:0};cos[k].leads++;}
  for(const d of KS.S.deals){if(cos[d.company])cos[d.company].deals++;}
  const arr=Object.values(cos);
  return `<h1>CRM — Companies (${arr.length})</h1><div class="card subnav">${crmNav("crm/companies")}</div>${arr.map(c=>`<div class="card row"><div><b>${hx(c.name)}</b><br><small>${hx(c.industry)} • ${hx(c.city)} • Q ${c.dq} / R ${c.rel} • ${c.leads} lead(s) • ${c.deals} deal(s)</small></div><div><button data-cosee="${hx(c.name)}">${ui("Voir leads")}</button></div></div>`).join("")||"<div class='card'>"+ui("Aucune entreprise. Ajoutez des prospects au CRM depuis les résultats.")+"</div>"}`;}
function vCrmContacts(){const rows=KS.S.crm.map(l=>{const p=KS.S.prospects.find(x=>x.id===l.prospectId);return {lead:l,p};}).filter(r=>r.p);
  const manual=KS.S.manualContacts||[];
  return `<h1>${ui("CRM — Contacts publics")}</h1><div class="card subnav">${crmNav("crm/contacts")}</div><div class="card demoB">Contacts <b>${ui("publics/professionnels uniquement")}</b> (source : fiches prospects). Ajout manuel possible.</div>
  <div class="card"><h3>${ui("Ajouter un contact")}</h3><div class="grid4"><input id="mcName" placeholder="${ui("Nom")}"><input id="mcRole" placeholder="${ui("Rôle")}"><input id="mcEmail" placeholder="${ui("Email pro public")}"><input id="mcCo" placeholder="${ui("Entreprise")}"></div><button id="mcAdd">${ui("Ajouter")}</button></div>
  ${manual.map(m=>`<div class="card row"><div><b>${hx(m.name)}</b> <small>• ${hx(m.role)}</small><br><small>${hx(m.co)} • ${hx(m.email||"email n.d.")} • manuel</small></div></div>`).join("")}
  ${rows.map(({lead:l,p})=>`<div class="card row"><div><b>${hx(p.company_name)}</b><br><small>${hx(p.public_email||"Non disponible")} •  ${hx(p.phone||"Non disponible")} • ${ui("Pistes")} : ${stageLabel(l.stage)} • Source : ${hx(p.source)}</small></div><div><button data-view="${hx(p.id)}">${ui("Fiche")}</button></div></div>`).join("")||"<div class='card'>"+ui("Aucun contact.")+"</div>"}`;}
function vCrmDeals(){const stages=["Proposal","Negotiation","Won","Lost"];const total=KS.S.deals.filter(d=>d.stage==="Won").reduce((a,d)=>a+(+d.value||0),0);
  return `<h1>CRM — Deals (${KS.S.deals.length})</h1><div class="card subnav">${crmNav("crm/deals")}</div><div class="card"><b>Valeur gagnée : ${total} €</b></div>
  ${KS.S.deals.map(d=>`<div class="card row"><div><b>${hx(d.company)}</b> <span class="pill">${stageLabel(d.stage)}</span><br><small>${d.value||0} € • ${d.at}</small></div><div>${stages.map(s=>`<button data-dst="${d.id}:${s}">${stageLabel(s)}</button>`).join(" ")}</div></div>`).join("")||"<div class='card'>"+ui("Aucun deal. Créez-en un depuis un lead (bouton +).")+"</div>"}`;}
function vCrmActivities(){return `<h1>${ui("CRM — Activités")}</h1><div class="card subnav">${crmNav("crm")}</div><div class="card">${KS.S.activities.map(a=>`<div class="row"><span>• ${hx(a.t)}</span><small>${a.at}</small></div>`).join("")||"<p>"+ui("Aucune activité.")+"</p>"}</div>`;}
function vCopilotPage(){return `<h1>${ui("Sales Copilot")}</h1><div class="card"><h3>${ui("Que dois-je faire ensuite ?")}</h3><div class="rowb"><button class="cta" id="copilotBtn">${ui("Analyser mon pipeline")}</button></div><div id="copilotOut"></div></div>`;}
function vMessages(){const all=KS.S.campaigns.flatMap(c=>(c.drafts||[]).map(d=>({c,d})));const pen=all.filter(x=>x.d.status==="Draft");
  return `<h1>Outreach — Messages (${all.length}, ${pen.length} en revue)</h1><div class="card demoB">Chaque message exige une <b>${ui("revue humaine")}</b> avant envoi. Cette version prépare des brouillons ; aucun courriel commercial n'est envoyé.</div>
  ${all.slice(0,30).map(({c,d})=>{const p=KS.S.prospects.find(x=>x.id===d.prospectId);return `<div class="card"><b>${hx(p?p.company_name:"?")}</b> <span class="pill">${d.status}</span> <small>• ${hx(c.name)}</small><p>${hx(d.text.slice(0,220))}...</p>${d.status==="Draft"?`<div class="rowb"><button data-dap="${hx(c.id)}:${d.id}">${ui("Approuver")}</button><button data-drj="${hx(c.id)}:${d.id}">${ui("Rejeter")}</button></div>`:""}</div>`;}).join("")||"<div class='card'>"+ui("Aucun brouillon. Générez des messages depuis les résultats ou le Copilot.")+"</div>"}`;}
function vCamp(){return `<h1>${ui("Campagnes")}</h1><div class="card demoB">Aucun envoi automatique : les brouillons IA exigent une <b>${ui("revue humaine + approbation")}</b>${ui(", et l'envoi exige un canal configuré + respect opt-out.")}</div><button id="newCamp">${ui("+ Nouvelle campagne")}</button>${KS.S.campaigns.map(c=>{const dr=(c.drafts||[]);const ap=dr.filter(d=>d.status==="Approved").length;return `<div class="card"><b>${hx(c.name)}</b> <span class="pill">${c.status}</span><p><small>${c.prospects.length} prospects • ${c.created} • ${dr.length} brouillons (${ap} approuvés)</small></p><label>Canal <select data-ch="${hx(c.id)}">${["Email","LinkedIn","SMS"].map(ch=>`<option ${ (c.channel||"Email")===ch?"selected":""}>${ch}</option>`).join("")}</select></label><p>${hx(c.message||"")}</p><p><small>${ui("LinkedIn : aide à la préparation uniquement, sans automatisation contraire aux règles de la plateforme.")}</small></p>${dr.slice(0,5).map(d=>{const p=KS.S.prospects.find(x=>x.id===d.prospectId);return `<div class="row"><div><b>${hx(p?p.company_name:"?")}</b> <span class="pill">${d.status}</span><br><small>${hx(d.text.slice(0,120))}...</small></div><div>${d.status==="Draft"?`<button data-dap="${hx(c.id)}:${d.id}"></button><button data-drj="${hx(c.id)}:${d.id}">${ui("Supprimer")}</button>`:""}</div></div>`;}).join("")}${dr.length>5?`<small>+ ${dr.length-5} autres brouillons</small>`:""}<div class="rowb"><button data-send="${hx(c.id)}">${ui("Passer en Active")}</button>${dr.length?`<button data-dall="${hx(c.id)}">${ui("Tout approuver")}</button>`:""}<button data-ship="${hx(c.id)}">${ui("Envoyer (canal configuré requis)")}</button></div></div>`;}).join("")||"<p>"+ui("Aucune campagne.")+"</p>"}`;}
function vAI(){const pend=KS.S.approvals.filter(a=>a.status==="Pending");return `<h1>Klir AI</h1>${pend.length?`<div class="card"><h3>Actions en attente d'approbation (${pend.length})</h3>${pend.map(a=>`<div class="row"><div><b>${hx(a.tool)}</b> <small>${hx(a.desc||"")}</small><br><small>${a.at}</small></div><div><button data-ap="${a.id}">${ui("Approuver")}</button><button data-rj="${a.id}">${ui("Rejeter")}</button></div></div>`).join("")}</div>`:""}<div class="card"><div id="chat">${KS.S.aiLog.map(m=>`<div class="${m.me?"me":"bot"}">${hx(m.t)}</div>`).join("")||"<div class='bot'>"+ui("Posez-moi une question : « Trouve-moi 100 entrepreneurs à Montréal », « Montre mes 20 meilleurs prospects », « Prépare un message »...")+"</div>"}</div>
<div class="chips"><button data-chip="Recherche de 40 prospects correspondant à mon ICP">${ui("Rechercher jusqu’à 40 prospects")}</button><button data-chip="Montre-moi mes 20 prospects les plus pertinents">${ui("Top pertinents")}</button><button data-chip="Analyse mes opportunités radar">${ui("Analyser opportunités")}</button><button data-chip="Prépare un message pour mes meilleurs prospects">${ui("Préparer campagne")}</button><button data-chip="Analyse mon pipeline et dis-moi quoi faire">${ui("Analyser pipeline")}</button><button data-chip="Qui dois-je recontacter aujourd’hui ?">${ui("Qui recontacter ?")}</button><button data-chip="Recherche de 40 entreprises similaires à mes meilleurs prospects">${ui("Entreprises similaires")}</button></div><div class="rowb"><input id="aiInput" placeholder="${ui("Demander à Klir…")}"><button class="cta" id="aiBtn">${ui("Envoyer")}</button></div></div>`;}
function vAnalytics(){const s={searches:KS.S.searches.length,found:KS.S.prospects.length,qual:KS.S.prospects.filter(p=>p.rel>=75).length,crm:KS.S.crm.length,camp:KS.S.campaigns.length};
return `<h1>${ui("Analytics")}</h1><div class="grid4">${Object.entries(s).map(([k,v])=>`<div class="card stat"><span>${k}</span><b>${v}</b></div>`).join("")}</div>${(()=>{const q75=KS.S.prospects.filter(p=>p.rel>=75).length;const open=KS.S.opps.filter(o=>{const pp=KS.S.prospects.find(x=>x.id===o.prospectId);return pp&&!pp.inCrm;}).length;const st=[["Trouvés",KS.S.prospects.length],["Qualifiés",q75],["Au CRM",KS.S.crm.length],["Opportunités",open],["Campagnes",KS.S.campaigns.length]];const spent=KS.S.creditLog.reduce((a,c)=>a+(c.n||0),0);st.push(["Crédits consommés",spent],["Solde crédits",KS.S.credits.balance]);if(window.OppEngine){try{var _oa=KS.S.prospects.map(p=>window.OppEngine.ensure(p));st.push(["Opportunités HIGH+",_oa.filter(p=>p.opp_score!=null&&p.opp_score>=75).length],["Opportunités VERY HIGH",_oa.filter(p=>p.opp_priority==="VERY HIGH").length]);}catch(e){}}return `<div class="card"><h3>${ui("Entonnoir commercial")}</h3>${st.map(s=>`<div class="row"><span>${s[0]}</span><b>${s[1]}</b></div>`).join("")}</div>`;})()}<div class="card"><canvas id="ch2" width="600" height="180"></canvas></div>`;}
function vSettings(){if(trialPreview())return vTrialSettings();return `<h1>${ui("Réglages")}</h1><div class="card demoB"><h3>${ui("Recherche")}</h3><p>${ui("La démonstration et une session sans compte n'interrogent pas OpenStreetMap. © les contributeurs OpenStreetMap. Le pilote payant reste fermé pendant les validations techniques. Aucune fiche n'est simulée.")}</p><p><small>Quota : une recherche ou un radar complet avec fiches débite et compte dans le mois (America/Toronto). Erreur, vide et partiel ne comptent pas. Tarif recherche : 5 + 1 crédit par 10 résultats demandés. Radar complet : 5 crédits. Depuis un compte, ce montant est réservé sur le registre du compte avant l'appel, puis confirmé seulement pour une collecte complète avec fiches. <a href="#/offre">${ui("Offre et données")}</a> · <a href="#/version">${ui("Version servie")}</a></small></p></div><div class="card"><h3>${ui("Données de session")}</h3><p><small>${ui("Conservées uniquement dans cet onglet. Aucune donnée personnelle n'est écrite dans localStorage.")}</small></p><button id="wipeBtn">${ui("Effacer cette session")}</button></div>`;}
function vAdmin(){return `<h1>${ui("Administration")}</h1><div class="card demoB"><p>${ui("Réservé au rôle admin de ce compte. Cette page affiche seulement la session ouverte ici.")}</p></div><div class="grid4"><div class="card stat"><span>${ui("Organisation")}</span><b style="font-size:18px">${hx(KS.S.org?ui(KS.S.org.name):"—")}</b></div><div class="card stat"><span>${ui("Utilisateur")}</span><b style="font-size:16px">${hx(KS.S.user?KS.S.user.email:"—")}</b></div><div class="card stat"><span>${ui("Jobs")}</span><b>${KS.S.searches.length}</b></div><div class="card stat"><span>${ui("Erreurs IA")}</span><b>0</b></div></div>
<div class="card"><h3>${ui("Jobs de recherche")}</h3>${KS.S.searches.map(s=>`<div class="row"><span>${hx(s.label)}</span><small>${s.date} •  Completed</small></div>`).join("")||"<small>"+ui("Aucun job.")+"</small>"}</div>
<div class="card"><h3>${ui("Usage API / IA")}</h3><p><small>Recherches ${KS.S.usage.searches} • Prospects ${KS.S.usage.prospects} • Actions IA ${KS.S.usage.ai} • Exports ${KS.S.usage.exports} — Plan ${KS.S.plan}</small></p></div>
<div class="card"><h3>${ui("Santé système")}</h3><p><small>Connecteurs : ${Object.values(KS.S.integrations).filter(i=>i.on).length}/${Object.keys(KS.S.integrations).length} actifs • Stockage local OK • Moteur local OK</small></p></div>
<div class="card"><h3>${ui("Website Intelligence")}</h3>${(()=>{const w=(window.WebIntel?window.WebIntel.settings():{enabled:true,domainCheck:true,cacheHours:24,maxBatch:100,timeoutMs:12000});const st=KS.S.webintelStats;return `<div class="grid4"><label><input type="checkbox" id="wiEnabled" ${w.enabled?"checked":""} style="width:auto"> Vérification sites activée</label><label><input type="checkbox" id="wiDomain" ${w.domainCheck?"checked":""} style="width:auto"> Vérification domaines (RDAP) activée</label><label>${ui("Cache (heures)")}<input id="wiCache" type="number" value="${w.cacheHours}" min="1" max="168"></label><label>${ui("Max / batch")}<input id="wiBatch" type="number" value="${w.maxBatch}" min="10" max="500"></label></div><div class="rowb"><button id="wiSave">${ui("Enregistrer")}</button></div><p><small>${st?`Dernier bulk : ${st.at} — ${st.checked} vérifiés (${st.active} actifs • ${st.inactive} inactifs • ${st.available} disponibles • ${st.unknown} inconnus)`:"Aucune vérification groupée pour l'instant."} • Échecs →  UNKNOWN (jamais « disponible » sans preuve RDAP/registre).</small></p>`;})()}</div>
<div class="card"><h3>${ui("Opportunity Engine (v1)")}</h3>${(()=>{const c=(window.OppEngine?window.OppEngine.cfg():{formula:{icp:0.3,signal:0.25,need:0.25,service:0.2},thresholds:{veryHigh:90,high:75,medium:60}});const sw=[["no_active_website","No active website"],["website_inactive","Website inactive"],["https_issue","HTTPS issue"],["hiring_signal","Hiring"],["expansion_signal","Expansion"],["construction_fit","Construction fit"]];return `<div class="grid4"><label>${ui("Poids ICP")}<input id="oppFicp" type="number" step="0.05" min="0" max="1" value="${c.formula.icp}"></label><label>${ui("Poids Signal")}<input id="oppFsig" type="number" step="0.05" min="0" max="1" value="${c.formula.signal}"></label><label>${ui("Poids Need")}<input id="oppFneed" type="number" step="0.05" min="0" max="1" value="${c.formula.need}"></label><label>${ui("Poids Service")}<input id="oppFsvc" type="number" step="0.05" min="0" max="1" value="${c.formula.service}"></label></div><div class="grid4"><label>${ui("Very High ≥")}<input id="oppTvh" type="number" value="${c.thresholds.veryHigh}"></label><label>${ui("High ≥")}<input id="oppThi" type="number" value="${c.thresholds.high}"></label><label>${ui("Medium ≥")}<input id="oppTme" type="number" value="${c.thresholds.medium}"></label></div><h4>${ui("Poids des signaux")}</h4><div class="grid4">${sw.map(s=>`<label>${s[1]}<input data-ow="${s[0]}" type="number" value="${(c.signalW||{})[s[0]]||0}"></label>`).join("")}</div><div class="rowb"><button id="oppSave">${ui("Enregistrer")}</button></div><p><small>${ui("Formule : Opportunity = ICP×w + Signal×w + Need×w + Service×w. Appliquée aux prochaines analyses ; les fiches existantes gardent leur version.")}</small></p>`;})()}</div>
${window.WebAI?window.WebAI.adminHTML():""}
${window.KlirProjects?window.KlirProjects.adminHTML():""}`;}
function bind(){
  if(document.getElementById("recoverWorkspaceBtn"))document.getElementById("recoverWorkspaceBtn").onclick=downloadLocalRecovery;
  if(document.getElementById("crmCsvBtn"))document.getElementById("crmCsvBtn").onclick=exportCrmCsv;
  if(trialPreview()){
    document.querySelectorAll("[data-webf],[data-oppf]").forEach(el=>{el.checked=false;el.disabled=true;});
    for(const id of ["aSize","aArea","aInd","oppSort","campBtn","msgBtn","enrichBtn","webCheckBtn"]){const el=document.getElementById(id);if(el){el.disabled=true;el.title="Indisponible pendant cet essai accompagné";}}
    const ind=document.getElementById("aInd");if(ind)ind.innerHTML='<option value="restauration">'+ui("Restaurants et cafés")+'</option>';
    const city=document.getElementById("aCity");if(city)city.innerHTML=['montréal','laval','québec'].map(c=>'<option value="'+c+'">'+c+'</option>').join('');
    const size=document.getElementById("aSize");if(size&&size.tagName==="SELECT")size.innerHTML='<option value="">'+ui("Inconnue — aucun filtre")+'</option>';
    const area=document.getElementById("aArea");if(area&&area.tagName==="SELECT")area.innerHTML='<option value="radius">'+ui("Cercle de 2 200 m uniquement")+'</option>';
    const hint=document.getElementById("webProgCard");if(hint)hint.hidden=true;
  }
  const $=id=>document.getElementById(id);
  if($("advBtn"))$("advBtn").onclick=()=>{$("advBox").hidden=!$("advBox").hidden;};
  if($("runBtn"))$("runBtn").onclick=()=>runSearch($("qInput").value);
  if($("qInput")){
    syncSearchFields(E.parseQuery($("qInput").value));
    updateSearchQuote();
    $("qInput").oninput=()=>{syncSearchFields(E.parseQuery($("qInput").value));updateSearchQuote();};
    for(const id of ["aInd","aCity","aQty","aSize","aArea"]){
      if($(id))$(id).oninput=()=>{updateSearchQuote();};
      if($(id))$(id).onchange=()=>{syncSearchFields(formSearchParams($("qInput").value));updateSearchQuote();};
    }
  }
  document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{location.hash="#/prospecting/results/"+b.dataset.open;});
  document.querySelectorAll("[data-rerun]").forEach(b=>b.onclick=()=>relaunchSearch(b.dataset.rerun));
  document.querySelectorAll("[data-delsearch]").forEach(b=>b.onclick=()=>deleteSavedSearch(b.dataset.delsearch));
  if($("historyRetry"))$("historyRetry").onclick=async()=>{historyError="";if(historyLoadFailed){await syncAuthState(authState);}else{const result=await KS.flushCloudPersist();if(result&&result.error)historyError=result.error.message;}render();};
  if($("fInput"))$("fInput").oninput=e=>{document.querySelectorAll("#pTbl tr[data-r]").forEach(tr=>tr.style.display=tr.dataset.r.includes(e.target.value.toLowerCase())?"":"none");};
  document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>showDrawer(b.dataset.view));
  document.querySelectorAll("input[type=checkbox][data-id]").forEach(c=>c.onchange=()=>{c.checked?sel.add(c.dataset.id):sel.delete(c.dataset.id);selExplicit=true;selSearch=curSearch;const n=$("nSel");if(n)n.textContent=sel.size;if($("csvBtn"))$("csvBtn").textContent="Exporter la sélection CSV";});
  document.querySelectorAll("[data-findmail]").forEach(b=>b.onclick=()=>findMails([b.dataset.findmail]));
  if($("findMailSel"))$("findMailSel").onclick=()=>{const ids=sel.size?[...sel]:[];if(!ids.length){KS.notify("Sélectionnez des fiches (25 au plus).");return;}if(ids.length>25)KS.notify("25 fiches au plus par lot : les 25 premières admissibles seront vérifiées.");findMails(ids);};
  if($("selAll"))$("selAll").onclick=()=>{document.querySelectorAll("input[data-id]").forEach(c=>{c.checked=true;sel.add(c.dataset.id);});selExplicit=true;selSearch=curSearch;$("nSel").textContent=sel.size;if($("csvBtn"))$("csvBtn").textContent="Exporter la sélection CSV";};
  if($("toCrm"))$("toCrm").onclick=toCrm;
  if($("csvBtn"))$("csvBtn").onclick=exportCsv;
  if($("campBtn"))$("campBtn").onclick=()=>{createCamp([...sel]);};
  if($("msgBtn"))$("msgBtn").onclick=genMessages;
  if($("archBtn"))$("archBtn").onclick=()=>{for(const id of sel){const p=KS.S.prospects.find(x=>x.id===id);if(p)p.status="Archived";}KS.save();KS.audit("prospect.archived",sel.size+" prospects");sel.clear();render();};
  const nb=$("notifBtn"); if(nb)nb.onclick=()=>{const l=KS.S.notifications.map(n=>`• ${n.t} (${n.at})`).join("\n")||"Aucune notification.";alert(l);KS.S.notifications.forEach(n=>n.read=true);KS.save();render();};
  document.querySelectorAll("[data-tgl]").forEach(b=>b.onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("settings"))return;const k=b.dataset.tgl;const inp=document.querySelector(`[data-key="${k}"]`);const it=KS.S.integrations[k];if(!it.on&&!it.noKey&&!inp.value)return alert("Entrez une clé API pour activer ce connecteur (ou utilisez le mode démo).");it.key=inp.value;it.on=!it.on;KS.save();KS.audit("integration.toggled",k+" → "+(it.on?"on":"off"));render();});
  document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{KS.S.demo=(b.dataset.mode==="demo");KS.save();KS.audit("mode.changed",b.dataset.mode);render();});document.querySelectorAll("[data-test]").forEach(b=>b.onclick=async()=>{ alert("Test Sirene : "+await window.KlirSources.sirene.test()); });
  if($("optBtn"))$("optBtn").onclick=()=>{const v=$("optInput").value.trim();if(v){KS.S.optout.push(v);KS.save();KS.audit("optout.added",v);render();}};
  document.querySelectorAll("[data-mv]").forEach(b=>b.onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("crm"))return;const l=KS.S.crm.find(x=>x.id===b.dataset.mv);const order=["New","Contacted","Qualified","Proposal","Negotiation","Won","Lost"];l.stage=order[(order.indexOf(l.stage)+1)%order.length];leadLog(l,"Étape → "+l.stage);KS.save();render();});
  document.querySelectorAll("[data-deal]").forEach(b=>b.onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("crm"))return;const l=KS.S.crm.find(x=>x.id===b.dataset.deal);KS.S.deals.unshift({id:KS.uid("d"),company:l.company_name,value:5000,stage:"Proposal",prospectId:l.prospectId,at:new Date().toLocaleString()});KS.save();KS.addActivity("Deal créé : "+l.company_name);KS.audit("crm.deal.created",l.company_name);nav("/crm/deals");});
  document.querySelectorAll("[data-dst]").forEach(b=>b.onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("crm"))return;const [id,s]=b.dataset.dst.split(":");KS.S.deals.find(x=>x.id===id).stage=s;KS.save();KS.audit("crm.deal.updated",id+" → "+s);render();});
  document.querySelectorAll("[data-cosee]").forEach(b=>b.onclick=()=>{location.hash="#/crm/leads";});
  document.querySelectorAll("[data-dashopp]").forEach(b=>b.onclick=()=>{const p=KS.S.prospects.find(x=>x.id===b.dataset.dashopp);if(p&&p.searchId&&p.searchId!=="radar"&&p.searchId!=="import")location.hash="#/prospecting/results/"+p.searchId;else location.hash="#/prospects";});
  if($("mcAdd"))$("mcAdd").onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("crm"))return;KS.S.manualContacts.unshift({name:$("mcName").value||"Sans nom",role:$("mcRole").value||"—",email:$("mcEmail").value||"",co:$("mcCo").value||"—"});KS.save();KS.audit("contact.created",$("mcName").value);render();};
  if($("newCamp"))$("newCamp").onclick=()=>createCamp(KS.S.prospects.filter(p=>p.rel>=75).slice(0,20).map(p=>p.id));
  document.querySelectorAll("[data-send]").forEach(b=>b.onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("campaigns"))return;const c=KS.S.campaigns.find(x=>x.id===b.dataset.send);if(!confirm(`Activer « ${hx(c.name)} » ? Vérifiez consentement/opt-out avant tout envoi.`))return;c.status="Active";KS.save();KS.addActivity("Campagne activée");KS.notify("Campagne prête : "+c.name);KS.audit("campaign.activated",c.name);render();});
  if($("aiBtn"))$("aiBtn").onclick=askAI; document.querySelectorAll("[data-chip]").forEach(b=>b.onclick=()=>{const i=document.getElementById("aiInput"); if(i){i.value=b.dataset.chip;} askAI();});
  if($("copilotBtn"))$("copilotBtn").onclick=copilot;
  if($("radarBtn"))$("radarBtn").onclick=radarRun; document.querySelectorAll("[data-rsig]").forEach(c=>c.onchange=()=>{ KS.S.radarCfg.signals=[...document.querySelectorAll("[data-rsig]:checked")].map(x=>x.dataset.rsig); KS.save(); }); const rf=document.getElementById("rFreq"); if(rf)rf.onchange=()=>{KS.S.radarCfg.freq=rf.value;KS.save();};
  if($("enrichBtn"))$("enrichBtn").onclick=enrichSelected;
  if($("webCheckBtn"))$("webCheckBtn").onclick=async()=>{const rows=KS.S.prospects.filter(p=>curSearch?p.searchId===curSearch:true);const ids=(sel.size?[...sel]:rows.map(p=>p.id));if(!ids.length)return alert("Sélectionnez des prospects.");$("webCheckBtn").textContent="Checking 0 / "+ids.length;$("webCheckBtn").disabled=true;try{const st=await window.WebIntel.bulkCheck(ids,{onProgress:(d,t,s)=>{const el=document.getElementById("webProg");if(el)el.textContent="Checking "+d+" / "+t+" — "+s.active+" actifs • "+s.inactive+" inactifs • "+s.available+" disponibles • "+s.unknown+" inconnus.";const bar=document.getElementById("webBar");if(bar)bar.style.width=Math.round(d/t*100)+"%";$("webCheckBtn").textContent="Checking "+d+" / "+t;}});KS.notify(`Website check : ${st.active} actifs, ${st.inactive} inactifs, ${st.available} disponibles, ${st.unknown} inconnus.`);}catch(e){alert("Vérification interrompue : "+(e.message||e));}$("webCheckBtn").disabled=false;$("webCheckBtn").textContent="Check Websites";render();};
  if($("wiSave"))$("wiSave").onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("settings"))return;const w=window.WebIntel.settings();w.enabled=document.getElementById("wiEnabled").checked;w.domainCheck=document.getElementById("wiDomain").checked;w.cacheHours=Math.max(1,parseInt(document.getElementById("wiCache").value)||24);w.maxBatch=Math.min(500,Math.max(10,parseInt(document.getElementById("wiBatch").value)||100));KS.save();KS.audit("webintel.config","cache "+w.cacheHours+"h, batch "+w.maxBatch);render();};
  if($("oppSave"))$("oppSave").onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("settings"))return;const c=window.OppEngine.cfg();c.formula.icp=parseFloat(document.getElementById("oppFicp").value)||0.3;c.formula.signal=parseFloat(document.getElementById("oppFsig").value)||0.25;c.formula.need=parseFloat(document.getElementById("oppFneed").value)||0.25;c.formula.service=parseFloat(document.getElementById("oppFsvc").value)||0.2;c.thresholds.veryHigh=parseInt(document.getElementById("oppTvh").value)||90;c.thresholds.high=parseInt(document.getElementById("oppThi").value)||75;c.thresholds.medium=parseInt(document.getElementById("oppTme").value)||60;document.querySelectorAll("[data-ow]").forEach(inp=>{c.signalW[inp.dataset.ow]=parseInt(inp.value)||0;});KS.save();KS.audit("opp.config","weights updated");render();};
  function applyOppView(){var tbl=document.querySelector(".tbl table");if(!tbl||!document.getElementById("oppSort"))return;var sortV=document.getElementById("oppSort").value||"opp";var pris=[...document.querySelectorAll("[data-oppf]:checked")].map(c=>c.dataset.oppf);var webOnly=!!(document.getElementById("webOppOnly")||{}).checked;var rows=[...tbl.querySelectorAll("tr[data-opp]")];var byId={};for(const tr of rows){var cb=tr.querySelector("input[data-id]");var pp=cb&&KS.S.prospects.find(x=>x.id===cb.dataset.id);if(pp){if(window.OppEngine)window.OppEngine.ensure(pp);byId[cb.dataset.id]=pp;}}
    for(const tr of rows){var cb2=tr.querySelector("input[data-id]");var q2=cb2&&byId[cb2.dataset.id];var hide=false;if(webOnly&&tr.dataset.webopp!=="1")hide=true;if(q2){if(q2.opp_score!=null&&pris.length&&pris.indexOf(q2.opp_priority)<0)hide=true;}tr.style.display=hide?"none":"";tr._p=q2;}
    var vis=rows.filter(tr=>tr.style.display!=="none");
    vis.sort((a,b)=>{var pa=a._p||{},pb=b._p||{};var f=sortV==="icp"?"opp_icp":sortV==="need"?"opp_need":sortV==="signal"?"opp_signal_score":sortV==="dq"?"dq":sortV==="rel"?"rel":sortV==="conf"?"conf":"opp_score";var va=pa[f]==null?-1:pa[f],vb=pb[f]==null?-1:pb[f];return vb-va;});
    var tb=tbl.querySelector("tbody")||tbl;vis.forEach(tr=>tb.appendChild(tr));}
  if($("oppSort")){$("oppSort").onchange=applyOppView;document.querySelectorAll("[data-oppf]").forEach(c=>c.onchange=applyOppView);var _wo=document.getElementById("webOppOnly");if(_wo)_wo.onchange=applyOppView;applyOppView();}
  if($("icpSave"))$("icpSave").onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("search"))return;KS.S.icp={industry:$("icpInd").value,city:$("icpCity").value,size:$("icpSize").value,services:$("icpSvc").value,budget:$("icpBudget").value,signals:[...document.querySelectorAll("[data-sig]:checked")].map(c=>c.dataset.sig)};KS.save();KS.addActivity("ICP enregistré");KS.audit("icp.saved",KS.S.icp.city);render();};
  if($("icpUse"))$("icpUse").onclick=()=>{const i=KS.S.icp;const sector=i.industry&&i.industry!=="all"?sectorLabel(i.industry):"tous secteurs";KS.S.prefill=`Trouve-moi 100 entreprises ${sector} à ${i.city} (${i.size} employés) ${i.services||""}`;KS.save();nav("/prospecting/new");};
  document.querySelectorAll("[data-w]").forEach(r=>r.oninput=()=>{KS.S.weights[r.dataset.w]=parseInt(r.value);document.getElementById("w_"+r.dataset.w+"v").textContent=r.value;KS.save();});
    document.querySelectorAll("[data-oid],[data-oid2]").forEach(b=>b.onclick=()=>{sel=new Set([b.dataset.oid||b.dataset.oid2]);toCrm();});
  document.querySelectorAll("[data-dq]").forEach(b=>b.onclick=()=>showScore(b.dataset.dq,"dq"));document.querySelectorAll("[data-rel]").forEach(b=>b.onclick=()=>showScore(b.dataset.rel,"rel"));document.querySelectorAll("[data-opp]").forEach(b=>b.onclick=()=>showScore(b.dataset.opp,"opp"));document.querySelectorAll("[data-intent]").forEach(b=>b.onclick=()=>showScore(b.dataset.intent,"intent"));document.querySelectorAll("[data-conf]").forEach(b=>b.onclick=()=>showScore(b.dataset.conf,"conf"));document.querySelectorAll("[data-merge]").forEach(b=>b.onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("crm"))return;const ids=b.dataset.merge.split("|");mergeProspects(ids[0],ids[1]);render();});document.querySelectorAll("[data-ch]").forEach(s=>s.onchange=()=>{const c=KS.S.campaigns.find(x=>x.id===s.dataset.ch);c.channel=s.value;KS.save();KS.audit("campaign.channel",c.name+" → "+s.value);});document.querySelectorAll("[data-lead]").forEach(b=>b.onclick=()=>showLead(b.dataset.lead));document.querySelectorAll("[data-owatch]").forEach(b=>b.onclick=()=>{const id=b.dataset.owatch;const i=KS.S.watch.indexOf(id);i>=0?KS.S.watch.splice(i,1):KS.S.watch.push(id);KS.save();render();});
  document.querySelectorAll("[data-pl]").forEach(b=>b.onclick=()=>{const presets=[{minRel:85,minDq:80},{onlyNew:true},{noContact:true},{minRel:80},{crmOnly:true},{webKey:"noSite"},{webKey:"regInactive"},{webKey:"httpsIssue"},{webKey:"noSite"},{webKey:"noSite",minOpp:60},{minOpp:80},{oppPriority:"VERY HIGH"}];const r=smartEval(presets[+b.dataset.pl]);document.getElementById("pl"+b.dataset.pl).innerHTML=`<div class="tbl"><table>${r.slice(0,15).map(p=>`<tr><td><b>${hx(p.company_name)}</b></td><td>${hx(p.city)}</td><td>${p.dq}/${p.rel}</td><td><button data-view="${hx(p.id)}">${ui("Voir")}</button></td></tr>`).join("")||"<tr><td>"+ui("Aucun.")+"</td></tr>"}</table></div>`;bind();});
  document.querySelectorAll("[data-plcrm]").forEach(b=>b.onclick=()=>{const presets=[{minRel:85,minDq:80},{onlyNew:true},{noContact:true},{minRel:80},{crmOnly:true},{webKey:"noSite"},{webKey:"regInactive"},{webKey:"httpsIssue"},{webKey:"noSite"},{webKey:"noSite",minOpp:60},{minOpp:80},{oppPriority:"VERY HIGH"}];sel=new Set(smartEval(presets[+b.dataset.plcrm]).slice(0,20).map(p=>p.id));toCrm();});
  if($("clBtn"))$("clBtn").onclick=()=>{const f={minRel:+$("clRel").value,minDq:+$("clDq").value,city:$("clCity").value||null,ind:$("clInd").value||null};const r=smartEval(f);KS.S.customLists.unshift({f,n:r.length,at:new Date().toLocaleString()});KS.save();$("clOut").innerHTML=`<p><b>${r.length} prospects.</b></p><div class="rowb"><button id="clCrm">→ CRM (20 max)</button></div>`;document.getElementById("clCrm").onclick=()=>{sel=new Set(r.slice(0,20).map(p=>p.id));toCrm();};};
  if($("impPrev"))$("impPrev").onclick=()=>{const f=$("impFile").files[0];if(!f)return alert("Choisissez un fichier CSV.");if(f.size>window.KlirSecurity.maxImportBytes)return alert("Fichier refusé : 1 Mo maximum.");const rd=new FileReader();rd.onerror=()=>alert("Lecture du fichier impossible.");rd.onload=()=>{const r=importCsvText(String(rd.result));const out=$("impOut");out.replaceChildren();if(r.err){const p=document.createElement("p");p.textContent=r.err;out.append(p);return;}window._imp=r.rows;const p=document.createElement("p");p.textContent=r.rows.length+" nouveaux • "+r.dups+" doublons écartés.";const btn=document.createElement("button");btn.className="cta";btn.id="impGo";btn.textContent="Importer "+r.rows.length+" prospects";out.append(p,btn);btn.onclick=()=>{KS.S.prospects=[...window._imp,...KS.S.prospects];KS.save();KS.addActivity(`Import : ${window._imp.length} prospects`);KS.audit("prospect.imported",window._imp.length+" rows");KS.notify("Import terminé.");render();};};rd.readAsText(f);};
  if($("apiGen"))$("apiGen").onclick=()=>alert("Fonction désactivée : les clés API doivent être émises et vérifiées par un backend.");
  if($("apiRun"))$("apiRun").onclick=()=>{if($("apiKey").value!==KS.S.apiKey||!KS.S.apiKey){$("apiOut").textContent="Clé invalide.";return;}const ep=$("apiEp").value;const d=ep==="prospects"?KS.S.prospects.slice(0,10):ep==="searches"?KS.S.searches:KS.S.opps.slice(0,10);$("apiOut").textContent=JSON.stringify(d,null,1).slice(0,2000);KS.audit("api.called",ep);};
  document.querySelectorAll("[data-ap]").forEach(b=>b.onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("campaigns"))return;const ap=KS.S.approvals.find(x=>x.id===b.dataset.ap);ap.status="Approved";const msg=execApproval(ap);KS.save();KS.notify("Action IA approuvée : "+ap.tool);KS.audit("ai.tool.executed",ap.tool+" (approved)");KS.S.aiLog.push({me:false,t:msg});KS.save();render();});
  document.querySelectorAll("[data-rj]").forEach(b=>b.onclick=()=>{const ap=KS.S.approvals.find(x=>x.id===b.dataset.rj);ap.status="Rejected";KS.save();KS.audit("ai.tool.rejected",ap.tool);render();});
  document.querySelectorAll("[data-dap]").forEach(b=>b.onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("campaigns"))return;const [cid,did]=b.dataset.dap.split(":");const c=KS.S.campaigns.find(x=>x.id===cid);c.drafts.find(d=>d.id===did).status="Approved";KS.save();KS.audit("message.approved",cid);render();});
  document.querySelectorAll("[data-drj]").forEach(b=>b.onclick=()=>{const [cid,did]=b.dataset.drj.split(":");const c=KS.S.campaigns.find(x=>x.id===cid);c.drafts.find(d=>d.id===did).status="Rejected";KS.save();KS.audit("message.rejected",cid);render();});
  document.querySelectorAll("[data-dall]").forEach(b=>b.onclick=()=>{const c=KS.S.campaigns.find(x=>x.id===b.dataset.dall);c.drafts.forEach(d=>{if(d.status==="Draft")d.status="Approved";});KS.save();KS.audit("message.approved_all",c.id);render();});
  document.querySelectorAll("[data-ship]").forEach(b=>b.onclick=()=>{const c=KS.S.campaigns.find(x=>x.id===b.dataset.ship);if(window.KlirTeam&&!window.KlirTeam.guard("campaigns"))return;const ch=KS.S.integrations.outreach;if(!ch||!ch.on)return alert("Envoi bloqué : configurez un canal d'envoi (Réglages → Intégrations) et respectez opt-out/consentement.");const bad=(c.drafts||[]).filter(d=>d.status!=="Approved");if(bad.length)return alert(`${bad.length} brouillon(s) non approuvés. Approuvez tout avant envoi.`);c.status="Active";KS.save();KS.notify("Campagne envoyée (simulation, canal de démo) : "+c.name);KS.audit("campaign.sent",c.name+" via "+(ch.name||"canal"));render();});
  if($("saveSet"))$("saveSet").onclick=()=>{if(window.KlirTeam&&!window.KlirTeam.guard("settings"))return;KS.S.org.name=$("setOrg").value;KS.save();KS.addActivity("Réglages mis à jour");};
  if($("wipeBtn"))$("wipeBtn").onclick=()=>{if(confirm("Effacer définitivement toutes les données de cet onglet ?")){KS.deleteAccount();location.hash="#/landing";location.reload();}};
  if($("serverDiagnosticBtn"))$("serverDiagnosticBtn").onclick=async()=>{const button=$("serverDiagnosticBtn");if(button.disabled)return;button.disabled=true;const status=$("serverDiagnosticStatus");if(status)status.textContent="Vérification de la connexion…";let result=null;try{result=await window.KlirAuth.diagnoseServerConnection();}catch(e){result={ok:false,outcome:"panne"};}if(status)status.textContent=serverDiagnosticText(result);button.disabled=false;};
  if($("serverCycleBtn"))$("serverCycleBtn").onclick=async()=>{const button=$("serverCycleBtn");if(button.disabled)return;button.disabled=true;const out=$("serverCycleResult");if(out)out.textContent="Cycle en cours…";let result=null;try{result=await window.KlirAuth.runServerCycle();}catch(e){result={ok:false,outcome:"panne"};}if(out)out.textContent=JSON.stringify(result,null,2);button.disabled=false;};
  if($("profLogout"))$("profLogout").onclick=()=>leaveAccount();
  if($("profileSave"))$("profileSave").onclick=async()=>{const result=await window.KlirAuth.updateProfile($("profileName").value);profileNotice=result.error?result.error.message:"Profil enregistré.";if(!result.error)authState=window.KlirAuth.state();render();};
  if($("profileResync"))$("profileResync").onclick=()=>{resyncAccount();};if($("profileMigrate"))$("profileMigrate").onclick=async()=>{const stash=KS.peekDemoStash();if(!stash)return;if(!confirm("Copier les recherches de démonstration de cet onglet vers ce compte ? Les recherches déjà enregistrées sont conservées."))return;const merged=window.KlirAuth.mergeWorkspace(KS.S,stash);const result=await window.KlirAuth.migrateDemo(merged);if(result.error){profileNotice=result.error.message;render();return;}KS.S=merged;KS.takeDemoStash();KS.save();profileNotice="Recherches démo ajoutées sans effacer l'historique du compte.";render();};
  if($("deleteAccount"))$("deleteAccount").onclick=async()=>{const confirmation=$("deleteConfirm").value;const password=$("deletePassword").value;if(confirmation!=="SUPPRIMER")return alert("Écrivez SUPPRIMER pour confirmer.");if(!confirm("Supprimer définitivement le compte et toutes ses données ?"))return;const result=await window.KlirAuth.deleteAccount(confirmation,password);if(result.error)return alert(result.error.message||"Suppression impossible.");KS.logoutUser();nav("/landing");render();};
  if($("profBackMine"))$("profBackMine").onclick=()=>{if(window.KlirTeam)window.KlirTeam.leave();};
  if(window.WebAI&&window.WebAI.bindPage)try{window.WebAI.bindPage();}catch(e){}
  if(window.WebAI&&window.WebAI.bindAdmin)try{window.WebAI.bindAdmin();}catch(e){}
  if(window.KlirProjects&&window.KlirProjects.bindPage)try{window.KlirProjects.bindPage();}catch(e){}
  if(window.KlirProjects&&window.KlirProjects.bindAdmin)try{window.KlirProjects.bindAdmin();}catch(e){}
  if(window.KlirTeam&&window.KlirTeam.bindPage)try{window.KlirTeam.bindPage();}catch(e){}
  if(window.KlirSecours&&window.KlirSecours.bind)try{window.KlirSecours.bind();}catch(e){}
  if(window.KlirNuage&&window.KlirNuage.bind)try{window.KlirNuage.bind();}catch(e){}
  drawCharts();
}
function relaunchSearch(id){
  const s=KS.S.searches.find(x=>x.id===id);
  if(!s)return;
  const q=s.query||(s.params&&s.params.raw)||"";
  if(!String(q).trim())return alert("Cette recherche n'a pas de paramètres à relancer.");
  nav("/prospecting/new");
  const input=document.getElementById("qInput");
  if(input)input.value=q;
  runSearch(q,s.params);
}
function deleteSavedSearch(id){
  const s=KS.S.searches.find(x=>x.id===id);
  if(!s)return;
  if(!confirm("Supprimer cette recherche et ses résultats de votre compte ?"))return;
  KS.removeSearch(id);
  KS.audit("search.deleted",s.label||id);
  render();
}
async function runSearch(q,savedParams){
  if(searchRunning)return;
  searchRunning=true;
  const prog=document.getElementById("prog");
  try{
  if(!osmSearchAllowed())return alert("La démonstration et une session sans compte ne lancent aucune recherche serveur.");
  if(!q||!q.trim())return alert("Décrivez d'abord le type de client recherché.");if(window.KlirTeam&&!window.KlirTeam.guard("search"))return;
  const params=formSearchParams(q,savedParams);
  syncSearchFields(params);
  updateSearchQuote();
  if(!searchRunnable(params)){showPlaceBlock(params);return;}
  const searchCost=5+Math.ceil(params.quantity/10);
  if((KS.S.credits.balance||0)<searchCost)return alert(`Crédits insuffisants (${KS.S.credits.balance} restants, ${searchCost} requis pour : Recherche). Forfaits et packs : menu Abonnement.`);
  if(!window.KlirAuth||typeof window.KlirAuth.searchJob!=="function"){if(prog)prog.innerHTML='<div class="card" data-search-state="failure"><p><b>'+ui("Recherche indisponible")+'</b><br>'+ui("La file de recherche serveur n'est pas branchée. Aucun crédit n'est réservé.")+'</p></div>';return;}
  const parsed=document.getElementById("parsed");
  if(parsed)parsed.innerHTML=`<div class="grid4"><div class="card"><small>${ui("Secteur")}</small><b>${sectorLabel(params.industry)}</b></div><div class="card"><small>${ui("Location")}</small><b>${params.city.city}</b></div><div class="card"><small>${ui("Quantity")}</small><b>${params.quantity}</b></div><div class="card"><small>${ui("Taille")}</small><b>${sizeLabel(params.size)}</b></div></div>`;
  if(prog)prog.innerHTML='<div class="card"><b id="pt">'+ui("Recherche en file serveur…")+'</b><div class="bar"><div id="pb" style="width:35%"></div></div><small id="ps">'+ui("Le serveur réserve, exécute et règle les crédits. Vous pouvez recharger la page : la recherche continue côté serveur et son résultat sera récupéré, sans nouveau débit.")+'</small></div>';
  const payload=searchJobPayload(params);
  const pending=searchJobKey(payload);
  const result=await window.KlirAuth.searchJob({payload:payload,idempotencyKey:pending.key});
  if(result&&result.balance!=null)KS.S.credits.balance=result.balance;
  if(result&&result.searches!=null)KS.S.usage.searches=result.searches;
  const outcome=result&&result.outcome||"jobs_injoignable";
  if(!result||!result.ok){
    if(outcome!=="jobs_injoignable"&&outcome!=="en_attente")pending.clear();
    KS.save();
    if(prog)prog.innerHTML=`<div class="card" data-search-state="${outcome==="echec"?"failure":"refused"}"><p><b>${ui("Recherche non lancée ou non terminée")}</b><br>${esc(ui(SEARCH_JOB_MESSAGES[outcome]||SEARCH_JOB_MESSAGES.jobs_injoignable))}${outcome==="credits_insuffisants"?' <a href="#/tarifs">'+ui("Voir les Tarifs")+'</a>':""}</p></div>`;
    return;
  }
  pending.clear();
  const job=result.job||{};
  const places=Array.isArray(result.places)?result.places:[];
  if(!places.length){
    KS.save();
    if(prog)prog.innerHTML='<div class="card" data-search-state="empty"><p><b>'+ui("Recherche terminée, aucun résultat")+'</b><br>'+ui("Aucune fiche n'a été inventée. Le serveur n'a débité aucun crédit pour un résultat vide.")+'</p></div>';
    return;
  }
  const id=recordServerJobResult(job,places,params,q);
  curSearch=id;selExplicit=false;selSearch=id;sel=new Set();
  nav("/prospecting/results/"+id);
  }catch(error){if(prog)prog.innerHTML='<div class="card" data-search-state="failure"><p><b>'+ui("Recherche interrompue")+'</b><br>'+esc(error&&error.message||"Réponse indisponible")+'</p></div>';}
  finally{searchRunning=false;}
}
// En-tête des résultats Overture : n'affiche que des faits réels, jamais de champ vide.
// Les recherches de la file serveur n'ont ni révision ni cache : on lit la version du
// catalogue sur leurs fiches et on affiche la date de la recherche.
function overtureHeaderFacts(s,prospects){
  const clean=v=>String(v==null?"":v).trim();
  const own=(prospects||[]).filter(p=>p&&p.searchId===s.id);
  const release=clean(s.release)||clean((own.find(p=>clean(p.overture_release))||{}).overture_release);
  const facts=[];
  facts.push(s.jobId?"Source : catalogue Overture (file serveur)":"Source : Overture Maps");
  if(release)facts.push("Version "+release);
  if(!s.jobId&&clean(s.revision))facts.push("Révision "+clean(s.revision));
  if(clean(s.cacheAt))facts.push("Cache "+clean(s.cacheAt));
  if(clean(s.date))facts.push("Recherche du "+clean(s.date));
  return facts;
}
// Toute recherche passe par la file de recherche du serveur : le serveur réserve,
// exécute et règle les crédits. Le navigateur ne débite jamais directement.
const SEARCH_JOB_MESSAGES={
  jobs_disabled:"Le moteur est éteint. Aucune recherche lancée, aucun crédit réservé.",
  session_requise:"Connectez-vous. Aucune recherche lancée.",
  lieu_hors_pilote:"Ce lieu n'est pas l'un des sept centres pris en charge. Aucune recherche lancée.",
  quantite_invalide:"La quantité doit rester entre 10 et 40. Aucune recherche lancée.",
  credits_insuffisants:"Solde de crédits insuffisant. Aucune recherche lancée, aucun crédit débité.",
  rate_limited:"Trop de recherches en une minute. Réessayez dans un instant. Aucun nouveau crédit réservé.",
  limite_recherches_heure:"Garde-fou anti-abus : 30 recherches par heure au maximum. Réessayez plus tard. Aucun crédit réservé.",
  limite_recherches_jour:"Garde-fou anti-abus : 200 recherches par jour au maximum. Réessayez demain. Aucun crédit réservé.",
  place_rejected:"Lieu refusé par le serveur. Aucune recherche lancée.",
  jobs_injoignable:"Le serveur de recherche n'a pas répondu. Si une demande a été acceptée, relancez la même recherche : le serveur reprend la même demande sans nouveau débit.",
  en_attente:"La demande est en file. Relancez la même recherche dans un instant pour récupérer son résultat sans nouveau débit.",
  echec:"Recherche non terminée. Le serveur a libéré la réservation : aucun crédit n'a été débité."
};
function searchJobPayload(params){
  return {place_status:"supported",cityKey:params.cityKey,industry:params.industry||"all",quantity:params.quantity,source:"overture-places-pilot",coverage:"rayon_2200m_six_centres"};
}
function searchJobKey(payload){
  const storeKey="klir-search-job-pending-"+(authState.user&&authState.user.id||"anon");
  let pending=null;
  try{pending=JSON.parse(sessionStorage.getItem(storeKey)||"null");}catch(e){}
  if(!pending||JSON.stringify(pending.payload)!==JSON.stringify(payload)){
    pending={key:KS.uid("job"),payload:payload};
    try{sessionStorage.setItem(storeKey,JSON.stringify(pending));}catch(e){}
  }
  return {key:pending.key,clear(){try{sessionStorage.removeItem(storeKey);}catch(e){}}};
}
function emailCell(p){if(p.public_email)return `${hx(p.public_email)}${p.email_source?`<br><small>Source : <a href="${hx(p.email_source)}" target="_blank" rel="noopener noreferrer">${hx(String(p.email_source).replace(/^https?:\/\//i,"").slice(0,40))}</a>${p.email_found_at?" • "+hx(String(p.email_found_at).slice(0,10)):""}</small>`:""}`;if(mailFindable(p))return `<button data-findmail="${hx(p.id)}" title="${ui("1 crédit si un courriel est trouvé, sinon gratuit")}">${ui("Trouver le courriel")}</button>`;if(p.email_checked)return "<small>"+ui("Aucun courriel public")+"</small>";return "—";}
function mailFindable(p){return !!(p&&!p.public_email&&!p.email_checked&&p.website&&(p.place_id||p.job_id));}
function mailRef(p){return p.place_id?{id:p.place_id}:{job_id:p.job_id,name:p.company_name};}
var mailBusy=false;
async function findMails(ids){
  if(mailBusy)return;if(!authState.user||!window.KlirAuth||typeof window.KlirAuth.findPublicEmails!=="function"){alert("Connectez-vous pour trouver des courriels.");return;}
  const list=ids.map(id=>KS.S.prospects.find(x=>x.id===id)).filter(mailFindable).slice(0,25);
  if(!list.length){KS.notify("Aucune fiche à vérifier : il faut un site web et aucun courriel déjà cherché.");return;}
  if(!confirm(`Chercher le courriel public de ${list.length} fiche(s) sur leur site ?\nCoût : 1 crédit par courriel trouvé (au plus ${list.length}). Aucun crédit si rien n'est trouvé.`))return;
  mailBusy=true;KS.notify(`Recherche de courriels sur ${list.length} site(s)…`);
  let r;try{r=await window.KlirAuth.findPublicEmails(list.map(mailRef));}catch(e){r={ok:false,outcome:"service_indisponible"};}
  mailBusy=false;
  if(!r||!r.ok){const m={credits_insuffisants:"Solde de crédits insuffisant. Aucun crédit débité. Pour continuer, choisissez un forfait sur la page Tarifs (#/tarifs).",limite_recherches_heure:"Limite horaire atteinte, réessayez plus tard.",limite_recherches_jour:"Limite du jour atteinte.",session_requise:"Session expirée : reconnectez-vous."};alert(m[r&&r.outcome]||"Service de courriels indisponible. Aucun crédit débité.");return;}
  const match=(x)=>list.find(p=>(p.place_id&&p.place_id===x.id)||(!p.place_id&&p.job_id===x.job_id&&p.company_name===x.name));
  let found=0;
  for(const x of [...r.results,...r.done]){const p=match(x);if(!p)continue;if(x.id&&!p.place_id)p.place_id=x.id;if(x.email){p.public_email=x.email;p.email_source=x.source||"";p.email_found_at=new Date().toISOString();found+=r.results.includes(x)?1:0;}if(x.status==="found"||x.status==="none"||x.status==="robots"||x.checked_at)p.email_checked=true;}
  if(r.balance!=null&&KS.S.credits)KS.S.credits.balance=r.balance;
  KS.save();KS.audit("prospect.email_lookup",`${found} trouvé(s) sur ${list.length}`);
  KS.notify(`${found} courriel(s) trouvé(s) sur ${list.length} site(s). ${r.charged} crédit(s) débité(s), ${r.refunded} remboursé(s).`);
  render();
}
function searchJobProspect(row,index,job,params){
  return {
    id:"job_"+job.id+"_"+index,company_name:String(row&&row.name||""),industry:sectorLabel(params.industry),industry_key:params.industry||"all",
    category:String(row&&row.basic_category||""),city:params.city&&params.city.city||"",source:"Overture Maps",overture_release:String(row&&row.release||""),
    contacts_verified:false,collected_at:row&&row.created_at||new Date().toISOString(),phone:String(row&&row.phone||"").slice(0,40),public_email:/^[^@\s]+@[^@\s]+\.[a-z]{2,24}$/i.test(String(row&&row.email||""))?String(row.email).slice(0,254):"",email_source:/^https?:\/\//i.test(String(row&&row.email_source||""))?String(row.email_source).slice(0,300):"",email_found_at:row&&row.email_found_at||"",email_checked:!!(row&&row.email_checked_at),place_id:/^[0-9a-f-]{36}$/i.test(String(row&&row.id||""))?String(row.id):"",website:/^https?:\/\//i.test(String(row&&row.website||""))?String(row.website).slice(0,300):"",web_fields_known:row&&row.contact_fields===true,address:"",signals:[],job_id:job.id
  };
}
// Ajoute le résultat d'un job serveur à l'historique et aux prospects, une seule fois par job.
// Règle anti-doublon : un job déjà présent (job_<id>) ou supprimé par l'utilisateur n'est jamais réinséré.
// Aucun débit : le serveur a déjà réglé le reçu.
function recordServerJobResult(job,places,params,q,options){
  const id="job_"+job.id;
  const removed=Array.isArray(KS.S.removedSearchIds)?KS.S.removedSearchIds:[];
  if(KS.S.searches.some(s=>s.id===id)||removed.indexOf(id)>=0)return id;
  const restored=!!(options&&options.restored);
  const final=places.slice(0,params.quantity).map((row,index)=>{const p=searchJobProspect(row,index,job,params);const sc=E.scoreProspect(p,params,KS.S.weights);return {...p,dq:sc.data_quality_score,rel:sc.commercial_relevance_score,conf:sc.confidence_score,intent:sc.intent_score,opp:sc.opportunity_score,collection_status:"complete",searchId:id,status:"New",icp:KS.S.icp?E.icpFit(p,KS.S.icp):null};});
  try{if(window.OppEngine)final.forEach(p=>window.OppEngine.attach(p,params));}catch(e){}
  const when=restored&&job.created_at?new Date(job.created_at):new Date();
  const s={id:id,jobId:job.id,query:String(q||"").trim(),status:"terminée",label:`${sectorLabel(params.industry)} ${params.city.city} — ${final.length} fiches (file serveur)`,date:(isNaN(when)?new Date():when).toLocaleDateString(),total:final.length,qual:final.filter(p=>p.rel>=75).length,crm:0,params,dups:0,source:"Overture Maps",release:String((places.find(r=>r&&r.release)||{}).release||"")};
  KS.S.searches.unshift(s);KS.S.prospects=[...final,...KS.S.prospects];KS.S.usage.prospects+=final.length;
  KS.save();KS.addActivity(`${final.length} fiches ${restored?"récupérées":"reçues"} du serveur (contacts non vérifiés)`);KS.audit(restored?"search.restored":"search.completed",s.label);
  KS.notify(restored?`Recherche récupérée : ${final.length} fiches. Aucun nouveau débit.`:`Recherche terminée : ${final.length} fiches. Crédits réglés par le serveur.`);
  return id;
}
// Paramètres d'affichage d'un job relu depuis le serveur (ville, secteur, quantité de sa demande).
function serverJobParams(payload){
  const source=payload&&typeof payload==="object"?payload:{};
  return E.normalizeSearchParams(E.parseQuery(""),{place:null,cityKey:String(source.cityKey||""),industry:String(source.industry||"all"),quantity:Number(source.quantity)||10});
}
function serverJobQuery(params){return `${params.quantity} ${sectorLabel(params.industry)} à ${params.city?params.city.city:""}`.trim();}
// Après hydratation : rattache les jobs terminés absents de l'historique et reprend le suivi
// des jobs encore en file. Lecture seule : aucune mise en file, aucune réservation, aucun débit.
const resumingServerJobs=new Set();
async function restoreServerJobs(seq){
  if(!authState.user||!KS.S||KS.S.demo||historyLoadFailed)return 0;
  if(!window.KlirAuth||typeof window.KlirAuth.syncServerJobs!=="function")return 0;
  let found;
  try{found=await window.KlirAuth.syncServerJobs({knownSearchIds:(KS.S.searches||[]).map(s=>s&&s.id),removedSearchIds:KS.S.removedSearchIds||[]});}catch(e){return 0;}
  if(seq!=null&&seq!==syncSeq)return 0;
  if(!found||!found.ok)return 0;
  let added=0;
  for(const item of found.completed||[]){
    const params=serverJobParams(item.job.payload);
    if(!params.city)continue;
    const before=KS.S.searches.length;
    recordServerJobResult(item.job,item.places,params,serverJobQuery(params),{restored:true});
    if(KS.S.searches.length>before)added+=1;
  }
  clearSettledPendingKey(found.terminal||[]);
  for(const job of found.active||[])resumeServerJobTracking(job);
  return added;
}
// La clé de reprise de l'onglet ne doit pas renvoyer vers un job déjà terminé.
function clearSettledPendingKey(terminal){
  const storeKey="klir-search-job-pending-"+(authState.user&&authState.user.id||"anon");
  let pending=null;
  try{pending=JSON.parse(sessionStorage.getItem(storeKey)||"null");}catch(e){}
  if(pending&&terminal.some(job=>job&&job.idempotency_key&&job.idempotency_key===pending.key)){try{sessionStorage.removeItem(storeKey);}catch(e){}}
}
async function resumeServerJobTracking(job){
  if(!job||!job.id||resumingServerJobs.has(job.id))return;
  if(!window.KlirAuth||typeof window.KlirAuth.resumeServerJob!=="function")return;
  resumingServerJobs.add(job.id);
  try{
    const result=await window.KlirAuth.resumeServerJob(job);
    if(result&&result.balance!=null)KS.S.credits.balance=result.balance;
    if(result&&result.searches!=null)KS.S.usage.searches=result.searches;
    if(result&&result.ok&&Array.isArray(result.places)&&result.places.length){
      const params=serverJobParams(job.payload);
      if(params.city)recordServerJobResult({...job,...result.job},result.places,params,serverJobQuery(params),{restored:true});
    }else KS.save();
    if(appBootstrapped)render();
  }catch(e){}
  finally{resumingServerJobs.delete(job.id);}
}
var ui = function(fr){
  var I;
  try { I = typeof window !== "undefined" ? window.KlirI18n : null; } catch (error) { I = null; }
  if (I && typeof I.t === "function") return I.t(fr);
  return fr;
}
function toCrm(){if(window.KlirTeam&&!window.KlirTeam.guard("crm"))return;let n=0;const room=window.KlirBilling?window.KlirBilling.crmRoom(KS.S.crm.length):Infinity;let blocked=0;for(const id of sel){if(n>=room){blocked++;continue;}const p=KS.S.prospects.find(x=>x.id===id);if(p&&!p.inCrm){p.inCrm=true;KS.S.crm.push({id:KS.uid("l"),company_name:p.company_name,city:p.city,stage:"New",prospectId:id,log:[{t:"Lead créé depuis la recherche",at:new Date().toLocaleString()}],lastActivity:new Date().toLocaleString()});n++;}}
  const s=KS.S.searches.find(x=>x.id===curSearch); if(s)s.crm+=n; KS.save(); KS.addActivity(`${n} prospects ajoutés au CRM`);if(blocked)alert(window.KlirBilling.CRM_LIMIT_MSG+` (${blocked} non ajoutée(s))`); KS.notify(`Import CRM terminé : ${n} prospects.`); KS.audit("crm.lead.created",n+" leads"); render();}
function exportRows(){return rowsForExport(KS.S.prospects,curSearch,sel,selExplicit,selSearch);}
function exportCsv(){if(window.KlirTeam&&!window.KlirTeam.guard("export"))return;const rows=exportRows();if(!rows.length)return alert("Sélection vide.");
  KS.S.usage.exports++;
  const csv=exportCsvText(rows);
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download="klir-prospects.csv";a.click();KS.save();KS.addActivity("Export CSV ("+rows.length+")");KS.audit("prospect.exported",rows.length+" rows");}
function createCamp(ids){if(window.KlirTeam&&!window.KlirTeam.guard("campaigns"))return;if(!ids.length){KS.addActivity("Sélection vide");return alert("Sélectionnez des prospects.");}const c={id:KS.uid("c"),name:`Campagne ${KS.S.campaigns.length+1} — ${ids.length} prospects`,prospects:ids,status:"Draft",created:new Date().toLocaleDateString(),message:"Objet : Une question concernant votre activité"};KS.S.campaigns.unshift(c);KS.save();KS.addActivity("Campagne créée");KS.audit("campaign.created",c.name);nav("/campaigns");}
// LCAP/CASL : tout brouillon de message électronique commercial porte l'identification de l'expéditeur et un mécanisme d'exclusion.
function caslFooter(){const org=KS.S.org&&KS.S.org.name?String(KS.S.org.name):"[Nom de votre entreprise]";return "\n\n—\n"+org+" · [adresse postale] · [courriel ou téléphone]\nVous ne souhaitez plus recevoir nos messages ? Répondez « STOP » : nous retirerons votre adresse sous 10 jours ouvrables.";}
function withCaslFooter(txt){const t=String(txt||"");return /Répondez « STOP »/.test(t)?t:t+caslFooter();}
async function genMessages(){if(window.KlirTeam&&!window.KlirTeam.guard("messages"))return;const rows=KS.S.prospects.filter(p=>sel.has(p.id)).slice(0,5);if(!rows.length){KS.addActivity("Sélection vide");return alert("Sélectionnez des prospects.");}
  if(!spendCredits(rows.length,"Messages IA"))return;
  document.getElementById("msgOut").innerHTML="<div class='card'>"+ui("Klir AI rédige... (revue humaine requise avant envoi)")+"</div>";
  const drafts=[];const out=[];for(const p of rows){const fb=`Bonjour ${p.company_name},\nJ'ai remarqué votre activité (${p.industry}) à ${p.city}. ${p.signals[0]? "Félicitations pour : "+p.signals[0]+".":""} Seriez-vous ouvert à un échange de 15 min sur la façon dont nous aidons les entreprises comme la vôtre ?\nCordialement,\n${KS.S.org?KS.S.org.name:"Klirline"}`;
    const txt=await KS.aiText(`Rédige un message de prospection B2B court et poli pour ${p.company_name} (${p.industry}, ${p.city}). Basé uniquement sur des infos publiques.`,fb);
    drafts.push({id:KS.uid("d"),prospectId:p.id,text:withCaslFooter(typeof absorbExternal==="function"?absorbExternal(txt):txt),status:"Draft"});
    out.push(`<div class="card"><b>${hx(p.company_name)}</b> <span class="pill">${ui("Draft")}</span><p>${hx(drafts[drafts.length-1].text).replace(/\n/g,"<br>")}</p></div>`);}
  const c={id:KS.uid("c"),name:`Brouillons IA — ${rows.length} prospects (${new Date().toLocaleDateString()})`,prospects:rows.map(p=>p.id),drafts,status:"Review",created:new Date().toLocaleDateString(),message:"Objet : Une question concernant votre activité"};
  KS.S.campaigns.unshift(c);KS.S.usage.ai+=rows.length;KS.save();KS.addActivity("Messages IA préparés → campagne en Review");KS.audit("ai.tool.executed","generate_outreach x"+rows.length);
  document.getElementById("msgOut").innerHTML=out.join("")+`<div class="card"><b>→ Brouillons enregistrés dans « ${hx(c.name)} » (statut Review).</b> <button data-nav="#/campaigns">${ui("Revoir et approuver")}</button></div>`;}
function showDrawer(id){const p=KS.S.prospects.find(x=>x.id===id);if(!p)return;
  document.getElementById("drawer").innerHTML=`<div class="drawer"><button type="button" data-dismiss aria-label="${ui("Fermer")}"><span class="ico ico-x" aria-hidden="true"></span></button>
  <h2>${hx(p.company_name)}</h2><p>${hx(p.industry||"—")} • ${hx(p.address)}, ${hx(p.city)}</p>
  <div class="grid4"><div class="card"><small>${ui("Opportunity")}</small><b><button class="scoreBtn" data-opp="${hx(p.id)}">${E.oppOf(p)}</button></b></div><div class="card"><small>${ui("Data Quality")}</small><b><button class="scoreBtn" data-dq="${hx(p.id)}">${p.dq}</button></b></div><div class="card"><small>${ui("Relevance")}</small><b><button class="scoreBtn" data-rel="${hx(p.id)}">${p.rel}</button></b></div><div class="card"><small>${ui("Intent")}</small><b><button class="scoreBtn" data-intent="${hx(p.id)}">${E.intentOf(p)}</button></b></div><div class="card"><small>${ui("Confiance")}</small><b><button class="scoreBtn" data-conf="${hx(p.id)}">${p.conf}</button></b></div><div class="card"><small>${ui("Collecte")}</small><b>${collectedLabel(p.collected_at)||"Non renseigné"}</b></div></div>
  <h4>${ui("Pourquoi cette entreprise ?")}</h4><div class="why">Secteur correspondant : ${hx(p.industry)}<br>Localisation correspondante : ${hx(p.city)}<br>Taille : ${hx(sizeLabel(p.employee_range))}<br>Signal publié : ${hx((p.signals&&p.signals[0])||"Aucun signal publié")}<br>${collectedLabel(p.collected_at)||"Date de collecte non renseignée"} (source : ${hx(p.source||"—")})<br><small>Raison de la qualification : Q ${p.dq}/100, R ${p.rel}/100</small></div><h4>${ui("Coordonnées publiées")}</h4><p>${hx(p.website||"—")}<br>${hx(p.phone||"—")}<br>${hx(p.public_email||"—")}<br>${hx(p.address)}, ${hx(p.city)} ${hx(p.postal_code)}<br>Source : ${hx(p.source)}</p>
  <h4>${ui("Origine des champs")}</h4><p><small>Identifiants OSM : ${hx(Array.isArray(p.osm_ids)&&p.osm_ids.length?p.osm_ids.join(", "):"Non renseigné")}<br>Sources de champs : ${hx(p.field_sources&&Object.keys(p.field_sources).length?Object.keys(p.field_sources).map(function(field){return field+" ← "+p.field_sources[field];}).join(" · "):"Non renseigné")}<br>Statut de collecte : ${p.collection_status||"Non renseigné"}<br>${ui("Un champ vide n'a pas été vérifié.")}</small></p>
  <button type="button" id="dFix">${ui("Signaler une correction")}</button><p id="dFixMsg" role="status"></p>
  ${window.WebIntel?window.WebIntel.drawerHTML(p):""}
${window.OppEngine?window.OppEngine.drawerHTML(p):""}
  ${window.WebAI?window.WebAI.drawerBlock(p):""}
  ${window.KlirProjects?window.KlirProjects.drawerBlock(p):""}
<h4>${ui("Analyse IA (estimation)")}</h4><p><i>${hx(typeof p.ai==="string"&&p.ai.trim()?p.ai:"Aucune analyse disponible pour cette fiche.")}</i></p>${p.icp!=null?`<p><b>ICP fit : ${p.icp}/100</b></p>`:""}${p.enrichedFrom?`<p><small>Enrichi : ${Object.entries(p.enrichedFrom).map(([k,v])=>hx(k)+"←"+hx(v)).join(", ")}</small></p>`:""}<h4>${ui("Signaux")}</h4><p>${(p.signals||[]).map(s=>`<span class="pill">${hx(s)}</span>`).join(" ")||"—"}</p>
  <button class="cta" id="dCrm">${ui("Ajouter au CRM")}</button></div>`;
  document.getElementById("dCrm").onclick=()=>{sel=new Set([id]);curSearch=p.searchId;toCrm();}; document.getElementById("dFix").onclick=()=>{KS.audit("fiche.correction",p.id+" "+(p.company_name||""));const msg=document.getElementById("dFixMsg");if(msg)msg.textContent="Demande notée sur ce compte. Elle n'est envoyée nulle part : Klirline n'a pas encore publié de canal de support.";}; if(window.WebAI&&window.WebAI.afterDrawer)try{window.WebAI.afterDrawer(p);}catch(e){} if(window.KlirProjects&&window.KlirProjects.afterDrawer)try{window.KlirProjects.afterDrawer(p);}catch(e){} const _wr=document.getElementById("wRecheck");if(_wr)_wr.onclick=async()=>{_wr.textContent="Vérification...";try{await window.WebIntel.checkProspect(p,{force:true});}catch(e){}showDrawer(id);}; document.querySelectorAll(".drawer [data-dq]").forEach(x=>x.onclick=()=>showScore(id,"dq")); document.querySelectorAll(".drawer [data-rel]").forEach(x=>x.onclick=()=>showScore(id,"rel")); document.querySelectorAll(".drawer [data-opp]").forEach(x=>x.onclick=()=>showScore(id,"opp")); document.querySelectorAll(".drawer [data-intent]").forEach(x=>x.onclick=()=>showScore(id,"intent")); document.querySelectorAll(".drawer [data-conf]").forEach(x=>x.onclick=()=>showScore(id,"conf")); }
function showScore(id,kind){ const p=KS.S.prospects.find(x=>x.id===id); if(!p) return; const W=KS.S.weights; let rows=[]; if(kind==="dq"){ rows=[["Site web",p.website?20:0],["Téléphone pro",p.phone?20:0],["Email pro",p.public_email?20:0],["Adresse",p.address?15:0],["Secteur renseigné",p.industry?15:0],["Base",10]]; } else if(kind==="rel"){ const s=KS.S.searches.find(x=>x.id===p.searchId); const ind=s?s.params.industry:p.industry_key; rows=[["Base",30],["Secteur",(!ind||ind==="all"||p.industry_key===ind)?W.industry:0],["Localisation ("+p.city+")",(s&&p.city===s.params.city.city)?W.location:0],["Signaux x"+p.signals.length,Math.min(W.signals,p.signals.length*4)],["Taille ("+(p.employee_range||"?")+")",(s&&s.params.size&&p.employee_range===s.params.size)?W.size:0],["ICP fit",p.icp!=null&&p.icp>=70?5:0]]; } else if(kind==="conf"){ rows=[["Data Quality × 0,4",Math.round(p.dq*0.4)],["Pertinence × 0,6",Math.round(p.rel*0.6)]]; } else if(kind==="intent"){ const IW={"Entreprise récente":30,"Recrutement":20,"Expansion":20,"Nouveau site":15,"Présence numérique active":10,"Activité récente":10}; rows=[["Base",5]].concat(p.signals.map(sg=>[sg,IW[sg]||5])); } else { rows=[["Pertinence × 0,45",Math.round(p.rel*0.45)],["Data Quality × 0,2",Math.round(p.dq*0.2)],["Confiance × 0,15",Math.round(p.conf*0.15)],["Intent × 0,2",Math.round(E.intentOf(p)*0.2)]]; } const tot=rows.reduce((a,r)=>a+r[1],0); document.getElementById("modal").innerHTML=`<div class="modal" id="mBack"><div class="box"><h3>${({dq:"Data Quality",rel:"Relevance",conf:"Confidence",intent:"Intent",opp:"Opportunity"})[kind]||kind} — ${hx(p.company_name)}</h3>${rows.map(r=>`<div class="row"><span>${hx(r[0])}</span><b>+${r[1]}</b></div>`).join("")}<div class="row"><span><b>${ui("Total")}</b></span><b>${tot}/100</b></div><p><small>${ui("Estimation calculée à partir des données publiques collectées, pas une garantie.")}</small></p><button class="cta" id="mClose">${ui("Fermer")}</button></div></div>`; document.getElementById("mClose").onclick=()=>{document.getElementById("modal").innerHTML="";}; document.getElementById("mBack").onclick=e=>{if(e.target.id==="mBack")document.getElementById("modal").innerHTML="";}; } var TOOL_DEFS={search_prospects:{risk:"read"},get_prospect:{risk:"read"},qualify_prospect:{risk:"read"},score_prospect:{risk:"read"},add_to_crm:{risk:"write"},export_prospects:{risk:"write"},generate_outreach:{risk:"write"},create_campaign:{risk:"external"},send_message:{risk:"external"}};
function runTool(name,desc,payload){const def=TOOL_DEFS[name]||{risk:"write"};
  if(def.risk==="read"){KS.audit("ai.tool.executed",name);return {auto:true};}
  const ap={id:KS.uid("ap"),tool:name,desc:desc||"",payload:payload||{},status:"Pending",at:new Date().toLocaleString()};
  KS.S.approvals.unshift(ap);KS.save();KS.notify(`Action IA nécessitant approbation : ${name} — ${desc||""}`);KS.audit("ai.tool.requested",name+" — "+(desc||""));
  return {approval:ap};}
function leadLog(l,txt){ l.log=l.log||[]; l.log.unshift({t:txt,at:new Date().toLocaleString()}); l.lastActivity=new Date().toLocaleString(); } function showLead(id){ const l=KS.S.crm.find(x=>x.id===id); if(!l)return; const p=KS.S.prospects.find(x=>x.id===l.prospectId); const d=KS.S.deals.find(dd=>dd.prospectId===l.prospectId); document.getElementById("modal").innerHTML=`<div class="modal" id="mBack"><div class="box"><h3>${hx(l.company_name)}</h3>${reviewNotice(p)}<p><small>${p?hx(p.industry)+" • ":""}${hx(l.city)}${p?(p.overture_id?" • Qualification commerciale non établie":" • Pertinence "+p.rel+" / Opp "+E.oppOf(p)):""}</small></p><label>${ui("Étape")}<select id="ldStage">${["New","Contacted","Qualified","Proposal","Negotiation","Won","Lost"].map(sg=>`<option value="${sg}" ${l.stage===sg?"selected":""}>${stageLabel(sg)}</option>`).join("")}</select></label><div class="grid4"><label>${ui("Responsable")}<input id="ldOwner" value="${hx(l.owner||"")}" placeholder="${ui("Qui suit ce lead ?")}"></label><label>${ui("Valeur potentielle $")}<input id="ldValue" type="number" value="${d?d.value:(l.value??0)}"></label></div><div class="grid4"><label>${ui("Prochaine action")}<input id="ldNext" value="${hx(l.nextAction||"")}" placeholder="ex : Appel de suivi"></label><label>${ui("Date de relance")}<input id="ldDate" type="date" value="${l.nextDate||""}"></label></div><label>${ui("Note")}<textarea id="ldNote" rows="2" placeholder="${ui("Ajouter une note…")}"></textarea></label><div class="rowb"><button class="cta" id="ldSave">${ui("Enregistrer")}</button><button id="ldClose">${ui("Fermer")}</button></div><h4>${ui("Historique")}</h4>${(l.log||[]).map(x=>`<div class="row"><span>${hx(x.t)}</span><small>${hx(x.at)}</small></div>`).join("")||"<small>"+ui("Aucune activité.")+"</small>"}</div></div>`; const close=()=>{document.getElementById("modal").innerHTML="";}; document.getElementById("ldClose").onclick=close; document.getElementById("mBack").onclick=e=>{if(e.target.id==="mBack")close();}; document.getElementById("ldSave").onclick=()=>{ if(window.KlirTeam&&!window.KlirTeam.guard("crm"))return;const ns=document.getElementById("ldStage").value; if(ns!==l.stage){leadLog(l,"Étape : "+l.stage+" → "+ns);l.stage=ns;} l.owner=document.getElementById("ldOwner").value; const v=parseInt(document.getElementById("ldValue").value)||0; if(d)d.value=v; else l.value=v; const na=document.getElementById("ldNext").value, nd=document.getElementById("ldDate").value; if(na!==l.nextAction||nd!==l.nextDate){leadLog(l,"Relance : "+(na||"—")+" ("+(nd||"sans date")+")");l.nextAction=na;l.nextDate=nd;} const note=document.getElementById("ldNote").value.trim(); if(note)leadLog(l,"Note : "+note); KS.save(); KS.audit("crm.lead.updated",l.company_name); close(); render(); }; } function execApproval(ap){
  if(ap.tool==="add_to_crm"){const room=window.KlirBilling?window.KlirBilling.crmRoom(KS.S.crm.length):Infinity;if(room<=0)return window.KlirBilling.CRM_LIMIT_MSG;const n=KS.S.prospects.filter(p=>!p.inCrm&&(!ap.payload.filter||p.rel>=75)).slice(0,Math.min(ap.payload.count||10,room));n.forEach(p=>{p.inCrm=true;KS.S.crm.push({id:KS.uid("l"),company_name:p.company_name,city:p.city,stage:"New",prospectId:p.id});});KS.addActivity(`Ajout CRM via Klir AI (${n.length})`);return `${n.length} prospects ajoutés au CRM. `;}
  if(ap.tool==="create_campaign"){const ids=KS.S.prospects.filter(p=>p.rel>=75&&!p.inCrm).slice(0,10).map(p=>p.id);const c={id:KS.uid("c"),name:`Campagne Klir AI — ${ids.length} prospects`,prospects:ids,drafts:[],status:"Review",created:new Date().toLocaleDateString(),message:"Objet : Une question concernant votre activité"};KS.S.campaigns.unshift(c);KS.addActivity("Campagne créée (Review)");return `Campagne créée en Review : « ${c.name} ». Validez-la dans Campagnes.`;}
  if(ap.tool==="generate_outreach"){return `Rendez-vous dans Résultats, sélectionnez des prospects puis « Messages IA » — les brouillons passeront en Review.`;}
  if(ap.tool==="send_message"){const ch=KS.S.integrations.outreach;if(!ch||!ch.on)return `Envoi bloqué : aucun canal configuré (Réglages → Intégrations).`;return `Canal actif : envoi simulé enregistré au journal (aucun vrai envoi dans ce MVP local).`;}
  if(ap.tool==="export_prospects"){exportCsv();return `Export CSV lancé. `;}
  return `Action ${ap.tool} exécutée.`;}
async function askAI(){const inp=document.getElementById("aiInput");const q=inp.value.trim();if(!q)return;
  KS.S.aiLog.push({me:true,t:q});inp.value="";KS.S.aiLog.push({me:false,t:"..."});KS.save();render();
  const low=q.toLowerCase();let resp="";
  if(/trouve|cherche|search/i.test(q)){const pr=E.parseQuery(q);if(!searchRunnable(pr)){resp=(pr.place&&pr.place.message)||"Ce lieu n'est pas recherché. Aucune autre ville n'est proposée.";}else{resp=`Je prépare une recherche : ${sectorLabel(pr.industry)} à ${pr.city.city}, ${pr.city.province}, ${pr.city.country}, ${pr.quantity} prospects maximum. Ce n'est pas une couverture mondiale. Cliquez sur « Trouver mes prospects » pour l'exécuter.`;}KS.S.prefill=q;KS.save();}
  else if(/meilleur|top|20/i.test(q)){const top=[...KS.S.prospects].sort((a,b)=>b.rel-a.rel).slice(0,5);resp=top.length?("Vos meilleurs prospects :<br>"+top.map(p=>`• ${p.company_name} (${p.rel}/100) — ${p.city}`).join("<br>")):"Aucun prospect pour l'instant. Lancez une recherche.";}
  else if(/pourquoi|qualifi/i.test(q)){const p=[...KS.S.prospects].sort((a,b)=>b.rel-a.rel)[0];resp=p?`${p.company_name} est qualifié car : ${p.ai} (Q:${p.dq}, R:${p.rel})`:"Lancez d'abord une recherche.";}
  else if(/aujourd|relance|suivi|recontacter/i.test(q)){ const today=new Date().toISOString().slice(0,10); const due=KS.S.crm.filter(l=>l.nextDate&&l.nextDate<=today&&l.stage!=="Won"&&l.stage!=="Lost"); resp=due.length?("À recontacter :<br>"+due.slice(0,10).map(l=>`• ${l.company_name} — ${l.nextAction||"relance"} (${l.nextDate})`).join("<br>")):"Aucune relance due. Définissez des dates de relance dans vos fiches leads."; } else if(/message|prépare|campagne/i.test(q)){runTool("generate_outreach","préparer des brouillons",{});resp="J'ai placé une demande « generate_outreach » en approbation ci-dessus. Les brouillons passeront par une campagne en Review (revue humaine obligatoire).";}
  else if(window.OppEngine&&/pourquoi.*(numéro 1|numero 1|premier|number 1|classé|rank)|why.*(1|first)/.test(low)){const arr=KS.S.prospects.map(p=>window.OppEngine.ensure(p)).filter(p=>p.opp_score!=null).sort((a,b)=>b.opp_score-a.opp_score);const p0=arr[0];resp=p0?(`<b>${p0.company_name}</b> est classé n°1 car : opportunité ${p0.opp_score}/100 (${p0.opp_priority}) — ICP ${p0.opp_icp}, signaux ${p0.opp_signal_score}, besoin ${p0.opp_need}. Signaux clés : ${((p0.opp_signals||[]).slice(0,4).map(g=>(window.OppEngine.signalLabel(g.signal_name)||g.evidence||"")).join(", "))||"—"}.`):"Lancez d'abord une recherche.";}
  else if(window.OppEngine&&/besoin marketing|marketing need|fort.*marketing/.test(low)){const arr=KS.S.prospects.map(p=>window.OppEngine.ensure(p)).filter(p=>(p.opp_needs&&p.opp_needs.marketing>=65)).sort((a,b)=>b.opp_needs.marketing-a.opp_needs.marketing);resp=arr.length?("Prospects à fort besoin marketing :<br>"+arr.slice(0,8).map(p=>`• ${p.company_name} — besoin marketing ${p.opp_needs.marketing}/100`).join("<br>")):"Aucun fort besoin marketing détecté pour l'instant.";}
  else if(window.OppEngine&&/opportunit.*(80|85|90|supérieur|superieur)|score.*(80|85|90)/.test(low)){const m=low.match(/(\d{2,3})/);const th=m?parseInt(m[1]):80;const arr=KS.S.prospects.map(p=>window.OppEngine.ensure(p)).filter(p=>p.opp_score!=null&&p.opp_score>=th).sort((a,b)=>b.opp_score-a.opp_score);resp=arr.length?(`Prospects opportunité ≥ ${th} (${arr.length}) :<br>`+arr.slice(0,10).map(p=>`• ${p.company_name} — ${p.opp_score} (${p.opp_priority})`).join("<br>")):`Aucun prospect ≥ ${th} pour l'instant.`;}
  else if(window.OppEngine&&/contacter aujourd|contact today|que faire|priorité|priorite|qui.*contact/.test(low)){const arr=KS.S.prospects.map(p=>window.OppEngine.ensure(p)).filter(p=>!p.inCrm&&p.opp_score!=null).sort((a,b)=>b.opp_score-a.opp_score).slice(0,5);resp=arr.length?("À contacter en priorité :<br>"+arr.map((p,i)=>`${i+1}. <b>${p.company_name}</b> — opportunité ${p.opp_score} (${p.opp_priority||"—"}).`).join("<br>")):"Aucune opportunité à contacter (lancez une recherche).";}
  else if(window.OppEngine&&/quelle offre|quel service|which (service|offer)/.test(low)){resp="KlirProspect prépare la liste et les scores ; le choix de l'offre ou du service à proposer reste le vôtre.";}
  else if(/ajoute.*crm/i.test(q)){const nq=q.match(/(\d+)/);const cnt=nq?Math.min(50,parseInt(nq[1])):10;runTool("add_to_crm",`ajouter ${cnt} prospects au CRM`,{count:cnt});resp=`Demande « add_to_crm » créée — approuvez-la ci-dessus pour exécuter. (Lecture : automatique ; écriture : approbation requise.)`;}
  else if(window.WebIntel&&/sans site|pas de site actif|no active website|sans site web/i.test(q)){const r=KS.S.prospects.filter(p=>{window.WebIntel.ensure(p);return (p.website_status==="INACTIVE"||p.website_status==="REGISTERED_INACTIVE"||p.website_status==="AVAILABLE"||!p.domain_name);});resp=r.length?(`Prospects sans site actif (${r.length}) :<br>`+r.slice(0,10).map(p=>`• ${p.company_name} — ${window.WebIntel.badgeSite(p)} (${p.city})`).join("<br>")):"Aucun prospect sans site actif détecté. Lancez « Check Websites » dans les résultats pour vérifier.";}
  else if(window.WebIntel&&/domaine enregistre.*sans site|registered.*inactive|enregistr.*inactif/i.test(q)){const r=KS.S.prospects.filter(p=>{window.WebIntel.ensure(p);return (p.website_status==="INACTIVE"||p.website_status==="REGISTERED_INACTIVE")&&p.domain_status==="REGISTERED";});resp=r.length?(`Domaine enregistré mais site inactif (${r.length}) :<br>`+r.slice(0,10).map(p=>`• ${p.company_name} — ${p.domain_name} (${p.city})`).join("<br>")):"Aucun prospect « domaine enregistré / site inactif » pour l'instant. Vérifiez les sites d'abord.";}
  else if(window.WebIntel&&/https|ssl|presence web|présence|digital|numérique/i.test(q)){const noH=KS.S.prospects.filter(p=>p.website_https===false).length;const ina=KS.S.prospects.filter(p=>p.website_status==="INACTIVE"||p.website_status==="REGISTERED_INACTIVE").length;const av=KS.S.prospects.filter(p=>p.domain_status==="AVAILABLE").length;const unk=KS.S.prospects.filter(p=>!p.website_status||p.website_status==="UNKNOWN").length;resp=`Opportunités de présence numérique :<br>• Site inactif : ${ina}<br>• HTTPS manquant : ${noH}<br>• Domaine potentiellement disponible : ${av}<br>• Non vérifiés : ${unk}<br><small>Observations techniques — vérification manuelle recommandée. Utilisez Smart Lists → « No Active Website ».</small>`;}
  else{resp=await KS.aiText(`Tu es Klir AI, assistant de prospection B2B. Réponds brièvement en français : ${q}`,`Je peux vous aider à chercher, qualifier, ajouter au CRM et préparer des messages. Essayez : « Trouve-moi 100 entreprises à Montréal, tous secteurs ».`);}
  KS.S.aiLog[KS.S.aiLog.length-1]={me:false,t:resp};KS.save();render();}
function copilot(){const noAct=KS.S.prospects.filter(p=>p.rel>=75&&!p.inCrm);const icpHit=KS.S.icp?noAct.filter(p=>E.icpFit(p,KS.S.icp)>=70):[];const drafts=KS.S.campaigns.flatMap(c=>c.drafts||[]).filter(d=>d.status==="Draft");const pend=KS.S.approvals.filter(a=>a.status==="Pending");const opps=KS.S.opps.filter(o=>{const p=KS.S.prospects.find(x=>x.id===o.prospectId);return p&&!p.inCrm;});
  let h=`<p><b>Vous avez ${noAct.length} prospects qualifiés sans activité.</b>${icpHit.length?` ${icpHit.length} correspondent fortement à votre ICP.`:""} ${drafts.length?`${drafts.length} brouillon(s) en attente de revue.`:""} ${pend.length?`${pend.length} action(s) IA à approuver.`:""} ${opps.length?`${opps.length} opportunité(s) radar non traitées.`:""}</p><div class="rowb">`;
  if(icpHit.length)h+=`<button data-co="crm">Préparer liste + CRM (${Math.min(10,icpHit.length)})</button>`;
  if(noAct.length)h+=`<button data-co="msg">Préparer messages</button>`;
  h+=`</div>`; const today=new Date().toISOString().slice(0,10); const due=KS.S.crm.filter(l=>l.nextDate&&l.nextDate<=today&&l.stage!=="Won"&&l.stage!=="Lost"); if(due.length){ h+=`<h4>À recontacter aujourd’hui (${due.length})</h4>`+due.slice(0,5).map(l=>`<div class="row"><div><b>${hx(l.company_name)}</b><br><small>${hx(l.nextAction||"Relance")} • prévu le ${l.nextDate}</small></div><button data-lead="${hx(l.id)}">${ui("Ouvrir")}</button></div>`).join(""); } document.getElementById("copilotOut").innerHTML=h; document.querySelectorAll("#copilotOut [data-lead]").forEach(b=>b.onclick=()=>showLead(b.dataset.lead));
  document.querySelectorAll("[data-co]").forEach(b=>b.onclick=()=>{if(b.dataset.co==="crm"){const ids=(icpHit.length?icpHit:noAct).slice(0,10).map(p=>p.id);sel=new Set(ids);curSearch=null;toCrm();}else{const ids=noAct.slice(0,5).map(p=>p.id);sel=new Set(ids);genMessagesRadar(ids);}});
  KS.audit("ai.tool.executed","sales_copilot");}
async function genMessagesRadar(ids){const rows=KS.S.prospects.filter(p=>ids.includes(p.id));if(!rows.length)return alert("Sélection vide.");if(!spendCredits(rows.length,"Messages IA"))return;
  const drafts=[];for(const p of rows){const txt=await KS.aiText(`Message B2B court pour ${p.company_name} (${p.industry}, ${p.city}).`, `Bonjour ${p.company_name}, échange de 15 min ? — ${KS.S.org?KS.S.org.name:"Klirline"}`);drafts.push({id:KS.uid("d"),prospectId:p.id,text:withCaslFooter(typeof absorbExternal==="function"?absorbExternal(txt):txt),status:"Draft"});}
  KS.S.campaigns.unshift({id:KS.uid("c"),name:`Brouillons Copilot — ${rows.length} prospects`,prospects:rows.map(p=>p.id),drafts,status:"Review",created:new Date().toLocaleDateString(),message:"Objet : Une question concernant votre activité"});KS.save();KS.addActivity("Copilot : brouillons en Review");KS.notify("Copilot : campagne en Review, à valider.");nav("/campaigns");}
async function radarRun(){
  // Le radar débitait directement le registre depuis le navigateur. Il reste
  // fermé tant qu'il ne passe pas par la file de recherche du serveur.
  KS.notify("Radar indisponible : toutes les recherches passent par la file serveur. Lancez une recherche depuis « Trouver des prospects ». Aucun crédit n'a été réservé.");
}
async function enrichSelected(){if(window.KlirTeam&&!window.KlirTeam.guard("search"))return;const rows=KS.S.prospects.filter(p=>sel.has(p.id));if(!rows.length)return alert("Sélectionnez des prospects.");if(!spendCredits(rows.length*2,"Enrichissement waterfall"))return;
  let filled=0;for(const p of rows){const r=E.enrichWaterfall(p,KS.S.integrations);filled+=r.filled.length;const sc=E.scoreProspect(p,KS.S.searches.find(s=>s.id===p.searchId)?.params||{industry:p.industry_key,cityKey:"default",city:KlirData.CITIES.default},KS.S.weights);p.dq=sc.data_quality_score;p.rel=sc.commercial_relevance_score;p.intent=sc.intent_score;p.opp=sc.opportunity_score;}
  if(KS.S.integrations.osm&&KS.S.integrations.osm.on&&window.KlirSources&&window.KlirSources.osm){ for(const p of rows){ if(!p.address)continue; try{ const g=await window.KlirSources.osm.lookup(p.address+", "+p.city); if(g){ p.geo=g; p.addrVerified=g.label; filled++; } }catch(e){} } } KS.save();KS.addActivity(`Enrichissement waterfall : ${filled} champs complétés sur ${rows.length} prospects`);KS.audit("enrichment.completed",rows.length+" prospects");render();}
function importCsvText(txt){let lines;try{lines=window.KlirSecurity.csvRows(txt);}catch(error){return {err:"CSV invalide : vérifiez les guillemets et le nombre de colonnes."};}if(lines.length<2)return {err:"Fichier vide."};
  const head=lines[0].map(h=>h.toLowerCase().trim());
  const col=(...ns)=>head.findIndex(h=>ns.some(n=>h.includes(n)));
  const ci={name:col("nom","name","societe","company"),city:col("ville","city"),phone:col("tel","phone"),email:col("email","mail"),ind:col("secteur","industr","activite"),web:col("site","web","url")};
  if(ci.name<0)return {err:"Colonne nom introuvable."};
  const known=new Set(KS.S.prospects.map(p=>E.fingerprint(p)));const out=[];let dups=0;
  for(const ln of lines.slice(1,1001)){const c=ln.map(v=>window.KlirSecurity.text(v,500));const name=(c[ci.name]||"").trim();if(!name)continue;
    const p={id:KS.uid("p"),company_name:name,city:ci.city>=0?(c[ci.city]||"Montréal"):"Montréal",province:"QC",country:"Canada",address:"",postal_code:"",phone:ci.phone>=0?(c[ci.phone]||""):"",public_email:ci.email>=0?(c[ci.email]||""):"",industry:ci.ind>=0?(c[ci.ind]||"Services"):"Services",industry_key:"services",website:ci.web>=0?(c[ci.web]||""):"",domain:"",description:"",employee_range:"",social_links:{},source:"Import client",source_url:"",last_verified:"",collected_at:new Date().toISOString(),signals:[],status:"New"};
    p.domain=E.normDomain(p.website);
    if(known.has(E.fingerprint(p))){dups++;continue;}known.add(E.fingerprint(p));
    const sc=E.scoreProspect(p,{industry:p.industry_key,cityKey:"default",city:KlirData.CITIES.default},KS.S.weights);p.dq=sc.data_quality_score;p.rel=sc.commercial_relevance_score;p.conf=sc.confidence_score;p.intent=sc.intent_score;p.opp=sc.opportunity_score;p.ai="Import client — à qualifier.";p.searchId="import";
    try{if(window.OppEngine)window.OppEngine.attach(p,{industry:p.industry_key,cityKey:"default",city:window.KlirData.CITIES.default});}catch(e){}
    out.push(p);}
  return {rows:out,dups};}
function drawCharts(){const c=document.getElementById("ch");if(c){const x=c.getContext("2d");x.fillStyle="#6366f1";[40,70,55,90,80,110,95].forEach((v,i)=>x.fillRect(10+i*48,150-v,30,v));}
  const c2=document.getElementById("ch2");if(c2){const x=c2.getContext("2d");x.fillStyle="#10b981";[30,60,90,70,120,140,110].forEach((v,i)=>x.fillRect(10+i*80,170-v,50,v));}}
if(window.KlirAuth){
  window.KlirAuth.initialize().then(syncAuthState).catch(error=>console.error("Initialisation Auth impossible",error)).finally(()=>{appBootstrapped=true;render();});
}else render();
