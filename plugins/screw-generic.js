// Generic screw chiller (any brand). NO built-in registers on purpose: screw units use different controllers
// (Carel pCO, Danfoss, OEM boards) and each has its own register list. Registers are loaded by the user
// from the manual (JSON or table editor) and saved on the device.
window.PLUGINS = window.PLUGINS||[];
window.PLUGINS.push({
  id:'screw-generic', brand:'Generic', nameAr:'شيلر اسكرو (أي ماركة)', type:'خريطة يدوية من الدليل',
  aliases:['SCREW','CAREL','PCO','PCO5','UCHILLER','DANFOSS','DUNHAM','BUSH','YORK','HANBELL','BITZER','CARRIER','DAIKIN','KAESER'],
  status:'custom', statusNote:'مفيش جدول مدمج لأن كل ماركة ليها جدول مختلف. حمّل جدول الريجسترات من دليل الشيلر (أو ابعتلي الموديل وأضيفه). التطبيق مش بيخمّن عناوين.',
  serial:{baud:19200,parity:'N',stop:1,note:'غيّره حسب دليل الكرت.'},
  groups:{custom:'من الدليل'}, regs:[], custom:true, blocks:[],
  decode(r,raw){ if(raw==null) return null; let v=raw; if(r.signed&&raw>32767) v=raw-65536; return +(v*(r.scale||1)).toFixed(3); },
  diagnose(v,regs){ const out=[]; regs.forEach(r=>{ if(r.alarm&&v[r.t+r.a]) out.push({lvl:'bad',ar:`إنذار: ${r.ar||r.en}`}); });
    if(!regs.length) out.push({lvl:'info',ar:'لسه مفيش ريجسترات. استخدم الماسح أو حمّل خريطة من دليل الكرت.'}); return out; }
});
