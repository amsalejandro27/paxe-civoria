// Patrones dinámicos + palabras sueltas para textos con cifras/nombres
window.PAXE_I18N_PATRONES = [
 [/^procuradores con el ([\d.,]+) % del voto$/,
  {gl:'procuradores co $1 % do voto',ca:'procuradors amb el $1 % del vot',va:'procuradors amb el $1 % del vot',eu:'prokuradore botoaren % $1rekin'}],
 [/^Con el ([\d.,]+) % nos quedamos fuera, por detrás de (\d+) candidaturas de (\d+)\. El primer procurador entraba hacia el ([\d.,]+) %: faltan ([\d.,]+) puntos\. Nada de umbrales del 10 %: con 306 candidaturas, cada décima cuenta\.$/,
  {gl:'Co $1 % quedamos fóra, por detrás de $2 candidaturas de $3. O primeiro procurador entraba cara ao $4 %: faltan $5 puntos. Nada de limiares do 10 %: con 306 candidaturas, cada décima conta.',
   ca:'Amb el $1 % quedem fora, per darrere de $2 candidatures de $3. El primer procurador entrava cap al $4 %: falten $5 punts. Res de llindars del 10 %: amb 306 candidatures, cada dècima compta.',
   va:'Amb el $1 % quedem fora, per darrere de $2 candidatures de $3. El primer procurador entrava cap al $4 %: falten $5 punts. Res de llindars del 10 %: amb 306 candidatures, cada dècima compta.',
   eu:'% $1rekin kanpoan geratzen gara, $3 hautagaitzatik $2ren atzetik. Lehen prokuradorea % $4 inguruan sartzen zen: $5 puntu falta dira. % 10eko atalaserik ez: 306 hautagaitzarekin, hamarren bakoitza kontatzen da.'}],
 [/^Con el ([\d.,]+) % entramos con (\d+) (procurador|procuradores), por detrás de (\d+) candidaturas de (\d+)\. Es una simulación sobre el reparto real, no una predicción\.$/,
  {gl:'Co $1 % entramos con $2 procuradores, por detrás de $4 candidaturas de $5. É unha simulación sobre o reparto real, non unha predición.',
   ca:'Amb el $1 % entrem amb $2 procuradors, per darrere de $4 candidatures de $5. És una simulació sobre el repartiment real, no una predicció.',
   va:'Amb el $1 % entrem amb $2 procuradors, per darrere de $4 candidatures de $5. És una simulació sobre el repartiment real, no una predicció.',
   eu:'% $1rekin $2 prokuradorerekin sartzen gara, $5 hautagaitzatik $4ren atzetik. Benetako banaketaren gaineko simulazioa da, ez iragarpena.'}],
 [/^Con el ([\d.,]+) % el PAXE se queda fuera de las Cortes\.$/,
  {gl:'Co $1 % o PAXE queda fóra das Cortes.',ca:'Amb el $1 % el PAXE queda fora de les Corts.',va:'Amb el $1 % el PAXE queda fora de les Corts.',eu:'% $1rekin PAXE Gorteetatik kanpo geratzen da.'}],
 [/^Con el ([\d.,]+) % el PAXE entra en las Cortes con (\d+) (procurador|procuradores)\.$/,
  {gl:'Co $1 % o PAXE entra nas Cortes con $2 procuradores.',ca:'Amb el $1 % el PAXE entra a les Corts amb $2 procuradors.',va:'Amb el $1 % el PAXE entra a les Corts amb $2 procuradors.',eu:'% $1rekin PAXE Gorteetan sartzen da $2 prokuradorerekin.'}],
 [/^Faltan ([\d.,]+) puntos para el primer procurador con el reparto real del 23 de diciembre\.$/,
  {gl:'Faltan $1 puntos para o primeiro procurador co reparto real do 23 de decembro.',ca:'Falten $1 punts per al primer procurador amb el repartiment real del 23 de desembre.',va:'Falten $1 punts per al primer procurador amb el repartiment real del 23 de desembre.',eu:'$1 puntu falta dira lehen prokuradorerako abenduaren 23ko benetako banaketarekin.'}],
 [/^Estás ([\d.,]+) puntos por encima del umbral: el procurador entra en el reparto\.$/,
  {gl:'Estás $1 puntos por riba do limiar: o procurador entra no reparto.',ca:'Estàs $1 punts per damunt del llindar: el procurador entra en el repartiment.',va:'Estàs $1 punts per damunt del llindar: el procurador entra en el repartiment.',eu:'Atalasetik $1 puntu gorago zaude: prokuradorea banaketan sartzen da.'}],
 [/^≈ ([\d.,]+) % del voto$/,
  {gl:'≈ $1 % do voto',ca:'≈ $1 % del vot',va:'≈ $1 % del vot',eu:'≈ botoaren % $1'}],
 [/^Puesto ([\d.]+) · ([\d.,]+) % · (\d+) procuradores$/,
  {gl:'Posto $1 · $2 % · $3 procuradores',ca:'Lloc $1 · $2 % · $3 procuradors',
   va:'Lloc $1 · $2 % · $3 procuradors',eu:'$1. postua · % $2 · $3 prokuradore'}],
 [/^Todas las encuestas reales guardadas de (.+), de la más antigua a la última\. Cada envío validado por el buzón o por Telegram se añade aquí sin borrar los anteriores\.$/,
  {gl:'Todas as enquisas reais gardadas de $1, da máis antiga á última. Cada envío validado pola caixa ou por Telegram engádese aquí sen borrar os anteriores.',
   ca:'Totes les enquestes reals guardades de $1, de la més antiga a l’última. Cada enviament validat per la bústia o per Telegram s’hi afegeix sense esborrar els anteriors.',
   va:'Totes les enquestes reals guardades de $1, de la més antiga a l’última. Cada enviament validat per la bústia o per Telegram s’hi afig sense esborrar els anteriors.',
   eu:'$1ko benetako inkesta gordeta guztiak, zaharrenetik azkenera. Postontziak edo Telegramek baliozkotutako bidalketa bakoitza hemen gehitzen da, aurrekoak ezabatu gabe.'}],
 [/^([+-]?[\d.,]+) puntos$/,
  {gl:'$1 puntos',ca:'$1 punts',va:'$1 punts',eu:'$1 puntu'}],
 [/^Encuesta real · ([\d-]+) · enviada por (.+)$/,
  {gl:'Enquisa real · $1 · enviada por $2',ca:'Enquesta real · $1 · enviada per $2',
   va:'Enquesta real · $1 · enviada per $2',eu:'Benetako inkesta · $1 · $2k bidalia'}],
 [/^Encuesta real · ([\d-]+)$/,
  {gl:'Enquisa real · $1',ca:'Enquesta real · $1',va:'Enquesta real · $1',eu:'Benetako inkesta · $1'}],
 [/^Encuesta real · enviada por (.+)$/,
  {gl:'Enquisa real · enviada por $1',ca:'Enquesta real · enviada per $1',
   va:'Enquesta real · enviada per $1',eu:'Benetako inkesta · $1k bidalia'}],
 [/^Encuesta real$/,
  {gl:'Enquisa real',ca:'Enquesta real',va:'Enquesta real',eu:'Benetako inkesta'}],
 [/^(\d+) alcaldías? y (\d+) en la oposición, puesto ([\d.]+)\.º del ranking nacional\./,
  {gl:'$1 alcaldías e $2 na oposición, posto $3.º da clasificación nacional.',
   ca:'$1 alcaldies i $2 a l\'oposició, lloc $3r del rànquing nacional.',
   va:'$1 alcaldies i $2 en l\'oposició, lloc $3r del rànquing nacional.',
   eu:'$1 alkatetza eta $2 oposizioan, sailkapen nazionaleko $3. postua.'}],
 [/^(\d+) afiliados, (\d+) alcaldías, (\d+) en oposición$/,
  {gl:'$1 afiliados, $2 alcaldías, $3 na oposición',ca:'$1 afiliats, $2 alcaldies, $3 a l\'oposició',
   va:'$1 afiliats, $2 alcaldies, $3 en l\'oposició',eu:'$1 afiliatu, $2 alkatetza, $3 oposizioan'}],
 [/^(\d+) afiliados$/, {gl:'$1 afiliados',ca:'$1 afiliats',va:'$1 afiliats',eu:'$1 afiliatu'}],
 [/^(\d+) alcaldías$/, {gl:'$1 alcaldías',ca:'$1 alcaldies',va:'$1 alcaldies',eu:'$1 alkatetza'}],
 [/^(\d+) en oposición$/, {gl:'$1 na oposición',ca:'$1 a l\'oposició',va:'$1 en l\'oposició',eu:'$1 oposizioan'}],
 [/^(\d+) concejales$/, {gl:'$1 concelleiros',ca:'$1 regidors',va:'$1 regidors',eu:'$1 zinegotzi'}],
 [/^(\d+) de (\d+) concejales$/, {gl:'$1 de $2 concelleiros',ca:'$1 de $2 regidors',va:'$1 de $2 regidors',eu:'$1 / $2 zinegotzi'}],
 [/^PAXE: (\d+) de (\d+) concejales ·$/,
  {gl:'PAXE: $1 de $2 concelleiros ·',ca:'PAXE: $1 de $2 regidors ·',va:'PAXE: $1 de $2 regidors ·',eu:'PAXE: $1 / $2 zinegotzi ·'}],
 [/^PAXE: (\d+) de (\d+) ·$/, {gl:'PAXE: $1 de $2 ·',ca:'PAXE: $1 de $2 ·',va:'PAXE: $1 de $2 ·',eu:'PAXE: $1 / $2 ·'}],
 [/^PAXE: (\d+) de (\d+) escaños$/,
  {gl:'PAXE: $1 de $2 escanos',ca:'PAXE: $1 de $2 escons',va:'PAXE: $1 de $2 escons',eu:'PAXE: $1 / $2 eserleku'}],
 [/^Mayoría (\d+)$/, {gl:'Maioría $1',ca:'Majoria $1',va:'Majoria $1',eu:'Gehiengoa $1'}],
 [/^de (\d+) · (.+)$/, {gl:'de $1 · $2',ca:'de $1 · $2',va:'de $1 · $2',eu:'$1etik · $2'}],
 [/^Reparto D'Hondt · pleno de (\d+)$/,
  {gl:'Reparto D\'Hondt · pleno de $1',ca:'Repartiment D\'Hondt · ple de $1',va:'Repartiment D\'Hondt · ple de $1',eu:'D\'Hondt banaketa · $1eko osoko bilkura'}],
 [/^¿Y si el PAXE sube o baja 5 puntos\? Con \+5: (\d+) concejales · con −5: (\d+) concejales \(ahora (\d+|—)\)\./,
  {gl:'E se o PAXE sobe ou baixa 5 puntos? Con +5: $1 concelleiros · con −5: $2 concelleiros (agora $3).',
   ca:'I si el PAXE puja o baixa 5 punts? Amb +5: $1 regidors · amb −5: $2 regidors (ara $3).',
   va:'I si el PAXE puja o baixa 5 punts? Amb +5: $1 regidors · amb −5: $2 regidors (ara $3).',
   eu:'Eta PAXE 5 puntu igotzen edo jaisten bada? +5ekin: $1 zinegotzi · −5ekin: $2 zinegotzi (orain $3).'}],
 [/^(.+) pueblos? con presencia del PAXE\. Pulsa uno para ver su ficha, o pulsa la provincia en el mapa para ver sus comarcas y municipios\./,
  {gl:'$1 pobos con presenza do PAXE. Preme un para ver a súa ficha, ou preme a provincia no mapa para ver as súas comarcas e municipios.',
   ca:'$1 pobles amb presència del PAXE. Prem-ne un per veure\'n la fitxa, o prem la província al mapa per veure\'n les comarques i municipis.',
   va:'$1 pobles amb presència del PAXE. Prem-ne u per vore\'n la fitxa, o prem la província en el mapa per vore\'n les comarques i municipis.',
   eu:'$1 herri PAXEren presentziarekin. Sakatu bat haren fitxa ikusteko, edo sakatu probintzia mapan haren eskualdeak eta udalerriak ikusteko.'}],
 [/^Prensa local de (.+)$/, {gl:'Prensa local de $1',ca:'Premsa local de $1',va:'Premsa local de $1',eu:'$1ko tokiko prentsa'}],
 [/^Publicaciones de (.+)$/, {gl:'Publicacións de $1',ca:'Publicacions de $1',va:'Publicacions de $1',eu:'$1ren argitalpenak'}],
 [/^(\d+) en La Almena$/, {gl:'$1 na Almena',ca:'$1 a La Almena',va:'$1 en La Almena',eu:'$1 La Almenan'}],
 [/^Comarca de (.+): (\d+) pueblos objetivo$/,
  {gl:'Comarca de $1: $2 pobos obxectivo',ca:'Comarca de $1: $2 pobles objectiu',va:'Comarca de $1: $2 pobles objectiu',eu:'$1 eskualdea: $2 helburu-herri'}],
 [/^(\d+) de (\d+) municipios de (.+) sin agrupación del PAXE\./,
  {gl:'$1 de $2 municipios de $3 sen agrupación do PAXE.',ca:'$1 de $2 municipis de $3 sense agrupació del PAXE.',
   va:'$1 de $2 municipis de $3 sense agrupació del PAXE.',eu:'$3ko $2 udalerrietatik $1 PAXEren talderik gabe.'}],
 [/^No hemos encontrado «(.+)»\. Prueba con el nombre completo del municipio\./,
  {gl:'Non atopamos «$1». Proba co nome completo do municipio.',ca:'No hem trobat «$1». Prova amb el nom complet del municipi.',
   va:'No hem trobat «$1». Prova amb el nom complet del municipi.',eu:'Ez dugu «$1» aurkitu. Probatu udalerriaren izen osoarekin.'}],
 [/^No hemos encontrado «(.+)» en España\. Prueba con el nombre oficial o añade la provincia, por ejemplo «(.+), Ávila»\./,
  {gl:'Non atopamos «$1» en España. Proba co nome oficial ou engade a provincia, por exemplo «$2, Ávila».',
   ca:'No hem trobat «$1» a Espanya. Prova amb el nom oficial o afegeix la província, per exemple «$2, Àvila».',
   va:'No hem trobat «$1» en Espanya. Prova amb el nom oficial o afig la província, per eixemple «$2, Àvila».',
   eu:'Ez dugu «$1» aurkitu Espainian. Probatu izen ofizialarekin edo gehitu probintzia, adibidez «$2, Ávila».'}],
 [/^¡Ya estamos en tu pueblo! El PAXE está presente en (.+) \((.+), con (.+)\)\. Súmate y ayúdanos a gobernarlo\./,
  {gl:'Xa estamos no teu pobo! O PAXE está presente en $1 ($2, con $3). Únete e axúdanos a gobernalo.',
   ca:'Ja som al teu poble! El PAXE és present a $1 ($2, amb $3). Suma-t\'hi i ajuda\'ns a governar-lo.',
   va:'Ja estem en el teu poble! El PAXE està present en $1 ($2, amb $3). Suma-t\'hi i ajuda\'ns a governar-lo.',
   eu:'Dagoeneko zure herrian gaude! PAXE $1(e)n dago ($2, $3rekin). Batu zaitez eta lagundu gobernatzen.'}],
 [/^El PAXE más cercano: (.+)$/, {gl:'O PAXE máis próximo: $1',ca:'El PAXE més proper: $1',va:'El PAXE més pròxim: $1',eu:'PAXErik hurbilena: $1'}],
 [/^A unos (\d+) km en línea recta \((.+), (.+)\)\./,
  {gl:'A uns $1 km en liña recta ($2, $3).',ca:'A uns $1 km en línia recta ($2, $3).',
   va:'A uns $1 km en línia recta ($2, $3).',eu:'$1 km ingurura lerro zuzenean ($2, $3).'}],
 [/^También estamos en (.+)$/, {gl:'Tamén estamos en $1',ca:'També som a $1',va:'També estem en $1',eu:'$1(e)n ere bagaude'}],
 [/^Fase (\d+) · (\d+) alcaldías? consolidada?s?$/,
  {gl:'Fase $1 · $2 alcaldías consolidadas',ca:'Fase $1 · $2 alcaldies consolidades',va:'Fase $1 · $2 alcaldies consolidades',eu:'$1. fasea · $2 alkatetza sendotu'}],
 [/^Fase (\d+) · en la oposición en (.+): a por esas alcaldías$/,
  {gl:'Fase $1 · na oposición en $2: a por esas alcaldías',ca:'Fase $1 · a l\'oposició a $2: a per aquestes alcaldies',
   va:'Fase $1 · en l\'oposició en $2: a per eixes alcaldies',eu:'$1. fasea · oposizioan $2(e)n: alkatetza horien bila'}],
 [/^Afiliación · (\d+) de 10 afiliados \(primer objetivo\)$/,
  {gl:'Afiliación · $1 de 10 afiliados (primeiro obxectivo)',ca:'Afiliació · $1 de 10 afiliats (primer objectiu)',
   va:'Afiliació · $1 de 10 afiliats (primer objectiu)',eu:'Afiliatzea · 10 afiliatutik $1 (lehen helburua)'}],
 [/^Fase (\d+) · Diputación y Cortes: (\d+) escaños autonómicos de momento$/,
  {gl:'Fase $1 · Deputación e Cortes: $2 escanos autonómicos de momento',ca:'Fase $1 · Diputació i Corts: $2 escons autonòmics de moment',
   va:'Fase $1 · Diputació i Corts: $2 escons autonòmics de moment',eu:'$1. fasea · Aldundia eta Gorteak: $2 eserleku autonomiko momentuz'}],
 [/^Fase (\d+) · Congreso: (\d+) diputados de momento\. Ranking actual: (\d+)\.º$/,
  {gl:'Fase $1 · Congreso: $2 deputados de momento. Clasificación actual: $3.º',ca:'Fase $1 · Congrés: $2 diputats de moment. Rànquing actual: $3r',
   va:'Fase $1 · Congrés: $2 diputats de moment. Rànquing actual: $3r',eu:'$1. fasea · Kongresua: $2 diputatu momentuz. Oraingo sailkapena: $3.'}],
 [/^(\d+) escaños autonómicos de momento\. Prueba la calculadora de Herramientas para ver qué voto provincial nos daría el primero\./,
  {gl:'$1 escanos autonómicos de momento. Proba a calculadora de Ferramentas para ver que voto provincial nos daría o primeiro.',
   ca:'$1 escons autonòmics de moment. Prova la calculadora d\'Eines per veure quin vot provincial ens donaria el primer.',
   va:'$1 escons autonòmics de moment. Prova la calculadora de Ferramentes per vore quin vot provincial ens donaria el primer.',
   eu:'$1 eserleku autonomiko momentuz. Probatu Tresnetako kalkulagailua lehena zein boto probintzialek emango ligukeen ikusteko.'}],
 [/^(\d+) diputados de momento\. Ávila elige 3 diputados al Congreso: ese es el peldaño final de nuestra hoja de ruta\./,
  {gl:'$1 deputados de momento. Ávila elixe 3 deputados ao Congreso: ese é o chanzo final da nosa folla de ruta.',
   ca:'$1 diputats de moment. Àvila tria 3 diputats al Congrés: aquest és el graó final del nostre full de ruta.',
   va:'$1 diputats de moment. Àvila tria 3 diputats al Congrés: eixe és el graó final del nostre full de ruta.',
   eu:'$1 diputatu momentuz. Ávilak 3 diputatu hautatzen ditu Kongresurako: hori da gure ibilbide-orriaren azken maila.'}],
 [/^Pleno de (\d+) · mayoría en (\d+) · el voto suma ([\d,]+) % · barrera del 5 %$/,
  {gl:'Pleno de $1 · maioría en $2 · o voto suma $3 % · barreira do 5 %',ca:'Ple de $1 · majoria en $2 · el vot suma $3 % · barrera del 5 %',
   va:'Ple de $1 · majoria en $2 · el vot suma $3 % · barrera del 5 %',eu:'$1eko osoko bilkura · gehiengoa $2(e)n · botoak $3 % batzen du · % 5eko hesia'}],
 [/^Pleno de (\d+) · mayoría en (\d+) · D'Hondt, barrera del 5 %$/,
  {gl:'Pleno de $1 · maioría en $2 · D\'Hondt, barreira do 5 %',ca:'Ple de $1 · majoria en $2 · D\'Hondt, barrera del 5 %',
   va:'Ple de $1 · majoria en $2 · D\'Hondt, barrera del 5 %',eu:'$1eko osoko bilkura · gehiengoa $2(e)n · D\'Hondt, % 5eko hesia'}],
 [/^MAYORÍA · (\d+)$/, {gl:'MAIORÍA · $1',ca:'MAJORIA · $1',va:'MAJORIA · $1',eu:'GEHIENGOA · $1'}],
 [/^(\d+) concejales en (.+)$/, {gl:'$1 concelleiros en $2',ca:'$1 regidors a $2',va:'$1 regidors en $2',eu:'$1 zinegotzi $2(e)n'}],
 [/^(.+) tiene mayoría absoluta con (\d+) de (\d+)\./,
  {gl:'$1 ten maioría absoluta con $2 de $3.',ca:'$1 té majoria absoluta amb $2 de $3.',va:'$1 té majoria absoluta amb $2 de $3.',eu:'$1(e)k gehiengo absolutua du $3tik $2rekin.'}],
 [/^(.+) suma (\d+) de (\d+): le faltan (\d+) para la mayoría ?\./,
  {gl:'$1 suma $2 de $3: fáltanlle $4 para a maioría.',ca:'$1 suma $2 de $3: li falten $4 per a la majoria.',va:'$1 suma $2 de $3: li falten $4 per a la majoria.',eu:'$1(e)k $3tik $2 batzen ditu: $4 falta zaizkio gehiengorako.'}],
 [/^Mayoría alcanzada: (\d+) concejales \((\d+) por encima de los (\d+) necesarios\)\./,
  {gl:'Maioría acadada: $1 concelleiros ($2 por riba dos $3 necesarios).',ca:'Majoria assolida: $1 regidors ($2 per sobre dels $3 necessaris).',
   va:'Majoria aconseguida: $1 regidors ($2 per damunt dels $3 necessaris).',eu:'Gehiengoa lortuta: $1 zinegotzi (beharrezko $3en gainetik $2).'}],
 [/^No llega: (\d+) concejales, faltan (\d+) para los (\d+) de la mayoría\./,
  {gl:'Non chega: $1 concelleiros, faltan $2 para os $3 da maioría.',ca:'No arriba: $1 regidors, falten $2 per als $3 de la majoria.',
   va:'No arriba: $1 regidors, falten $2 per als $3 de la majoria.',eu:'Ez da iristen: $1 zinegotzi, $2 falta dira gehiengoko $3etarako.'}],
 [/^(.+) no entra en el reparto con este voto: sin concejales no hay pacto posible\./,
  {gl:'$1 non entra no reparto con este voto: sen concelleiros non hai pacto posible.',ca:'$1 no entra en el repartiment amb aquest vot: sense regidors no hi ha pacte possible.',
   va:'$1 no entra en el repartiment amb este vot: sense regidors no hi ha pacte possible.',eu:'$1 ez da banaketan sartzen boto honekin: zinegotzirik gabe ez dago itun posiblerik.'}],
 [/^(.+) en solitario$/, {gl:'$1 en solitario',ca:'$1 en solitari',va:'$1 en solitari',eu:'$1 bakarka'}],
 [/^PAXE (\d+) concejales de (\d+)$/, {gl:'PAXE $1 concelleiros de $2',ca:'PAXE $1 regidors de $2',va:'PAXE $1 regidors de $2',eu:'PAXE $1 zinegotzi $2tik'}],
 [/^Mayoría (\d+) concejales para gobernar en solitario$/,
  {gl:'Maioría $1 concelleiros para gobernar en solitario',ca:'Majoria $1 regidors per governar en solitari',va:'Majoria $1 regidors per governar en solitari',eu:'Gehiengoa $1 zinegotzi bakarka gobernatzeko'}],
 [/^Con el ([\d,]+) % y este reparto rival, el PAXE gobernaría en solitario un pleno de (\d+)\./,
  {gl:'Co $1 % e este reparto rival, o PAXE gobernaría en solitario un pleno de $2.',ca:'Amb el $1 % i aquest repartiment rival, el PAXE governaria en solitari un ple de $2.',
   va:'Amb el $1 % i este repartiment rival, el PAXE governaria en solitari un ple de $2.',eu:'% $1ekin eta aurkari-banaketa honekin, PAXEk bakarka gobernatuko luke $2ko osoko bilkura.'}],
 [/^Con el ([\d,]+) % el PAXE se quedaría fuera del pleno de (\d+): toca empujar el voto o buscar un pueblo más pequeño\./,
  {gl:'Co $1 % o PAXE quedaría fóra do pleno de $2: toca empuxar o voto ou buscar un pobo máis pequeno.',ca:'Amb el $1 % el PAXE quedaria fora del ple de $2: cal empènyer el vot o buscar un poble més petit.',
   va:'Amb el $1 % el PAXE quedaria fora del ple de $2: cal espentar el vot o buscar un poble més menut.',eu:'% $1ekin PAXE $2ko osoko bilkuratik kanpo geratuko litzateke: botoa bultzatu edo herri txikiago bat bilatu behar da.'}],
 [/^Con el ([\d,]+) % entraríamos con (\d+) concejales en un pleno de (\d+): haría falta pactar (\d+) más para la mayoría\./,
  {gl:'Co $1 % entraríamos con $2 concelleiros nun pleno de $3: faría falta pactar $4 máis para a maioría.',ca:'Amb el $1 % entraríem amb $2 regidors en un ple de $3: caldria pactar-ne $4 més per a la majoria.',
   va:'Amb el $1 % entraríem amb $2 regidors en un ple de $3: caldria pactar-ne $4 més per a la majoria.',eu:'% $1ekin $2 zinegotzirekin sartuko ginateke $3ko osoko bilkuran: $4 gehiago itundu beharko lirateke gehiengorako.'}],
 [/^Cortes de CyL · Ávila$/, {gl:'Cortes de CyL · Ávila',ca:'Corts de CyL · Àvila',va:'Corts de CyL · Àvila',eu:'CyLko Gorteak · Ávila'}],
 [/^Congreso · Ávila$/, {gl:'Congreso · Ávila',ca:'Congrés · Àvila',va:'Congrés · Àvila',eu:'Kongresua · Ávila'}],
 [/^(\d+) de (\d+) escaños con el ([\d,]+) % provincial$/,
  {gl:'$1 de $2 escanos co $3 % provincial',ca:'$1 de $2 escons amb el $3 % provincial',va:'$1 de $2 escons amb el $3 % provincial',eu:'$2 eserlekutik $1, % $3 probintzialarekin'}],
 [/^Con este reparto rival, el primer escaño en las Cortes llegaría hacia el ([\d,]+) %$/,
  {gl:'Con este reparto rival, o primeiro escano nas Cortes chegaría cara ao $1 %',ca:'Amb aquest repartiment rival, el primer escó a les Corts arribaria cap al $1 %',
   va:'Amb este repartiment rival, el primer escó a les Corts arribaria cap al $1 %',eu:'Aurkari-banaketa honekin, Gorteetako lehen eserlekua % $1 inguruan iritsiko litzateke'}],
 [/^y el del Congreso hacia el ([\d,]+) %: la circunscripción pequeña castiga mucho\./,
  {gl:'e o do Congreso cara ao $1 %: a circunscrición pequena castiga moito.',ca:'i el del Congrés cap al $1 %: la circumscripció petita castiga molt.',
   va:'i el del Congrés cap al $1 %: la circumscripció menuda castiga molt.',eu:'eta Kongresukoa % $1 inguruan: barruti txikiak asko zigortzen du.'}],
 [/^≈ ([\d,]+) % del voto provincial$/,
  {gl:'≈ $1 % do voto provincial',ca:'≈ $1 % del vot provincial',va:'≈ $1 % del vot provincial',eu:'≈ boto probintzialaren % $1'}],
 [/^Próxima cita: (.+)$/, {gl:'Próxima cita: $1',ca:'Propera cita: $1',va:'Pròxima cita: $1',eu:'Hurrengo hitzordua: $1'}],
 [/^› (.+) — pulsa España para volver$/,
  {gl:'› $1 — preme España para volver',ca:'› $1 — prem Espanya per tornar',va:'› $1 — prem Espanya per tornar',eu:'› $1 — sakatu España itzultzeko'}],
 [/^Resultados del domingo: (\d+) alcaldías, (\d+) en$/,
  {gl:'Resultados do domingo: $1 alcaldías, $2 na',ca:'Resultats del diumenge: $1 alcaldies, $2 a',va:'Resultats del diumenge: $1 alcaldies, $2 en',eu:'Igandeko emaitzak: $1 alkatetza, $2'}],
 [/^oposición, (\d+) afiliados(, ranking (\d+)\.º)?\./,
  {gl:'oposición, $1 afiliados$2.',ca:'l\'oposició, $1 afiliats$2.',va:'l\'oposició, $1 afiliats$2.',eu:'oposizioan, $1 afiliatu$2.'}],
 [/^Noche electoral · (.+)$/, {gl:'Noite electoral · $1',ca:'Nit electoral · $1',va:'Nit electoral · $1',eu:'Hauteskunde-gaua · $1'}],
 [/^(\d+) alcaldías, (\d+) en oposición$/,
  {gl:'$1 alcaldías, $2 na oposición',ca:'$1 alcaldies, $2 a l\'oposició',va:'$1 alcaldies, $2 en l\'oposició',eu:'$1 alkatetza, $2 oposizioan'}],
 [/^(\d+) afiliados( · ranking nacional (\d+)\.º)?\./,
  {gl:'$1 afiliados$2.',ca:'$1 afiliats$2.',va:'$1 afiliats$2.',eu:'$1 afiliatu$2.'}],
 [/^El Partido Abulense por España suma (\d+) afiliados,$/,
  {gl:'O Partido Abulense por España suma $1 afiliados,',ca:'El Partido Abulense por España suma $1 afiliats,',va:'El Partido Abulense por España suma $1 afiliats,',eu:'Partido Abulense por Españak $1 afiliatu ditu,'}],
 [/^(\d+) alcaldías y (\d+) representantes en la oposición,$/,
  {gl:'$1 alcaldías e $2 representantes na oposición,',ca:'$1 alcaldies i $2 representants a l\'oposició,',va:'$1 alcaldies i $2 representants en l\'oposició,',eu:'$1 alkatetza eta $2 ordezkari oposizioan,'}],
 [/^con el puesto (\d+)\.º del ranking nacional de Civoria\./,
  {gl:'co posto $1.º da clasificación nacional de Civoria.',ca:'amb el lloc $1r del rànquing nacional de Civoria.',va:'amb el lloc $1r del rànquing nacional de Civoria.',eu:'Civoriako sailkapen nazionaleko $1. postuan.'}],
 [/^Defendemos (.+), y peleamos cada concejal en (.+)\./,
  {gl:'Defendemos $1, e pelexamos cada concelleiro en $2.',ca:'Defensem $1, i lluitem cada regidor a $2.',va:'Defensem $1, i lluitem cada regidor en $2.',eu:'$1 defendatzen dugu, eta zinegotzi bakoitza borrokatzen dugu $2(e)n.'}],
 [/^Defendemos (.+)\./, {gl:'Defendemos $1.',ca:'Defensem $1.',va:'Defensem $1.',eu:'$1 defendatzen dugu.'}],
 [/^Se renuevan los plenos de nuestros pueblos: (.+)\./,
  {gl:'Renuévanse os plenos dos nosos pobos: $1.',ca:'Es renoven els plens dels nostres pobles: $1.',va:'Es renoven els plens dels nostres pobles: $1.',eu:'Gure herrietako osoko bilkurak berritzen dira: $1.'}],
 [/^Municipales en Civoria: defendemos (.+)$/,
  {gl:'Municipais en Civoria: defendemos $1',ca:'Municipals a Civoria: defensem $1',va:'Municipals en Civoria: defensem $1',eu:'Udal-hauteskundeak Civorian: $1 defendatzen dugu'}],
 [/^Ver en (.+) →$/, {gl:'Ver en $1 →',ca:'Veure a $1 →',va:'Vore en $1 →',eu:'Ikusi $1(e)n →'}],
 [/^(.+): (\d+) concejales$/, {gl:'$1: $2 concelleiros',ca:'$1: $2 regidors',va:'$1: $2 regidors',eu:'$1: $2 zinegotzi'}],
 [/^(.+): (\d+) concejal$/, {gl:'$1: $2 concelleiro',ca:'$1: $2 regidor',va:'$1: $2 regidor',eu:'$1: $2 zinegotzi'}],
 [/^(.+): ([\d.]+)\.º · (\d+) afiliados · (\d+) alcaldías$/,
  {gl:'$1: $2.º · $3 afiliados · $4 alcaldías',ca:'$1: $2r · $3 afiliats · $4 alcaldies',va:'$1: $2r · $3 afiliats · $4 alcaldies',eu:'$1: $2. · $3 afiliatu · $4 alkatetza'}],
 [/^(\d+)\.º ranking$/, {gl:'$1.º clasificación',ca:'$1r rànquing',va:'$1r rànquing',eu:'$1. sailkapena'}],
 [/^\+(\d+) alcaldías$/, {gl:'+$1 alcaldías',ca:'+$1 alcaldies',va:'+$1 alcaldies',eu:'+$1 alkatetza'}],
 [/^([\d,]+) % ± ([\d,]+) puntos$/,
  {gl:'$1 % ± $2 puntos',ca:'$1 % ± $2 punts',va:'$1 % ± $2 punts',eu:'% $1 ± $2 puntu'}],
 [/^Alcalde de (.+)$/, {gl:'Alcalde de $1',ca:'Alcalde de $1',va:'Alcalde de $1',eu:'$1ko alkatea'}],
 [/^Alcaldesa de (.+)$/, {gl:'Alcaldesa de $1',ca:'Alcaldessa de $1',va:'Alcaldessa de $1',eu:'$1ko alkatea'}],
 [/^(.+) · alcaldía$/, {gl:'$1 · alcaldía',ca:'$1 · alcaldia',va:'$1 · alcaldia',eu:'$1 · alkatetza'}],
 [/^(.+) de su comarca · reputación (\d+)$/,
  {gl:'$1 da súa comarca · reputación $2',ca:'$1 de la seva comarca · reputació $2',va:'$1 de la seua comarca · reputació $2',eu:'haren eskualdeko $1 · ospea $2'}],
 [/^(\d+)\/100 de satisfacción$/, {gl:'$1/100 de satisfacción',ca:'$1/100 de satisfacció',va:'$1/100 de satisfacció',eu:'$1/100 gogobetetasuna'}],
 [/^(\d+) obras · (.+) de su comarca · reputación (\d+)$/,
  {gl:'$1 obras · $2 da súa comarca · reputación $3',ca:'$1 obres · $2 de la seva comarca · reputació $3',va:'$1 obres · $2 de la seua comarca · reputació $3',eu:'$1 obra · haren eskualdeko $2 · ospea $3'}],
 [/^Foto: muralla de Ávila, (.+)$/,
  {gl:'Foto: muralla de Ávila, $1',ca:'Foto: muralla d\'Àvila, $1',va:'Foto: muralla d\'Àvila, $1',eu:'Argazkia: Ávilako harresia, $1'}],
 [/^La Almena — (.+)$/, {gl:'A Almena — $1',ca:'La Almena — $1',va:'La Almena — $1',eu:'La Almena — $1'}],
 [/^(.+) · PAXE$/, {gl:'$1 · PAXE',ca:'$1 · PAXE',va:'$1 · PAXE',eu:'$1 · PAXE'}]
];

