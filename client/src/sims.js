// Each sim: params -> curve f(x,p), plus a readout. Educational approximations, not clinical tools.
const ln2 = Math.log(2)
export const SIMS = {
 xray:{ title:'X-ray spectrum: kVp, mAs, filtration', x:'Photon energy (keV)', y:'Relative fluence',
  params:[{k:'kvp',l:'kVp',min:50,max:150,step:5,v:80},{k:'mas',l:'mAs',min:1,max:100,step:1,v:10},{k:'al',l:'Al filtration (mm)',min:0.5,max:6,step:0.5,v:2.5}],
  xr:p=>[10,p.kvp], f:(E,p)=>E>=p.kvp?0:p.mas*(p.kvp-E)*E*Math.exp(-(p.al*2.7)*(30/E)**3*0.05)/1e3,
  out:p=>`Mean energy ≈ ${(p.kvp*0.4).toFixed(0)} keV. Output scales ~linearly with mAs and ~kVp².` },
 ct:{ title:'CT dose vs pitch', x:'Pitch', y:'CTDIvol (mGy)',
  params:[{k:'w',l:'CTDIw (mGy)',min:5,max:40,step:1,v:15},{k:'len',l:'Scan length (cm)',min:10,max:80,step:1,v:40}],
  xr:()=>[0.5,2], f:(x,p)=>p.w/x, out:p=>`At pitch 1: CTDIvol = ${p.w} mGy, DLP = ${(p.w*p.len).toFixed(0)} mGy·cm. DLP = CTDIvol × length.` },
 mri:{ title:'Spin-echo signal vs TE', x:'TE (ms)', y:'Signal',
  params:[{k:'tr',l:'TR (ms)',min:200,max:4000,step:100,v:2000},{k:'t1',l:'T1 (ms)',min:200,max:2500,step:50,v:900},{k:'t2',l:'T2 (ms)',min:20,max:300,step:5,v:80}],
  xr:()=>[0,200], f:(te,p)=>(1-Math.exp(-p.tr/p.t1))*Math.exp(-te/p.t2), out:p=>`T1 weighting: short TR, short TE. T2 weighting: long TR, long TE. Now TR/T1 = ${(p.tr/p.t1).toFixed(1)}.` },
 us:{ title:'Ultrasound echo attenuation', x:'Depth (cm)', y:'Echo level (dB)',
  params:[{k:'f',l:'Frequency (MHz)',min:2,max:15,step:0.5,v:5},{k:'a',l:'α (dB/cm/MHz)',min:0.3,max:1,step:0.1,v:0.5},{k:'n',l:'Cycles per pulse',min:1,max:4,step:1,v:2}],
  xr:()=>[0,15], f:(d,p)=>-2*p.a*p.f*d, out:p=>`Wavelength in tissue ≈ ${(1.54/p.f).toFixed(2)} mm; axial resolution ≈ SPL/2 = ${(p.n*1.54/p.f/2).toFixed(2)} mm. Higher f: better resolution, less depth.` },
 nm:{ title:'Radioactive decay', x:'Time (h)', y:'Activity (MBq)',
  params:[{k:'a0',l:'A₀ (MBq)',min:50,max:1000,step:10,v:740},{k:'t',l:'Half-life (h)',min:1,max:72,step:0.5,v:6.01}],
  xr:()=>[0,48], f:(t,p)=>p.a0*Math.exp(-ln2*t/p.t), out:p=>`λ = ${(ln2/p.t).toFixed(3)} /h. Default half-life 6.01 h is Tc-99m.` },
 linac:{ title:'Photon depth dose (approx.)', x:'Depth (cm)', y:'PDD (%)',
  params:[{k:'e',l:'Energy (MV)',min:4,max:18,step:1,v:6}],
  xr:()=>[0,30], f:(d,p)=>{const dm=0.9+0.15*p.e,mu=0.0605-0.00195*p.e;return d<dm?100*(1-(1-d/dm)**2):100*Math.exp(-mu*(d-dm))},
  out:p=>`dmax ≈ ${(0.9+0.15*p.e).toFixed(1)} cm, PDD(10 cm) ≈ ${(100*Math.exp(-(0.0605-0.00195*p.e)*(10-0.9-0.15*p.e))).toFixed(0)}%.` },
 dvh:{ title:'Cumulative DVH (target)', x:'Dose (Gy)', y:'Volume (%)',
  params:[{k:'rx',l:'Prescription (Gy)',min:20,max:70,step:1,v:60},{k:'s',l:'Dose spread (Gy)',min:0.2,max:4,step:0.1,v:1}],
  xr:p=>[0,p.rx*1.3], f:(d,p)=>100/(1+Math.exp((d-p.rx)/p.s)), out:p=>`Sharper drop = more homogeneous coverage. D95 ≈ ${(p.rx-p.s*2.94).toFixed(1)} Gy.` },
 brachy:{ title:'Ir-192 HDR dose rate (point source)', x:'Distance (cm)', y:'Dose rate (cGy/h)',
  params:[{k:'sk',l:'Air-kerma strength (U)',min:10000,max:50000,step:500,v:40800}],
  xr:()=>[0.5,5], f:(r,p)=>1.11*p.sk/(r*r), out:p=>`Inverse-square: halving distance ×4 dose rate. Ir-192 half-life 73.8 d → source exchange every ~3 months.` }
}

