// Curriculum map for the educational platform. Extend topics and competencies here.
export const LABS = [
  {
    id: 'imaging',
    name: 'Diagnostic Imaging Physics',
    description: 'Understand image formation, system performance, dose and imaging quality assurance.',
    modules: [
      { id: 'xray', name: 'X-ray & Digital Radiography', sims: ['xray', 'xrayiq'], topics: [
        'X-ray production: bremsstrahlung and characteristic radiation',
        'Tube construction: cathode, anode, focal spot, housing and heat loading',
        'Interactions: photoelectric effect, Compton scattering and attenuation',
        'CR and DR detector architectures; indirect and direct conversion',
        'kVp, mA, mAs, exposure time, AEC and exposure index',
        'Image quality: spatial resolution, contrast, noise, SNR and DQE',
        'Patient dose, optimisation and diagnostic reference levels',
        'Acceptance testing, routine QA and image reject analysis'
      ], competency: 'Explain how technique factors affect detector exposure, image quality and patient dose.' },
      { id: 'ct', name: 'Computed Tomography', sims: ['ct', 'cthu'], topics: [
        'Gantry, slip rings, tube, detector arrays and data acquisition system',
        'Axial, helical and wide-detector acquisition geometries',
        'Filtered back projection and iterative reconstruction concepts',
        'Hounsfield units, window width/level and CT number accuracy',
        'Pitch, collimation, rotation time and reconstructed slice thickness',
        'CTDIvol, DLP, size-specific dose estimate (SSDE) concepts',
        'Noise, uniformity, spatial resolution, low-contrast detectability and artefacts',
        'CT acceptance testing and routine quality control'
      ], competency: 'Interpret CTDIvol and DLP correctly and describe their limitations as dose indices.' },
      { id: 'mri', name: 'Magnetic Resonance Imaging', sims: ['mri', 'mrisnr'], topics: [
        'Nuclear magnetic resonance and proton precession',
        'Larmor frequency, B0 field and net magnetisation',
        'T1 recovery, T2 decay and T2* effects',
        'RF excitation, receive coils and signal detection',
        'Gradient encoding, slice selection and pulse-sequence timing',
        'K-space sampling and Fourier reconstruction',
        'SNR, voxel size, bandwidth, artefacts and image quality',
        'MRI safety: projectile, implant, RF heating, gradient and acoustic risks',
        'MRI system QA and image-quality evaluation'
      ], competency: 'Relate TR and TE to basic spin-echo contrast and identify key MRI safety hazards.' },
      { id: 'us', name: 'Ultrasound Imaging', sims: ['us', 'doppler'], topics: [
        'Acoustic wave propagation, impedance and reflection',
        'Piezoelectric transducer construction and bandwidth',
        'Pulse-echo timing, beam formation and focusing',
        'B-mode, M-mode, colour Doppler and spectral Doppler',
        'Axial, lateral, elevational and temporal resolution',
        'Attenuation, frequency selection and penetration depth',
        'Acoustic output, thermal index and mechanical index',
        'Common artefacts and ultrasound system QA'
      ], competency: 'Explain the resolution–penetration trade-off and the origin of a pulse-echo image.' },
      { id: 'nm', name: 'Nuclear Medicine, PET & SPECT', sims: ['nm', 'pet'], topics: [
        'Radioactive decay, activity, half-life and decay correction',
        'Radionuclide production and radiopharmaceutical basics',
        'Scintillation crystals, photodetectors and gamma-camera electronics',
        'Collimators, energy windows and planar imaging',
        'SPECT acquisition geometry and tomographic reconstruction',
        'PET annihilation photons, coincidence detection and corrections',
        'Sensitivity, spatial resolution, contrast recovery and quantification',
        'Dose calibrator, contamination monitoring and camera QA'
      ], competency: 'Describe radioactive decay and the basic detection chain in gamma-camera and PET systems.' }
    ]
  },
  {
    id: 'therapy',
    name: 'Radiation Oncology Physics',
    description: 'Explore external-beam therapy, dosimetry, treatment planning, QA and brachytherapy.',
    modules: [
      { id: 'linac', name: 'Linear Accelerators', sims: ['linac', 'profile'], topics: [
        'LINAC architecture: electron gun, RF source, waveguide and bending magnet',
        'Electron acceleration and photon/electron beam production',
        'Treatment head: target, flattening filter, scattering foil and monitor chambers',
        'Primary collimator, jaws and multileaf collimator',
        'Beam quality, output, profiles, symmetry and flatness',
        'Percentage depth dose, build-up and penumbra concepts',
        'Isocentre, gantry/collimator/couch geometry and radiation isocentricity',
        'Acceptance testing, commissioning and baseline data'
      ], competency: 'Trace the path from electron generation to a shaped treatment beam.' },
      { id: 'planning', name: 'Radiotherapy Treatment Planning', sims: ['dvh', 'tcp'], topics: [
        'CT simulation, immobilisation and image registration',
        'Target volumes: GTV, CTV, ITV and PTV concepts',
        'Organs at risk, margins and contouring review',
        'Dose calculation: pencil beam, convolution/superposition and Monte Carlo concepts',
        'Beam arrangement, inverse planning and optimisation objectives',
        'IMRT, VMAT and image-guided radiotherapy concepts',
        'Dose distributions, isodose lines and dose-volume histograms',
        'Plan evaluation, independent checks and clinical review workflow'
      ], competency: 'Interpret a cumulative DVH and explain target coverage versus organ-at-risk trade-offs.' },
      { id: 'dosimetry', name: 'Radiation Dosimetry', sims: ['ktp'], topics: [
        'Absorbed dose, kerma, exposure and charged-particle equilibrium',
        'Ionisation chambers, electrometers and correction factors',
        'Semiconductor, diamond, scintillator and plastic scintillation detectors',
        'Radiochromic film, TLD and OSL dosimetry',
        'Water phantom scanning and reference geometry',
        'Absolute and relative dosimetry',
        'Reference dosimetry frameworks: AAPM TG-51 and IAEA TRS-398',
        'Uncertainty budgets, repeatability and traceability'
      ], competency: 'Distinguish reference dosimetry from relative beam-data measurements.' },
      { id: 'qa', name: 'Quality Assurance & Commissioning', sims: ['drift'], topics: [
        'Acceptance testing versus commissioning versus routine QA',
        'Daily, monthly and annual machine QA: purpose and workflow',
        'Output constancy, beam quality and profile constancy',
        'Mechanical, imaging and radiation isocentre checks',
        'MLC position, leaf speed and dosimetric verification',
        'Patient-specific QA concepts for IMRT/VMAT',
        'End-to-end testing and independent verification',
        'Action levels, trend analysis, documentation and escalation'
      ], competency: 'Explain why baselines, tolerances, action levels and documented follow-up matter.' },
      { id: 'brachy', name: 'Brachytherapy', sims: ['brachy'], topics: [
        'HDR, LDR and pulsed-dose-rate brachytherapy concepts',
        'Remote afterloaders, source drive systems and emergency controls',
        'Source strength, air-kerma strength and source calibration',
        'Applicators, transfer tubes, source positioning and reconstruction',
        'TG-43 formalism: dose-rate constant, radial dose and anisotropy functions',
        'Treatment planning, dwell positions and dwell times',
        'Source exchange, inventory, surveys and emergency preparedness',
        'Brachytherapy commissioning and routine QA'
      ], competency: 'Describe the HDR afterloader workflow and the role of source-strength verification.' }
    ]
  }
]