window.PAXE_I18N_PATRONES.push(
 [/^, hacemos oposición en otros (\d+) municipios y sumamos (\d+) afiliados\. Es un comienzo modesto, y lo decimos sin complejos: cada alcaldía se gana pueblo a pueblo, domingo a domingo\./,
  {gl:', facemos oposición noutros $1 municipios e sumamos $2 afiliados. É un comezo modesto, e dicímolo sen complexos: cada alcaldía gánase pobo a pobo, domingo a domingo.',
   ca:', fem oposició en altres $1 municipis i sumem $2 afiliats. És un començament modest, i ho diem sense complexos: cada alcaldia es guanya poble a poble, diumenge a diumenge.',
   va:', fem oposició en altres $1 municipis i sumem $2 afiliats. És un començament modest, i ho diem sense complexos: cada alcaldia es guanya poble a poble, diumenge a diumenge.',
   eu:', oposizioan ari gara beste $1 udalerritan eta $2 afiliatu ditugu. Hasiera apala da, eta konplexurik gabe diogu: alkatetza bakoitza herriz herri irabazten da, igandez igande.'}],
 [/^Desde el ([\d-]+) hasta el ([\d-]+), según la ficha oficial de Civoria\./,
  {gl:'Desde o $1 ata o $2, segundo a ficha oficial de Civoria.',ca:'Des del $1 fins al $2, segons la fitxa oficial de Civoria.',
   va:'Des del $1 fins al $2, segons la fitxa oficial de Civoria.',eu:'$1(e)tik $2(e)ra, Civoriako fitxa ofizialaren arabera.'}],
 [/^Desde el ([\d-]+): ranking ([\d.]+)\.º → ([\d.]+)\.º\./,
  {gl:'Desde o $1: clasificación $2.º → $3.º.',ca:'Des del $1: rànquing $2r → $3r.',va:'Des del $1: rànquing $2r → $3r.',eu:'$1(e)tik: sailkapena $2. → $3..'}],
 [/^Quién va justo por encima y por debajo de nosotros en Castilla y León a ([\d-]+)\. En el ranking nacional somos ahora el (\d+)\.º; la tabla es la foto de esa fecha\./,
  {gl:'Quen vai xusto por riba e por baixo de nós en Castela e León a $1. Na clasificación nacional somos agora o $2.º; a táboa é a foto desa data.',
   ca:'Qui va just per sobre i per sota de nosaltres a Castella i Lleó a $1. Al rànquing nacional som ara el $2r; la taula és la foto d\'aquesta data.',
   va:'Qui va just per damunt i per davall de nosaltres en Castella i Lleó a $1. En el rànquing nacional som ara el $2r; la taula és la foto d\'eixa data.',
   eu:'Nor dagoen gure gainetik eta azpitik Gaztela eta Leonen $1(e)an. Sailkapen nazionalean orain $2.ak gara; taula data horretako argazkia da.'}],
 [/^Con este reparto rival, el primer escaño en las Cortes llegaría hacia el ([\d,]+) % y el del Congreso hacia el ([\d,]+) %: la circunscripción pequeña castiga mucho\./,
  {gl:'Con este reparto rival, o primeiro escano nas Cortes chegaría cara ao $1 % e o do Congreso cara ao $2 %: a circunscrición pequena castiga moito.',
   ca:'Amb aquest repartiment rival, el primer escó a les Corts arribaria cap al $1 % i el del Congrés cap al $2 %: la circumscripció petita castiga molt.',
   va:'Amb este repartiment rival, el primer escó a les Corts arribaria cap al $1 % i el del Congrés cap al $2 %: la circumscripció menuda castiga molt.',
   eu:'Aurkari-banaketa honekin, Gorteetako lehen eserlekua % $1 inguruan iritsiko litzateke eta Kongresukoa % $2 inguruan: barruti txikiak asko zigortzen du.'}],
 [/^Solo aparecen los partidos con los que ya nos hemos cruzado; la tabla crecerá con cada pleno\./,
  {gl:'Só aparecen os partidos cos que xa nos cruzamos; a táboa medrará con cada pleno.',ca:'Només apareixen els partits amb què ja ens hem creuat; la taula creixerà amb cada ple.',
   va:'Només apareixen els partits amb què ja ens hem creuat; la taula creixerà amb cada ple.',eu:'Dagoeneko gurutzatu garen alderdiak baino ez dira agertzen; taula osoko bilkura bakoitzarekin haziko da.'}],
 [/^Con el ([\d,]+) % el PAXE entra en las Cortes con$/,
  {gl:'Co $1 % o PAXE entra nas Cortes con',ca:'Amb el $1 % el PAXE entra a les Corts amb',va:'Amb el $1 % el PAXE entra a les Corts amb',eu:'% $1ekin PAXE Gorteetan sartzen da'}],
 [/^Estás ([\d,]+) puntos por encima del umbral: el escaño entra en el reparto\./,
  {gl:'Estás $1 puntos por riba do limiar: o escano entra no reparto.',ca:'Estàs $1 punts per sobre del llindar: l\'escó entra en el repartiment.',
   va:'Estàs $1 punts per damunt del llindar: l\'escó entra en el repartiment.',eu:'Atalasearen gainetik $1 puntura zaude: eserlekua banaketan sartzen da.'}],
 [/^(.+) \(([\d.]+) vecinos\) va (\d+)\.º en su comarca con (\d+) de satisfacción y (\d+) obras en marcha o terminadas\. El domingo defendemos la alcaldía en las municipales de las 21:00\./,
  {gl:'$1 ($2 veciños) vai $3.º na súa comarca con $4 de satisfacción e $5 obras en marcha ou rematadas. O domingo defendemos a alcaldía nas municipais das 21:00.',
   ca:'$1 ($2 veïns) va $3r a la seva comarca amb $4 de satisfacció i $5 obres en marxa o acabades. Diumenge defensem l\'alcaldia a les municipals de les 21:00.',
   va:'$1 ($2 veïns) va $3r en la seua comarca amb $4 de satisfacció i $5 obres en marxa o acabades. Diumenge defensem l\'alcaldia en les municipals de les 21:00.',
   eu:'$1 ($2 bizilagun) haren eskualdeko $3.a da, $4ko gogobetetasunarekin eta abian edo amaitutako $5 obrarekin. Igandean alkatetza defendatuko dugu 21:00etako udal-hauteskundeetan.'}],
 [/^(\d+) alcaldías en la provincia de Ávila y oposición en (.+)\./,
  {gl:'$1 alcaldías na provincia de Ávila e oposición en $2.',ca:'$1 alcaldies a la província d\'Àvila i oposició a $2.',
   va:'$1 alcaldies en la província d\'Àvila i oposició en $2.',eu:'$1 alkatetza Ávila probintzian eta oposizioa $2(e)n.'}],
 [/^Fase 3 · en la oposición en (.+) y (.+): a por esas alcaldías$/,
  {gl:'Fase 3 · na oposición en $1 e $2: a por esas alcaldías',ca:'Fase 3 · a l\'oposició a $1 i $2: a per aquestes alcaldies',
   va:'Fase 3 · en l\'oposició en $1 i $2: a per eixes alcaldies',eu:'3. fasea · oposizioan $1(e)n eta $2(e)n: alkatetza horien bila'}],
 [/^Municipales en Civoria: defendemos (.+), y peleamos cada concejal en (.+) y (.+)\./,
  {gl:'Municipais en Civoria: defendemos $1, e pelexamos cada concelleiro en $2 e $3.',ca:'Municipals a Civoria: defensem $1, i lluitem cada regidor a $2 i $3.',
   va:'Municipals en Civoria: defensem $1, i lluitem cada regidor en $2 i $3.',eu:'Udal-hauteskundeak Civorian: $1 defendatzen dugu, eta zinegotzi bakoitza borrokatzen dugu $2(e)n eta $3(e)n.'}]
);