const rad=Math.PI/180
Object.assign(SIMS,{
 xrayiq:{title:'Image noise vs exposure',x:'mAs',y:'Relative SNR (%)',params:[{k:'ref',l:'mAs giving SNR 100',min:1,max:50,step:1,v:10}],
  xr:()=>[1,100],f:(x,p)=>100*Math.sqrt(x/p.ref),out:()=>'Quantum noise: SNR ∝ √mAs. Doubling mAs gives ×1.41 SNR but ×2 dose.'},
 cthu:{title:'CT noise vs mAs and slice thickness',x:'mAs',y:'Noise (HU)',params:[{k:'thk',l:'Slice thickness (mm)',min:1,max:10,step:1,v:5}],
  xr:()=>[50,500],f:(x,p)=>316.2/Math.sqrt(x*p.thk),out:p=>`Noise ∝ 1/√(mAs·thickness). HU = 1000(μ−μwater)/μwater: water 0, air −1000, dense bone >+300. Halving noise needs 4× dose.`},
 mrisnr:{title:'MRI SNR vs averages',x:'NEX (averages)',y:'Relative SNR',params:[{k:'vox',l:'Voxel volume (mm³)',min:1,max:10,step:0.5,v:3},{k:'bw',l:'Receiver bandwidth (kHz)',min:8,max:64,step:4,v:32}],
  xr:()=>[1,16],f:(x,p)=>100*(p.vox/3)*Math.sqrt(x*32/p.bw),out:()=>'SNR ∝ voxel volume × √(NEX / bandwidth). Smaller voxels and wider bandwidth cost SNR.'},
 doppler:{title:'Doppler shift vs beam angle',x:'Angle (°)',y:'Shift (kHz)',params:[{k:'f',l:'Frequency (MHz)',min:2,max:10,step:0.5,v:5},{k:'v',l:'Velocity (cm/s)',min:10,max:200,step:5,v:50}],
  xr:()=>[0,89],f:(a,p)=>1.2987*p.f*(p.v/100)*Math.cos(a*rad),out:()=>'f_d = 2 f v cosθ / c. The shift vanishes at 90°; keep θ ≤ 60° for reliable velocity.'},
 pet:{title:'PET random coincidences',x:'Singles rate (kcps)',y:'Randoms (kcps)',params:[{k:'tau',l:'Coincidence window (ns)',min:2,max:12,step:1,v:6}],
  xr:()=>[0,2000],f:(x,p)=>2*p.tau*1e-6*x*x,out:()=>'R = 2τS². Randoms grow with singles², trues only linearly, so NECR peaks then falls at high activity.'},
 profile:{title:'Beam profile and penumbra',x:'Off-axis position (mm)',y:'Relative dose (%)',params:[{k:'fs',l:'Field size (cm)',min:5,max:30,step:1,v:10},{k:'pen',l:'Penumbra 80–20% (mm)',min:3,max:12,step:1,v:7}],
  xr:p=>[-p.fs*8,p.fs*8],f:(x,p)=>100/(1+Math.exp((Math.abs(x)-p.fs*5)/(p.pen/2.77))),out:()=>'Field edge defined at 50%. Flatness, symmetry and penumbra are checked in commissioning and annual QA.'},
 tcp:{title:'Tumour control probability',x:'Dose (Gy)',y:'TCP (%)',params:[{k:'d50',l:'D50 (Gy)',min:40,max:80,step:1,v:60},{k:'g',l:'γ50',min:0.5,max:4,step:0.1,v:2}],
  xr:()=>[1,100],f:(d,p)=>100/(1+Math.pow(p.d50/d,4*p.g)),out:p=>`γ50 = ${p.g}: a 1% dose change near D50 changes TCP by ~${p.g}%. Dose-response steepness sets how much accuracy matters.`},
 ktp:{title:'Ion chamber kTP correction (TG-51 style)',x:'Temperature (°C)',y:'kTP',params:[{k:'P',l:'Pressure (kPa)',min:95,max:105,step:0.1,v:101.3}],
  xr:()=>[15,30],f:(t,p)=>(273.2+t)/295.2*101.33/p.P,out:p=>`kTP = (273.2+T)/295.2 × 101.33/P. Absolute dose: D = M · kTP · kpol · ks · N_D,w · kQ. At 22 °C, 101.33 kPa kTP = 1.000.`},
 drift:{title:'Output constancy drift',x:'Day',y:'Output deviation (%)',params:[{k:'d',l:'Drift (%/month)',min:-3,max:3,step:0.1,v:1.2}],
  xr:()=>[0,30],f:(x,p)=>p.d*x/30,out:p=>`Reaches ±2% (TG-142 monthly action) after ${p.d?Math.abs(2/p.d*30).toFixed(0):'∞'} days. Daily output tolerance is ±3%. Trend your checks, do not just pass/fail.`}
})
