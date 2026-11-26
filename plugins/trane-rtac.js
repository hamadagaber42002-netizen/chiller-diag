// Trane RTAC (air-cooled screw) with Tracer UC800 native Modbus profile.
// SOURCE: register list transcribed by easymodbus.com from Trane "Symbio 800 Integration Points List,
// BACnet/Modbus, RTAC (UC800)" BAS-PTS032A-EN. https://easymodbus.com/modbus-register-maps/trane/rtac-uc800-native-modbus
// SHOWN in the app, labeled 'third party, unverified' (user allowed non-manufacturer sources if clearly labeled).
// STATUS: third-party transcription of the Trane document. NOT yet checked against the Trane PDF itself
// and NOT tested on a real unit. Trane's own guide says the Modbus list is model specific (ask Trane sales).
// Addresses are 0-based wire addresses. IR = function 04, HR = function 03.
// Scales: temp x0.01 C, pressure x0.1 kPa ABSOLUTE, percent x0.005 (20000 = 100%).
const T = (a,en,ar,u,k,g)=>({t:'IR',a,en,ar,u,k,g});
const regs = [
 T(2,'Active chilled water setpoint','نقطة ضبط المياه المثلجة','°C','temp','water'),
 T(3,'Active current limit setpoint','حد التيار النشط','%','pct','unit'),
 T(4,'Actual running capacity','السعة الفعلية','%','pct','unit'),
 T(32,'Evaporator entering water temp','حرارة دخول المياه للمبخر','°C','temp','water'),
 T(33,'Evaporator leaving water temp','حرارة خروج المياه من المبخر','°C','temp','water'),
 T(42,'Outdoor air temperature','حرارة الهواء الخارجي','°C','temp','water'),
 T(5,'Evap refrigerant pressure Ckt1 (abs)','ضغط المبخر دائرة 1 (مطلق)','kPa','kpa','ref'),
 T(6,'Evap refrigerant pressure Ckt2 (abs)','ضغط المبخر دائرة 2 (مطلق)','kPa','kpa','ref'),
 T(7,'Evap sat. refrigerant temp Ckt1','حرارة تشبع المبخر دائرة 1','°C','temp','ref'),
 T(8,'Evap sat. refrigerant temp Ckt2','حرارة تشبع المبخر دائرة 2','°C','temp','ref'),
 T(9,'Condenser pressure Ckt1 (abs)','ضغط المكثف دائرة 1 (مطلق)','kPa','kpa','ref'),
 T(10,'Condenser pressure Ckt2 (abs)','ضغط المكثف دائرة 2 (مطلق)','kPa','kpa','ref'),
 T(11,'Condenser sat. refrigerant temp Ckt1','حرارة تشبع المكثف دائرة 1','°C','temp','ref'),
 T(12,'Condenser sat. refrigerant temp Ckt2','حرارة تشبع المكثف دائرة 2','°C','temp','ref'),
 T(13,'Local atmospheric pressure','الضغط الجوي','kPa','kpa','ref'),
 T(30,'Airflow Ckt1','تدفق الهواء دائرة 1','%','pct','ref'),
 T(31,'Airflow Ckt2','تدفق الهواء دائرة 2','%','pct','ref'),
 T(34,'High side oil pressure Comp 1A (abs)','ضغط الزيت كمبروسر 1A','kPa','kpa','comp'),
 T(35,'High side oil pressure Comp 1B (abs)','ضغط الزيت كمبروسر 1B','kPa','kpa','comp'),
 T(36,'High side oil pressure Comp 2A (abs)','ضغط الزيت كمبروسر 2A','kPa','kpa','comp'),
 T(37,'High side oil pressure Comp 2B (abs)','ضغط الزيت كمبروسر 2B','kPa','kpa','comp'),
 T(38,'Oil temp Comp 1A','حرارة الزيت 1A','°C','temp','comp'),
 T(39,'Oil temp Comp 1B','حرارة الزيت 1B','°C','temp','comp'),
 T(40,'Oil temp Comp 2A','حرارة الزيت 2A','°C','temp','comp'),
 T(41,'Oil temp Comp 2B','حرارة الزيت 2B','°C','temp','comp'),
 T(76,'Discharge temp Comp 1A','حرارة الطرد 1A','°C','temp','comp'),
 T(77,'Discharge temp Comp 2A','حرارة الطرد 2A','°C','temp','comp'),
 T(46,'Motor current L1 Starter 1A','تيار L1 كمبروسر 1A','A','raw','motor'),
 T(47,'Motor current L2 Starter 1A','تيار L2 كمبروسر 1A','A','raw','motor'),
 T(48,'Motor current L3 Starter 1A','تيار L3 كمبروسر 1A','A','raw','motor'),
 T(58,'Motor current L1 %RLA Starter 1A','تيار L1 نسبة RLA 1A','%','pct','motor'),
 T(59,'Motor current L2 %RLA Starter 1A','تيار L2 نسبة RLA 1A','%','pct','motor'),
 T(60,'Motor current L3 %RLA Starter 1A','تيار L3 نسبة RLA 1A','%','pct','motor'),
 T(43,'Motor voltage AB Starter 1A','جهد AB كمبروسر 1A','V','raw','motor'),
 T(74,'Output power AFD 1A','قدرة AFD 1A','kW','raw','motor'),
 T(78,'Frequency command Comp 1A','تردد الكمبروسر 1A','Hz','hz','motor'),
 {t:'IR',a:82,en:'Run enabled',ar:'التشغيل مسموح',k:'bool',g:'status'},
 {t:'IR',a:85,en:'Chiller running indicator',ar:'الشيلر شغال',k:'bool',g:'status'},
 {t:'IR',a:87,en:'Compressor 1A running',ar:'كمبروسر 1A شغال',k:'bool',g:'status'},
 {t:'IR',a:88,en:'Compressor 1B running',ar:'كمبروسر 1B شغال',k:'bool',g:'status'},
 {t:'IR',a:89,en:'Compressor 2A running',ar:'كمبروسر 2A شغال',k:'bool',g:'status'},
 {t:'IR',a:90,en:'Compressor 2B running',ar:'كمبروسر 2B شغال',k:'bool',g:'status'},
 {t:'IR',a:91,en:'Evaporator water pump command',ar:'أمر مضخة المبخر',k:'bool',g:'status'},
 {t:'IR',a:92,en:'Evaporator water flow status',ar:'حالة تدفق المياه',k:'bool',g:'status'},
 {t:'IR',a:93,en:'Alarm present',ar:'يوجد إنذار',k:'bool',g:'alarm'},
 {t:'IR',a:94,en:'Shutdown alarm present',ar:'إنذار إيقاف',k:'bool',g:'alarm'},
 {t:'IR',a:96,en:'Chiller running status',ar:'حالة التشغيل',k:'enum',g:'status',e:{0:'واقف',1:'بيبدأ',2:'شغال',3:'بيقف'}},
 {t:'IR',a:97,en:'Operating mode',ar:'وضع التشغيل',k:'enum',g:'status',e:{0:'تبريد',2:'ثلج'}},
 {t:'IR',a:98,en:'Refrigerant type',ar:'نوع الغاز',k:'enum',g:'unit',e:{4:'R134a',14:'R513A'}},
 {t:'IR',a:99,en:'Model information',ar:'معلومات الموديل',k:'enum',g:'unit',e:{0:'RTA'}},
 {t:'IR',a:102,en:'Last diagnostic code',ar:'آخر كود عطل',k:'raw',g:'alarm'},
];
const SCALE={temp:0.01,kpa:0.1,pct:0.005,hz:0.1,raw:1,bool:1,enum:1};
function decode(r,raw){ if(raw==null) return null; let v=raw; if(r.k!=='raw'||false){ if(['temp','pct'].includes(r.k)&&raw>32767) v=raw-65536; }
  if(r.k==='bool'||r.k==='enum') return v; return +(v*SCALE[r.k]).toFixed(2); }
