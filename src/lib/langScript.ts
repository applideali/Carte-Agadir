/**
 * Choix de la langue cote navigateur, partage par la racine (/) et la page 404 : DRY.
 * AC-16 : langue memorisee, sinon langue du navigateur, sinon langue par defaut.
 * Lecture seule : ce code n'ecrit rien dans le stockage.
 * Renvoie un script autonome (il tourne dans une page statique, sans bundle) qui definit la variable `picked`.
 */
export function pickLangScript(ok: readonly string[], def: string, key: string): string {
  return `var ok=${JSON.stringify(ok)},def=${JSON.stringify(def)},key=${JSON.stringify(key)};
var picked=null;
try{picked=localStorage.getItem(key)}catch(e){}
if(!picked||ok.indexOf(picked)<0){picked=null;var p=navigator.languages||[navigator.language||def];for(var i=0;i<p.length;i++){var b=String(p[i]).toLowerCase().split("-")[0];if(ok.indexOf(b)>-1){picked=b;break}}}
if(!picked)picked=def;
`
}