window.PAXE_I18N_PATRONES.push(
 [/El partido ya suma (\w+) alcaldías —(.+)— y presencia en la oposición de (.+)\./,
  {gl:'O partido xa suma $1 alcaldías —$2— e presenza na oposición de $3.',ca:'El partit ja suma $1 alcaldies —$2— i presència a l\'oposició de $3.',
   va:'El partit ja suma $1 alcaldies —$2— i presència en l\'oposició de $3.',eu:'Alderdiak dagoeneko $1 alkatetza ditu —$2— eta presentzia $3ko oposizioan.'}],
 [/Es una simulación con rivales genéricos, no una predicción\./,
  {gl:'É unha simulación con rivais xenéricos, non unha predición.',ca:'És una simulació amb rivals genèrics, no una predicció.',
   va:'És una simulació amb rivals genèrics, no una predicció.',eu:'Aurkari generikoekin egindako simulazioa da, ez iragarpen bat.'}],
 [/Solo aparecen los partidos con los que ya nos hemos cruzado; la tabla crecerá con cada pleno\./,
  {gl:'Só aparecen os partidos cos que xa nos cruzamos; a táboa medrará con cada pleno.',ca:'Només apareixen els partits amb què ja ens hem creuat; la taula creixerà amb cada ple.',
   va:'Només apareixen els partits amb què ja ens hem creuat; la taula creixerà amb cada ple.',eu:'Dagoeneko gurutzatu garen alderdiak baino ez dira agertzen; taula osoko bilkura bakoitzarekin haziko da.'}],
 [/Desde el ([\d-]+): ranking ([\d.]+)\.º → ([\d.]+)\.º\./,
  {gl:'Desde o $1: clasificación $2.º → $3.º.',ca:'Des del $1: rànquing $2r → $3r.',va:'Des del $1: rànquing $2r → $3r.',eu:'$1(e)tik: sailkapena $2. → $3..'}],
 [/El ranking público de Civoria solo muestra los 100 primeros, así que los vecinos nacionales no son visibles\./,
  {gl:'A clasificación pública de Civoria só mostra os 100 primeiros, así que os veciños nacionais non son visibles.',ca:'El rànquing públic de Civoria només mostra els 100 primers, així que els veïns nacionals no són visibles.',
   va:'El rànquing públic de Civoria només mostra els 100 primers, així que els veïns nacionals no són visibles.',eu:'Civoriako sailkapen publikoak lehen 100ak baino ez ditu erakusten, beraz nazioko bizilagunak ez dira ikusten.'}]
);

