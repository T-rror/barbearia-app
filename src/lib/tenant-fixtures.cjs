// Deterministic, synthetic, read-only public profiles. No auth or DB data.
const entries = [
  ['luiz','Luiz Barber','#234e39','Cortes clássicos com personalidade.','Corte tradicional',4500,35,'Luiz'],
  ['matheus','Matheus Barbearia','#315c91','Estilo contemporâneo, cuidado em cada detalhe.','Degradê premium',6500,45,'Matheus'],
  ['imperial','Imperial Barbearia','#854d27','Tradição e cuidado em uma experiência premium.','Ritual imperial',9500,60,'Equipe Imperial']
];
function getDemoProfile(slug) {
  const row = entries.find(entry => entry[0] === slug);
  if (!row) return null;
  const [id,name,accent,tag,service,priceCents,durationMinutes,professional] = row;
  return {id:'demo-'+id,slug:id,name,status:'PUBLISHED',bookingEnabled:false,
    brand:{name,accent,tag},services:[{id:id+'-service',name:service,priceCents,durationMinutes,active:true}],
    professionals:[{id:id+'-professional',name:professional,active:true}]};
}
module.exports = {getDemoProfile};
