export const DATE='2026-12-22';
export const summary={total:24850,nominal:48.6e9,incoming:13420,outgoing:11430};
export const hourly=[180,190,220,300,420,540,720,980,1420,1900,2100,1750,1350,1120,1350,1520,1370,1270,1230,1100,880,720,540,300].map((v,i)=>({jam:String(i).padStart(2,'0'),v}));
export const shifts=[
 {name:'Shift 1',time:'07.00 – 15.00',total:11650,in:6300,out:5350,nominal:22.8e9,color:'#0557d5'},
 {name:'Shift 2',time:'15.00 – 23.00',total:9950,in:5400,out:4550,nominal:19.4e9,color:'#08ab9f'},
 {name:'Shift 3',time:'23.00 – 07.00',total:3250,in:1720,out:1530,nominal:6.4e9,color:'#8b55ee'}];
export const banks=[ // flow = arus keluar; in/out, total, nominal mengikuti referensi
 ['BRI',5420,10.84e9,5000,5300,7400,14.58e9],['BCA',4820,9.64e9,4750,4300,6600,12.72e9],['Mandiri',3950,7.9e9,3900,3050,5100,10.08e9],
 ['BNI',2810,5.62e9,2650,2250,3500,6.98e9],['BSI',1620,3.24e9,1650,1380,2250,4.24e9]
].map(([bank,flow,flowNom,inc,out,total,nom])=>({bank,flow,flowNom,in:inc,out,total,nom}));
const first=[['08:12:24','BSB','BCA',2500000],['08:15:32','BRI','BSB',1500000],['08:22:18','BSB','Mandiri',5000000],['08:35:10','BNI','BSB',750000],['08:42:05','BSB','BRI',3200000],['09:05:27','BCA','BSB',1800000],['09:18:49','BSB','BNI',4000000],['09:27:36','Mandiri','BSB',950000],['09:44:11','BSB','BCA',2750000],['09:58:03','BRI','BSB',1250000]];
export const transactions=Array.from({length:60},(_,i)=>{
 const [t,from,to,amount]=first[i%10];
 const waktu=i<10?t:`${String((10+Math.floor((i-10)/3))%24).padStart(2,'0')}${t.slice(2)}`;
 const status=i>9&&i%11===0?'Gagal':i>9&&i%7===0?'Pending':'Sukses';
 return {id:'BF261222'+String(i+1).padStart(4,'0'),ref:'RB261222'+String(i+1).padStart(4,'0')+'58731',date:DATE,waktu,from,to,amount,status,code:{Sukses:'00',Pending:'68',Gagal:'05'}[status]};
});