window.PAXE_I18N_PATRONES.push(
 [/^Actualizado cada media hora · ([\d-]+)$/,
  {gl:'Actualizado cada media hora · $1',ca:'Actualitzat cada mitja hora · $1',va:'Actualitzat cada mitja hora · $1',eu:'Ordu erdiro eguneratua · $1'}],
 [/^Quién va justo por encima y por debajo de nosotros en Castilla y León, según el$/,
  {gl:'Quen vai xusto por riba e por baixo de nós en Castela e León, segundo a',ca:'Qui va just per sobre i per sota de nosaltres a Castella i Lleó, segons el',va:'Qui va just per damunt i per davall de nosaltres en Castella i Lleó, segons el',eu:'Nor dagoen gure gainetik eta azpitik Gaztela eta Leonen,'}],
 [/^ranking público de Civoria$/,
  {gl:'clasificación pública de Civoria',ca:'rànquing públic de Civoria',va:'rànquing públic de Civoria',eu:'Civoriako sailkapen publikoaren arabera'}],
 [/^\. En el ranking nacional de la ficha somos el (\d+)\.º\.$/,
  {gl:'. Na clasificación nacional da ficha somos o $1.º.',ca:'. Al rànquing nacional de la fitxa som el $1r.',va:'. En el rànquing nacional de la fitxa som el $1r.',eu:'. Fitxako sailkapen nazionalean $1.ak gara.'}],
 [/^puesto en Castilla y León$/,
  {gl:'posto en Castela e León',ca:'lloc a Castella i Lleó',va:'lloc en Castella i Lleó',eu:'postua Gaztela eta Leonen'}],
 [/^puntos de poder$/,
  {gl:'puntos de poder',ca:'punts de poder',va:'punts de poder',eu:'botere-puntu'}],
 [/^puntos para alcanzar al (\d+)\.º \((.+)\)$/,
  {gl:'puntos para acadar o $1.º ($2)',ca:'punts per assolir el $1r ($2)',va:'punts per a assolir el $1r ($2)',eu:'puntu $1.ari ($2) harrapatzeko'}],
 [/^de ventaja sobre el (\d+)\.º \((.+)\)$/,
  {gl:'de vantaxe sobre o $1.º ($2)',ca:'d\'avantatge sobre el $1r ($2)',va:'d\'avantatge sobre el $1r ($2)',eu:'abantaila $1.aren ($2) gainetik'}]
);

