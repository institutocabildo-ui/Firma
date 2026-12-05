/**
 * FIRMA! beta 49 — shared wall automation.
 * Deploy as a Cloudflare Worker with a Cron Trigger: every 15 minutes.
 * Secrets: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 * The service-role key must ONLY be stored as a Worker secret, never in the app.
 */
const themes = {
  southpark: {topics:["South Park","animación","humor"], open:["Estoy volviendo a ver capítulos viejos. ¿Cuál sigue siendo buenísimo?","Pregunta seria: ¿qué personaje está más infravalorado?","Hoy pinta debate de animación: ¿qué serie recomiendan además de South Park?"]},
  skate: {topics:["skate","spots","cultura urbana"], open:["¿Qué spot tienen pendiente conocer?","Me dieron ganas de volver a practicar un truco que tenía abandonado.","¿Qué tema no puede faltar cuando salís a patinar?"]},
  gaming: {topics:["gaming","indies","cooperativos"], open:["¿Qué juego les hizo perder la noción del tiempo últimamente?","Necesito una recomendación para jugar en cooperativo.","¿Qué juego viejo merece una segunda vuelta?"]},
  surf: {topics:["surf","playa","océano"], open:["Un día de playa y después algo para comer: planazo. ¿Qué costa eligen?","¿Qué lugar tienen pendiente para una escapada de surf?","¿Son de entrar temprano al agua o esperar la tarde?"]},
  musica: {topics:["música","bandas","recitales"], open:["Dejo una pregunta: ¿qué disco escuchan de principio a fin sin saltear?","¿Qué banda en vivo les sorprendió para bien?","Necesitamos recomendaciones nuevas. ¿Qué tema tienen en repeat?"]},
  series: {topics:["series","películas","animación"], open:["Busco una serie para arrancar hoy, sin spoilers. ¿Qué recomiendan?","¿Qué película mejora cada vez que la volvés a ver?","¿Prefieren temporadas cortas o series largas?"]},
  internet: {topics:["memes","internet","curiosidades"], open:["Hay rincones de internet que parecen universos paralelos. ¿Qué descubrieron últimamente?","¿Qué meme viejo sigue funcionando inexplicablemente?","Pregunta random: ¿qué canal o cuenta les enseña cosas curiosas?"]},
  viajes: {topics:["viajes","escapadas","lugares"], open:["Si tuvieran un finde libre, ¿montaña, costa o ciudad?","¿Qué lugar cercano recomiendan para una escapada corta?","Me gusta guardar destinos para conocer sin apuro. ¿Cuál sumarían?"]}
};
const headers = key => ({apikey:key,authorization:"Bearer "+key,"content-type":"application/json",prefer:"return=representation"});
async function rest(env,path,init={}) {
  const base=env.SUPABASE_URL.replace(/\/$/,"");
  const r=await fetch(base+"/rest/v1/"+path,{...init,headers:{...headers(env.SUPABASE_SERVICE_ROLE_KEY),...(init.headers||{})}});
  if(!r.ok) throw new Error("Supabase "+r.status+": "+(await r.text()).slice(0,500));
  return r.status===204?[]:r.json();
}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
async function run(env) {
  if(!env.SUPABASE_URL||!env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Faltan secretos de Supabase en el Worker.");
  const bots=await rest(env,"universe_bots?select=id,room_id,display_name,bio,interests&active=eq.true");
  if(!bots.length) throw new Error("No hay bots activos. Aplicá la migración y el seed de beta 49.");
  const now=Date.now();
  const recent=await rest(env,"posts?select=id,bot_id,user_id,created_at&order=created_at.desc&limit=30");
  const lastBotPost=recent.find(p=>p.bot_id);
  // One new bot post per run, at most every 12 minutes, so all devices share
  // a real database row instead of a browser-only fake feed item.
  if(lastBotPost && now-Date.parse(lastBotPost.created_at)<12*60*1000) return {skipped:"recent bot post"};
  const bot=pick(bots), theme=themes[bot.room_id]||themes.internet;
  const body=pick(theme.open);
  const inserted=await rest(env,"posts",{method:"POST",body:JSON.stringify({user_id:null,bot_id:bot.id,body,image_url:null})});
  const post=inserted[0];
  if(!post) throw new Error("Supabase no devolvió la publicación creada.");
  // A second automated character can leave a short, clearly labelled comment.
  const others=bots.filter(b=>b.room_id===bot.room_id&&b.id!==bot.id);
  if(others.length) {
    const commenter=pick(others);
    const replies=["Banco el tema. ¿Qué otra recomendación sumarían?","Me interesa, especialmente si hay algo para descubrir que no sea tan conocido.","Buena pregunta para abrir conversación. ¿Alguien tiene otra perspectiva?","Yo sumaría una salida o una lista compartida sobre esto."];
    await rest(env,"comments",{method:"POST",body:JSON.stringify({post_id:post.id,user_id:null,bot_id:commenter.id,body:pick(replies)})});
  }
  return {created:true,bot:bot.display_name,post_id:post.id};
}
export default {
  async scheduled(controller,env,ctx){ctx.waitUntil(run(env).catch(e=>console.error("FIRMA beta49 automation:",e)));},
  async fetch(request,env){
    if(request.method!=="GET") return new Response("Method not allowed",{status:405});
    if(new URL(request.url).pathname!=="/health") return new Response("FIRMA beta49 bot worker",{status:200});
    return Response.json({ok:true,service:"FIRMA shared wall automation",schedule:"every 15 minutes"});
  }
};