window.PLUGINS = window.PLUGINS||[];
window.PLUGINS.push({
  id:'trane-rtac', brand:'Trane', nameAr:'ترين RTAC (UC800) - طرف تالت', type:'شيلر اسكرو تبريد هوا',
  aliases:['RTAC','TRANE','TRAN','UC800','SYMBIO','TRACER','ADAPTIVIEW','SERIES R'],
  status:'thirdparty', statusNote:'⚠️ مصدر طرف تالت، غير موثّق. مش من دليل المصنّع مباشرة. الجدول منقول من وثيقة Trane BAS-PTS032A-EN عن طريق موقع easymodbus.com. لم يُراجع على الوثيقة الأصلية ولم يُجرَّب على جهاز حقيقي. مناسب لـ RTAC. موديلات RTAF/RTHF لها جداولها الخاصة.',
  sourceUrl:'https://easymodbus.com/modbus-register-maps/trane/rtac-uc800-native-modbus',
  serial:{baud:19200,parity:'E',stop:1,note:'افتراضي Trane UC800 (BAS-SVP022C-GB). غيّره حسب إعداد الوحدة.'},
  groups:{status:'الحالة',alarm:'الأعطال',water:'المياه والحرارة',ref:'الغاز والضغوط',comp:'الكمبروسر',motor:'الموتور',unit:'الوحدة'},
  regs, decode,
  // Reads: IR 0..102 in two blocks (max 125 registers per read)
  blocks:[{t:'IR',a:0,n:60},{t:'IR',a:60,n:43}],
  // Rules use only documented points. Thresholds are general-purpose, marked "app rule", adjustable.
  diagnose(v){
    const out=[]; const g=(a)=>v['IR'+a];
    if(g(94)===1) out.push({lvl:'bad',ar:'فيه إنذار إيقاف (Shutdown). الوحدة وقفت. اقرا آخر كود عطل وراجع دليل Trane.'});
    else if(g(93)===1) out.push({lvl:'warn',ar:'فيه إنذار شغال. راجع آخر كود عطل.'});
    else if(g(93)===0) out.push({lvl:'ok',ar:'مفيش إنذارات حالياً.'});
    if(g(91)===1&&g(92)===0) out.push({lvl:'warn',ar:'قاعدة التطبيق: المضخة مطلوب تشتغل لكن التدفق مش واصل. افحص المضخة والفلاتر والمحابس.'});
    if(g(85)===1&&g(33)!=null&&g(2)!=null&&g(33)-g(2)>3) out.push({lvl:'warn',ar:'قاعدة التطبيق: حرارة خروج المياه أعلى من النقطة المطلوبة بأكتر من 3°م والوحدة شغالة. ممكن حمل عالي أو سعة ناقصة.'});
    if(g(33)!=null&&g(33)<2) out.push({lvl:'bad',ar:'قاعدة التطبيق: حرارة خروج المياه أقل من 2°م. خطر تجمد في المبخر لو مفيش جليكول.'});
    const atm=g(13); [[9,'1'],[10,'2']].forEach(([a,c])=>{ if(g(a)!=null&&atm!=null){const gauge=(g(a)-atm)/100; if(gauge>25) out.push({lvl:'warn',ar:`قاعدة التطبيق: ضغط المكثف دائرة ${c} حوالي ${gauge.toFixed(1)} بار (جيج). تأكد من نظافة المكثف والمراوح.`});}});
    const d=g(102); if(d) out.push({lvl:'info',ar:`آخر كود عطل مسجل: ${d}. معنى الكود لازم من دليل Trane (RTAC IOM) ولسه مش مضاف في التطبيق.`});
    return out; }
});