window.PAXE_I18N_SUeltas = {
 gl:{'concejales':'concelleiros','concejal':'concelleiro','alcaldías':'alcaldías','alcaldía':'alcaldía',
  'afiliados':'afiliados','afiliado':'afiliado','oposición':'oposición','mayoría':'maioría','pleno':'pleno',
  'escaños':'escanos','escaño':'escano','diputados':'deputados','pueblos':'pobos','pueblo':'pobo',
  'vecinos':'veciños','obras':'obras','satisfacción':'satisfacción','reputación':'reputación',
  'ranking':'clasificación','puesto':'posto','semana':'semana','domingo':'domingo','días':'días',
  'horas':'horas','minutos':'minutos','segundos':'segundos','municipales':'municipais','provincia':'provincia',
  'comarca':'comarca','comarcas':'comarcas','municipios':'municipios','gobierno':'goberno','partido':'partido',
  'elecciones':'eleccións','voto':'voto','puntos':'puntos','punto':'punto','hoy':'hoxe','mañana':'mañá'},
 ca:{'concejales':'regidors','concejal':'regidor','alcaldías':'alcaldies','alcaldía':'alcaldia',
  'afiliados':'afiliats','afiliado':'afiliat','oposición':'oposició','mayoría':'majoria','pleno':'ple',
  'escaños':'escons','escaño':'escó','diputados':'diputats','pueblos':'pobles','pueblo':'poble',
  'vecinos':'veïns','obras':'obres','satisfacción':'satisfacció','reputación':'reputació',
  'ranking':'rànquing','puesto':'lloc','semana':'setmana','domingo':'diumenge','días':'dies',
  'horas':'hores','minutos':'minuts','segundos':'segons','municipales':'municipals','provincia':'província',
  'comarca':'comarca','comarcas':'comarques','municipios':'municipis','gobierno':'govern','partido':'partit',
  'elecciones':'eleccions','voto':'vot','puntos':'punts','punto':'punt','hoy':'avui','mañana':'demà'},
 va:{'concejales':'regidors','concejal':'regidor','alcaldías':'alcaldies','alcaldía':'alcaldia',
  'afiliados':'afiliats','afiliado':'afiliat','oposición':'oposició','mayoría':'majoria','pleno':'ple',
  'escaños':'escons','escaño':'escó','diputados':'diputats','pueblos':'pobles','pueblo':'poble',
  'vecinos':'veïns','obras':'obres','satisfacción':'satisfacció','reputación':'reputació',
  'ranking':'rànquing','puesto':'lloc','semana':'setmana','domingo':'diumenge','días':'dies',
  'horas':'hores','minutos':'minuts','segundos':'segons','municipales':'municipals','provincia':'província',
  'comarca':'comarca','comarcas':'comarques','municipios':'municipis','gobierno':'govern','partido':'partit',
  'elecciones':'eleccions','voto':'vot','puntos':'punts','punto':'punt','hoy':'hui','mañana':'demà'},
 eu:{'concejales':'zinegotzi','concejal':'zinegotzi','alcaldías':'alkatetza','alcaldía':'alkatetza',
  'afiliados':'afiliatu','afiliado':'afiliatu','oposición':'oposizioa','mayoría':'gehiengoa','pleno':'osoko bilkura',
  'escaños':'eserleku','escaño':'eserleku','diputados':'diputatu','pueblos':'herriak','pueblo':'herria',
  'vecinos':'bizilagunak','obras':'obrak','satisfacción':'gogobetetasuna','reputación':'ospea',
  'ranking':'sailkapena','puesto':'postua','semana':'astea','domingo':'igandea','días':'egun',
  'horas':'ordu','minutos':'minutu','segundos':'segundo','municipales':'udal-hauteskundeak','provincia':'probintzia',
  'comarca':'eskualdea','comarcas':'eskualdeak','municipios':'udalerriak','gobierno':'gobernua','partido':'alderdia',
  'elecciones':'hauteskundeak','voto':'botoa','puntos':'puntu','punto':'puntu','hoy':'gaur','mañana':'bihar'}
};
// PAXE i18n: diccionario completo ES->GL/CA/VA/EU + patrones dinámicos.
// El diccionario lo genera assets/i18n-datos.js (window.PAXE_I18N).
(function(){
  if (window.PAXE_I18N_ENGINE) return;
  window.PAXE_I18N_ENGINE = true;
  const D = window.PAXE_I18N || {};
  // Textos propios de una página (p. ej. el buzón de Herramientas).
  for (const [idioma, dic] of Object.entries(window.PAXE_I18N_EXTRA || {}))
    Object.assign(D[idioma] = D[idioma] || {}, dic);
  const PATRONES = window.PAXE_I18N_PATRONES || [];
  let activo = 'es';
  try { activo = localStorage.getItem('paxe-idioma') || 'es'; } catch(e){}
  if (!['es','gl','ca','va','eu'].includes(activo)) activo = 'es';
  const originales = new WeakMap();
  const originalesAttr = new WeakMap();
  let tituloOriginal = null;
  let frases = {}; // idioma -> [[es, traduccion],...] ordenadas por longitud

  function prepararFrases(idioma){
    if (frases[idioma]) return frases[idioma];
    const dic = D[idioma] || {};
    frases[idioma] = Object.entries(dic)
      .filter(([es,tr]) => es.length >= 4 && tr && tr !== es && !/[{}<>]/.test(es))
      .sort((a,b) => b[0].length - a[0].length);
    return frases[idioma];
  }
  const escaparRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function traducir(texto, idioma){
    if (idioma === 'es') return texto;
    const dic = D[idioma] || {};
    const limpio = texto.trim().replace(/\s+/g, ' ');
    if (!limpio) return texto;
    const antes = texto.match(/^\s*/)[0], despues = texto.match(/\s*$/)[0];
    if (dic[limpio]) return antes + dic[limpio] + despues;
    // Patrones dinámicos (cifras/nombres interpolados)
    let salida = limpio, tocado = false;
    for (const [re, reps] of PATRONES){
      const rep = reps[idioma];
      if (!rep) continue;
      const nuevo = salida.replace(re, rep);
      if (nuevo !== salida){ salida = nuevo; tocado = true; }
    }
    if (tocado && !/[áéíóúñ]/.test(salida.replace(/Ávila|Fontiveros|Mironcillo|Gemuño|Tolbaños|Tiétar|Pimpollar|Allariz|Ourense|León|España/g,'')))
      return antes + salida + despues;
    // Sustitución por frases del diccionario, de más larga a más corta
    let resultado = salida;
    for (const [es,tr] of prepararFrases(idioma)){
      if (!resultado.includes(es)) continue;
      resultado = resultado.replace(new RegExp('(?<![\\p{L}])' + escaparRe(es) + '(?![\\p{L}])','gu'), tr);
    }
    // minúsculas de palabras sueltas frecuentes en dinámicos
    const sueltas = (window.PAXE_I18N_SUeltas || {})[idioma] || {};
    for (const [es,tr] of Object.entries(sueltas)){
      resultado = resultado.replace(new RegExp('(?<![\\p{L}])' + escaparRe(es) + '(?![\\p{L}])','gu'), tr);
    }
    return antes + resultado + despues;
  }

  const puestos = new WeakMap();
  function aplicarNodo(nodo){
    // Si la app cambió el texto (contadores, sliders), eso es el nuevo original
    if (!originales.has(nodo) || (puestos.has(nodo) && nodo.nodeValue !== puestos.get(nodo)))
      originales.set(nodo, nodo.nodeValue);
    const orig = originales.get(nodo);
    const nuevo = activo === 'es' ? orig : traducir(orig, activo);
    puestos.set(nodo, nuevo);
    if (nodo.nodeValue !== nuevo) nodo.nodeValue = nuevo;
  }
  function aplicarAttrs(el){
    for (const attr of ['placeholder','title','aria-label','alt']){
      if (!el.hasAttribute || !el.hasAttribute(attr)) continue;
      let guardado = originalesAttr.get(el);
      if (!guardado){ guardado = {}; originalesAttr.set(el, guardado); }
      if (!(attr in guardado)) guardado[attr] = el.getAttribute(attr);
      const orig = guardado[attr];
      const nuevo = activo === 'es' ? orig : traducir(orig, activo);
      if (el.getAttribute(attr) !== nuevo) el.setAttribute(attr, nuevo);
    }
  }
  let aplicando = false;
  function aplicar(){
    if (aplicando || !document.body) return;
    aplicando = true;
    try {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: n => {
          const p = n.parentElement;
          if (!p || ['SCRIPT','STYLE','TEXTAREA'].includes(p.tagName)) return NodeFilter.FILTER_REJECT;
          if (p.closest && p.closest('#selectorIdioma')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        }
      });
      const nodos = [];
      while (walker.nextNode()) nodos.push(walker.currentNode);
      nodos.forEach(aplicarNodo);
      document.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(aplicarAttrs);
      if (tituloOriginal === null) tituloOriginal = document.title;
      document.title = activo === 'es' ? tituloOriginal : traducir(tituloOriginal, activo);
      document.documentElement.lang = activo === 'va' ? 'ca' : activo;
      const sel = document.getElementById('selectorIdioma');
      if (sel) sel.querySelectorAll('button').forEach(b =>
        b.setAttribute('aria-pressed', String(b.dataset.idioma === activo)));
      try { localStorage.setItem('paxe-idioma', activo); } catch(e){}
    } finally { aplicando = false; }
  }
  window.PAXE_APLICAR_IDIOMA = aplicar;
  window.PAXE_IDIOMA = () => activo;
  window.PAXE_LOCALE = () => ({es:'es-ES',gl:'gl-ES',ca:'ca-ES',va:'ca-ES-valencia',eu:'eu-ES'})[activo] || 'es-ES';

  function init(){
    if (!document.getElementById('selectorIdioma')){
      const banderas = {
        es:'<svg viewBox="0 0 20 14"><rect width="20" height="14" fill="#AA151B"/><rect y="3.5" width="20" height="7" fill="#F1BF00"/></svg>',
        gl:'<svg viewBox="0 0 20 14"><rect width="20" height="14" fill="#fff"/><path d="M0 0 L20 8.5 L20 12 L0 3.5 Z" fill="#009BDB"/></svg>',
        ca:'<svg viewBox="0 0 20 14"><rect width="20" height="14" fill="#FCDD09"/><path d="M0 1.6h20v1.6H0zM0 4.8h20v1.6H0zM0 8h20v1.6H0zM0 11.2h20v1.6H0z" fill="#DA121A"/></svg>',
        va:'<svg viewBox="0 0 20 14"><rect width="20" height="14" fill="#FCDD09"/><path d="M4 1.6h16v1.6H4zM4 4.8h16v1.6H4zM4 8h16v1.6H4zM4 11.2h16v1.6H4z" fill="#DA121A"/><rect width="4" height="14" fill="#0057A8"/></svg>',
        eu:'<svg viewBox="0 0 20 14"><rect width="20" height="14" fill="#D52B1E"/><path d="M0 0 L20 14 M20 0 L0 14" stroke="#009B48" stroke-width="2.4"/><path d="M10 0v14M0 7h20" stroke="#fff" stroke-width="2.2"/></svg>'
      };
      if (!document.getElementById('i18n-estilo')){
        const st = document.createElement('style'); st.id = 'i18n-estilo';
        st.textContent = '#selectorIdioma{position:fixed;bottom:1rem;right:1rem;z-index:90;display:flex;flex-direction:column;align-items:stretch;gap:.3rem;background:rgba(10,36,24,.88);border:1px solid rgba(184,230,46,.45);border-radius:999px;padding:.28rem}'
          + '#selectorIdioma button{background:transparent;border:0;border-radius:999px;padding:.22rem .55rem;cursor:pointer;font:inherit;font-weight:800;font-size:.78rem;color:#e8f3da;display:none;gap:.35rem;align-items:center}'
          + '#selectorIdioma.abierto button{display:inline-flex}'
          + '#selectorIdioma button[aria-pressed="true"]{display:inline-flex;background:#b8e62e;color:#0a2418}'
          + '#selectorIdioma svg{width:20px;height:14px;border-radius:3px;display:block}';
        document.head.appendChild(st);
      }
      const sel = document.createElement('div');
      sel.id = 'selectorIdioma'; sel.title = 'Idioma';
      sel.innerHTML = Object.keys(banderas).map(k =>
        `<button type="button" data-idioma="${k}" aria-pressed="${k===activo}">${banderas[k]}${k.toUpperCase()}</button>`).join('');
      document.body.appendChild(sel);
      sel.addEventListener('click', ev => {
        const b = ev.target.closest('button');
        if (!b) { sel.classList.toggle('abierto'); return; }
        if (!sel.classList.contains('abierto')) { sel.classList.add('abierto'); ev.stopPropagation(); return; }
        if (activo !== b.dataset.idioma){ activo = b.dataset.idioma; aplicar(); }
        sel.classList.remove('abierto');
        ev.stopPropagation();
      });
      document.addEventListener('click', ev => {
        if (!sel.contains(ev.target)) sel.classList.remove('abierto');
      });
    }
    aplicar();
    // Contenido pintado después (fetch, herramientas): reaplicar solo
    let pendiente = null;
    const obs = new MutationObserver(() => {
      if (aplicando || activo === 'es') return;
      clearTimeout(pendiente);
      pendiente = setTimeout(aplicar, 60);
    });
    obs.observe(document.body, {childList:true, subtree:true, characterData:true});
  }
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', init);
  else init();
})();
