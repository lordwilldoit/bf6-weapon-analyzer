/**
 * Real-world counterparts and freely licensed photos from Wikimedia Commons.
 *
 * `real` is inferred from the game's internal weapon asset names (for example HK433_WB -> HK433),
 * so treat it as "based on", not an official statement.
 * `file` is a Wikimedia Commons file name. Every photo is public domain or under an open licence,
 * and the credit below is shown next to it as the licence requires.
 * `shows` is set when the photo is a close relative rather than the exact model.
 * Weapons without a free photo are left out; the UI draws an outline for them.
 */
export interface WeaponPhoto {
  real: string;
  file?: string;
  author?: string;
  license?: string;
  shows?: string;
}

export const PHOTOS: Record<string, WeaponPhoto> = {
  m433: { real: 'Heckler & Koch HK433', file: 'HK 433 Kontur noBg.png', author: 'Auge=mit', license: 'CC BY-SA 4.0' },
  b36a4: { real: 'Heckler & Koch G36', file: 'Gewehr G36 noBG.png', author: 'DomoK, edited by Auge=mit', license: 'CC BY-SA 4.0' },
  sor556: { real: 'FN SCAR-L', file: 'FN SCAR-L noBG.png', author: 'Mitch Barrie', license: 'CC BY-SA 4.0' },
  ak4d: { real: 'Heckler & Koch G3', file: 'Heckler & Koch G3 Kunststoffschaft Display noBG.png', author: 'Harald Hansen', license: 'CC BY-SA 4.0', shows: 'AG-3 (G3A5 variant)' },
  tr7: { real: 'IWI Tavor 7' },
  kord6p67: { real: 'Kalashnikov 6P67' },
  nvo228e: { real: 'IWI Galil ACE 32', file: 'IWI 3686.jpg', author: 'IWI – Israel Weapon Industries', license: 'CC BY 4.0', shows: 'Galil ACE' },
  l85a3: { real: 'L85A3 (SA80)', file: 'SA80 A2 (L85A2) 5.56mm Rifle MOD 45162150.jpg', author: 'Stuart Hill / UK MOD', license: 'OGL 3', shows: 'L85A2' },
  vcr2: { real: 'HS Produkt VHS-2' },
  m16a4: { real: 'M16 rifle', file: 'M16A2 noBG.jpg', author: 'Armémuseum (Swedish Army Museum)', license: 'CC BY-SA 4.0', shows: 'M16A2' },
  m4a1: { real: 'M4A1 carbine', file: 'PEO M4 Carbine RAS M68 CCO.png', author: 'PEO Soldier', license: 'Public domain' },
  m277: { real: 'SIG Sauer XM7', file: 'SIG Sauer XM5.png', author: 'U.S. Department of Defense', license: 'Public domain' },
  ak205: { real: 'Kalashnikov AK-205', file: 'AK205 Assault Rifle Army-2022 2022-08-20 2381.jpg', author: 'Mike1979 Russia', license: 'CC BY-SA 4.0' },
  m417a2: { real: 'Heckler & Koch HK417', file: 'Combater G27 noBG.png', author: 'Wald-Burger8', license: 'CC BY-SA 3.0', shows: 'G27 (HK417 variant)' },
  grtbc: { real: 'FB MSBS Grot', file: 'MSB (both).png', author: 'Doxlulzem, edited by Sumek101', license: 'CC BY-SA 4.0' },
  qbz192: { real: 'QBZ-191 family', file: 'QBZ191 20250921.jpg', author: '颐园居', license: 'CC BY-SA 4.0', shows: 'QBZ-191' },
  sg553r: { real: 'SIG SG 553', file: 'SIG SG 553 in Swiss Army special forces.png', author: 'Fabien Tremoulinas', license: 'CC0' },
  sor300sc: { real: 'FN SCAR-SC', file: 'FN SCAR-L noBG.png', author: 'Mitch Barrie', license: 'CC BY-SA 4.0', shows: 'SCAR-L' },
  sgx: { real: 'SIG MPX', file: 'SIG̠MPX.jpg', author: 'gar2chan', license: 'CC BY 2.0' },
  pw5a3: { real: 'Heckler & Koch MP5', file: 'Heckler & Koch MP5-1.jpg', author: 'Samuli Silvennoinen, edited by Hic et nunc', license: 'CC BY-SA 3.0' },
  pw7a2: { real: 'Heckler & Koch MP7A2', file: 'MP7 A2.jpg', author: 'SR Tactical', license: 'CC BY-SA 4.0' },
  umg40: { real: 'Heckler & Koch UMP40', file: 'HKUMP45.JPG', author: 'Asams10', license: 'CC BY-SA 3.0', shows: 'UMP45' },
  usg90: { real: 'FN P90', file: 'P90 Official No Bg.png', author: 'FN Herstal', license: 'CC BY 2.5' },
  kv9: { real: 'KRISS Vector', file: 'Kriss Vector SMG Realistic.png', author: 'Cristian Sánchez Reus (Gasteiz)', license: 'CC BY-SA 3.0', shows: 'Vector CRB render' },
  scw10: { real: 'B&T APC10', file: 'BT-36015.02.jpg', author: 'Kusi97', license: 'CC BY-SA 4.0', shows: 'APC9 PRO' },
  sl9: { real: 'Unknown counterpart' },
  cz3a1: { real: 'CZ Scorpion Evo 3', file: 'CZ SCORPION EVO 3 A1.jpg', author: 'Land68', license: 'CC0' },
  pp19: { real: 'PP-19 Bizon', file: 'PP-19 (348-08).jpg', author: 'Vitaly V. Kuzmin', license: 'CC BY-SA 4.0' },
  l110: { real: 'FN Minimi', file: 'FN MINIMI Standard Right.jpg', author: 'FN Herstal', license: 'CC BY 2.5' },
  drsiar: { real: 'M27 IAR', file: 'M27 IAR side profile.jpg', author: 'U.S. Marine Corps Training Command', license: 'Public domain' },
  m60: { real: 'M60E6', file: 'M60.jpg', author: 'U.S. military', license: 'Public domain', shows: 'M60' },
  rpkm: { real: 'Kalashnikov RPK', file: '7.62mm light machine gun RPK.png', author: 'Alizald khomeini', license: 'CC BY-SA 3.0' },
  m123k: { real: 'Heckler & Koch MG4K', file: 'HK MG4 right noBG.jpg', author: 'Michał Derela', license: 'CC BY-SA 3.0', shows: 'MG4' },
  m250: { real: 'SIG Sauer M250', file: 'M250 Automatic Rifle.png', author: 'Todd Mozes / U.S. Army', license: 'Public domain' },
  kts100: { real: 'Ultimax 100', file: 'Cis-ultimax-100.jpg', author: 'Dracardo', license: 'CC BY-SA 4.0' },
  m240l: { real: 'M240L', file: 'PEO M240B Profile.jpg', author: 'PEO Soldier', license: 'Public domain', shows: 'M240B' },
  m121a2: { real: 'Heckler & Koch MG5', file: 'Heckler & Koch MG5.jpg', author: 'Boevaya mashina', license: 'CC BY-SA 3.0' },
  rpk74m: { real: 'Kalashnikov RPK-74M', file: 'Soviet RPK-74.JPEG', author: 'U.S. military', license: 'Public domain', shows: 'RPK-74' },
  m39emr: { real: 'M39 EMR', file: 'M39 Enhanced Marksman Rifle (1).JPG', author: 'Cpl. Timothy Childers, USMC', license: 'Public domain' },
  lmr27: { real: 'Unknown counterpart' },
  svk86: { real: 'Kalashnikov SVCh', file: 'Chukavin SVCH sniper rifle in Russian pavilion at Dubai Airshow 2023.jpg', author: 'Mztourist', license: 'CC BY-SA 4.0' },
  svdm: { real: 'Dragunov SVDM', file: 'SVD Dragunov.jpg', author: 'Hokos', license: 'CC BY-SA 4.0', shows: 'SVD' },
  grtcps: { real: 'FB MSBS Grot', file: 'MSB (both).png', author: 'Doxlulzem, edited by Sumek101', license: 'CC BY-SA 4.0' },
  m2010esr: { real: 'M2010 ESR', file: 'XM2010 November 2010.jpg', author: 'U.S. Army', license: 'Public domain', shows: 'XM2010' },
  sv98: { real: 'SV-98M', file: 'SV-98 Engineering technologies - 2010.jpg', author: 'Vitaly V. Kuzmin', license: 'CC BY-SA 4.0', shows: 'SV-98' },
  psr: { real: 'Barrett MRAD', file: 'Barrett-MRAD-sniper-rifle-01.png', author: 'MathKnight', license: 'CC BY-SA 4.0' },
  miniscout: { real: 'Unknown counterpart' },
  l115: { real: 'Accuracy International L115A3', file: 'AWM-338-white.jpg', author: 'Vitaly V. Kuzmin, edited by MathKnight', license: 'CC BY-SA 4.0', shows: 'AWM .338' },
  interdictor: { real: 'Fictional' },
  m87a1: { real: 'Mossberg 590A1', file: 'PEO Mossberg 590A1.jpg', author: 'PEO Soldier', license: 'Public domain' },
  m1014: { real: 'Benelli M1014 (M4)', file: 'Benelli M4 Combat Shotgun LAND-2010-104 DSC 5656 (Cropped version).jpg', author: 'Richard Watt / UK MOD, cropped by Dv', license: 'OGL 3' },
  ks18k: { real: 'Kalashnikov KS-K' },
  db12: { real: 'Standard Manufacturing DP-12' },
  p18: { real: 'SIG Sauer M18', file: 'Sig Sauer P320 Modular Handgun System.jpg', author: 'Digitallymade', license: 'CC BY-SA 4.0', shows: 'P320 family' },
  es57: { real: 'FN Five-seveN', file: 'FN57mag01.JPG', author: 'ROG5728', license: 'CC BY-SA 3.0' },
  m45a1: { real: 'M45A1 CQBP', file: 'MEUSOC pistol Gen2.jpg', author: 'Usmc6837', license: 'CC BY-SA 4.0', shows: 'MEU(SOC) 1911' },
  m44: { real: 'Taurus Raging Hunter', file: 'Raging Hornet.jpg', author: 'Noahsachs', license: 'CC BY-SA 4.0', shows: 'Raging Bull family' },
  ggh22: { real: 'Glock 22', file: 'Glock 17 (6825676904) без фона.jpg', author: 'Askild Antonsen', license: 'CC BY 2.0', shows: 'Glock 17' },
  m357trait: { real: 'Smith & Wesson TRR8' },
  vz61: { real: 'Škorpion vz. 61', file: 'Sa vz. 61 Škorpion.jpg', author: 'Land68', license: 'CC0' },
  brod3: { real: 'CZ BREN 3', file: 'CZ 805 BREN A1 5,56 x 45 NATO (NoBg).png', author: 'Land68', license: 'CC BY-SA 4.0', shows: 'CZ 805 BREN' },
  ef88: { real: 'Thales EF88', file: "EF88 (Enhance F88 'Austeyr').png", author: 'KarmaKangaroo', license: 'CC0' },
  vssm: { real: 'VSS Vintorez', file: 'AS Val & VSS Vintorez noBG.png', author: 'Vitaly V. Kuzmin', license: 'CC BY-SA 4.0' },
  mk24: { real: 'NSW Mid-Range Gas Gun', file: 'NSW MRGG Mid Range Gas Gun.jpg', author: 'LTC Marcos Cervantes', license: 'Public domain' },
  elr40: { real: 'Cadex CDX-40' },
  z84m: { real: 'Kalashnikov PKM', file: 'SpB-Museum-artillery-114.jpg', author: 'Vitaly V. Kuzmin', license: 'CC BY-SA 4.0', shows: 'PKS' },
  rspr: { real: 'Unknown counterpart' },
  nsw4: { real: 'Unknown counterpart' },
};

const COMMONS = 'https://commons.wikimedia.org/wiki/';
export const photoUrl = (file: string, width = 960) => `${COMMONS}Special:FilePath/${encodeURIComponent(file)}?width=${width}`;
export const photoPage = (file: string) => `${COMMONS}File:${encodeURIComponent(file.replace(/ /g, '_'))}`;
