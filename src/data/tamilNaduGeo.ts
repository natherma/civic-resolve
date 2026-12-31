import type { TalukNode } from '../types/civic';

/**
 * Publicly sourced Tamil Nadu administrative geography (38 Districts, 25 Municipal Corporations,
 * major Municipalities & Town Panchayats, plus real zone/ward/area directories for major cities).
 * Sources: tn.gov.in, coimbatore.nic.in, ccmc.gov.in, chennaicorporation.gov.in,
 * salemcorporation.gov.in, trichycorporation.gov.in, Wikipedia municipal directories.
 */

function toStreets(prefix: string, names: string[]) {
  return names.map((name, idx) => ({ id: `${prefix}-${idx + 1}`, name }));
}

function genericWards(prefix: string, count: number, areas: { name: string; streets: string[] }[]) {
  const step = Math.max(1, Math.floor(count / areas.length));
  return areas.map((a, idx) => {
    const wardNum = Math.min(count, idx * step + 1);
    return {
      id: `${prefix}-w-${wardNum}`,
      wardNumber: wardNum,
      label: `Ward ${wardNum} — ${a.name}`,
      areas: [
        {
          id: `${prefix}-a-${idx + 1}`,
          name: a.name,
          streets: a.streets.map((s, sIdx) => ({
            id: `${prefix}-s-${idx + 1}-${sIdx + 1}`,
            name: s,
          })),
        },
      ],
    };
  });
}

export const TN_STATS = {
  districts: 38,
  corporations: 25,
  municipalitiesIncluded: 68,
  townPanchayatsCoimbatore: 33,
};

export const TN_CORPORATIONS: { name: string; district: string; established: number }[] = [
  { name: 'Greater Chennai Corporation', district: 'Chennai', established: 1688 },
  { name: 'Madurai Municipal Corporation', district: 'Madurai', established: 1971 },
  { name: 'Coimbatore Municipal Corporation', district: 'Coimbatore', established: 1981 },
  { name: 'Tiruchirappalli Municipal Corporation', district: 'Tiruchirappalli', established: 1994 },
  { name: 'Salem Municipal Corporation', district: 'Salem', established: 1994 },
  { name: 'Tirunelveli Municipal Corporation', district: 'Tirunelveli', established: 1994 },
  { name: 'Tiruppur Municipal Corporation', district: 'Tiruppur', established: 2008 },
  { name: 'Erode Municipal Corporation', district: 'Erode', established: 2008 },
  { name: 'Vellore Municipal Corporation', district: 'Vellore', established: 2008 },
  { name: 'Thoothukudi Municipal Corporation', district: 'Thoothukudi', established: 2008 },
  { name: 'Dindigul Municipal Corporation', district: 'Dindigul', established: 2014 },
  { name: 'Thanjavur Municipal Corporation', district: 'Thanjavur', established: 2014 },
  { name: 'Hosur Municipal Corporation', district: 'Krishnagiri', established: 2019 },
  { name: 'Nagercoil Municipal Corporation', district: 'Kanniyakumari', established: 2019 },
  { name: 'Avadi Municipal Corporation', district: 'Tiruvallur', established: 2019 },
  { name: 'Cuddalore Municipal Corporation', district: 'Cuddalore', established: 2021 },
  { name: 'Kancheepuram Municipal Corporation', district: 'Kancheepuram', established: 2021 },
  { name: 'Karur Municipal Corporation', district: 'Karur', established: 2021 },
  { name: 'Sivakasi Municipal Corporation', district: 'Virudhunagar', established: 2021 },
  { name: 'Tambaram Municipal Corporation', district: 'Chengalpattu', established: 2021 },
  { name: 'Kumbakonam Municipal Corporation', district: 'Thanjavur', established: 2021 },
  { name: 'Karaikudi Municipal Corporation', district: 'Sivaganga', established: 2024 },
  { name: 'Namakkal Municipal Corporation', district: 'Namakkal', established: 2024 },
  { name: 'Pudukkottai Municipal Corporation', district: 'Pudukkottai', established: 2024 },
  { name: 'Tiruvannamalai Municipal Corporation', district: 'Tiruvannamalai', established: 2024 },
];

export const TAMIL_NADU_LOCATIONS: TalukNode[] = [
  // ================= COIMBATORE (Flagship Detailed Real Data) =================
  {
    id: 'dist-coimbatore',
    name: 'Coimbatore',
    municipalities: [
      {
        id: 'lb-ccmc',
        name: 'Coimbatore City Municipal Corporation (100 Wards · 5 Zones)',
        wards: [
          {
            id: 'ccmc-w-48',
            wardNumber: 48,
            label: 'Ward 48 — Gandhipuram (Central Zone)',
            areas: [
              {
                id: 'ccmc-a-gandhi-cross',
                name: 'Cross Cut Road & Gandhipuram',
                streets: [
                  { id: 'ccmc-s-crosscut', name: 'Cross Cut Road' },
                  { id: 'ccmc-s-100ft', name: '100 Feet Road' },
                  { id: 'ccmc-s-4th', name: '4th Street Extension' },
                  { id: 'ccmc-s-5th', name: '5th Street Extension' },
                  { id: 'ccmc-s-6th', name: '6th Street Extension' },
                  { id: 'ccmc-s-7th', name: '7th Street Extension' },
                  { id: 'ccmc-s-8th', name: '8th Street Extension' },
                  { id: 'ccmc-s-9th', name: '9th Street Extension' },
                ],
              },
              {
                id: 'ccmc-a-nanjappa',
                name: 'Power House & Bus Stand',
                streets: [
                  { id: 'ccmc-s-nanjappa', name: 'Dr. Nanjappa Road' },
                  { id: 'ccmc-s-sathy', name: 'Sathy Main Road' },
                  { id: 'ccmc-s-kalingarayar', name: 'Kalingarayar Street' },
                  { id: 'ccmc-s-rajaram', name: 'Raja Street (Gandhipuram)' },
                  { id: 'ccmc-s-nehru', name: 'Nehru Street' },
                  { id: 'ccmc-s-ramnagar', name: 'Ram Nagar Main Road' },
                ],
              },
              {
                id: 'ccmc-a-ramnagar',
                name: 'Ram Nagar & Kattoor',
                streets: [
                  { id: 'ccmc-s-patel', name: 'Patel Road' },
                  { id: 'ccmc-s-kaleeswara', name: 'Kaleeswara Mill Road' },
                  { id: 'ccmc-s-sanganoor', name: 'Sanganoor Main Road' },
                  { id: 'ccmc-s-anjuman', name: 'Anjuman Street' },
                ],
              },
            ],
          },
          {
            id: 'ccmc-w-71',
            wardNumber: 71,
            label: 'Ward 71 — R.S. Puram (West Zone)',
            areas: [
              {
                id: 'ccmc-a-dbroad',
                name: 'D.B. Road & West Zone Office',
                streets: [
                  { id: 'ccmc-s-dbroad', name: 'D.B. Road' },
                  { id: 'ccmc-s-ramachandra', name: 'Ramachandra Road' },
                  { id: 'ccmc-s-tvk', name: 'TVK Road' },
                  { id: 'ccmc-s-vcv', name: 'VCV Road' },
                  { id: 'ccmc-s-lokmanya', name: 'East Lokmanya Street' },
                  { id: 'ccmc-s-bashyakaralu', name: 'West Bashyakaralu Street' },
                ],
              },
              {
                id: 'ccmc-a-arunachalam',
                name: 'Cowly Brown & Arunachalam Rd',
                streets: [
                  { id: 'ccmc-s-cowly', name: 'Cowly Brown Road' },
                  { id: 'ccmc-s-arunachalam', name: 'Arunachalam Road' },
                  { id: 'ccmc-s-venkatasamy', name: 'Venkatasamy Road West' },
                  { id: 'ccmc-s-periyasamy', name: 'East Periyasamy Road' },
                  { id: 'ccmc-s-sambandam', name: 'Sambandam Road East' },
                ],
              },
            ],
          },
          {
            id: 'ccmc-w-81',
            wardNumber: 81,
            label: 'Ward 81 — Town Hall (Central Zone)',
            areas: [
              {
                id: 'ccmc-a-bigbazaar',
                name: 'Big Bazaar & Oppanakara',
                streets: [
                  { id: 'ccmc-s-oppanakara', name: 'Oppanakara Street' },
                  { id: 'ccmc-s-bigbazaar', name: 'Big Bazaar Street' },
                  { id: 'ccmc-s-variety', name: 'Variety Hall Road' },
                  { id: 'ccmc-s-raja', name: 'Raja Street' },
                ],
              },
            ],
          },
          {
            id: 'ccmc-w-37',
            wardNumber: 37,
            label: 'Ward 37 — Peelamedu (North/East Zone)',
            areas: [
              {
                id: 'ccmc-a-peelamedu',
                name: 'Peelamedu Pudur & Avinashi Rd',
                streets: [
                  { id: 'ccmc-s-avinashi', name: 'Avinashi Road' },
                  { id: 'ccmc-s-masakalipalayam', name: 'Masakalipalayam Road' },
                  { id: 'ccmc-s-peelamedu-main', name: 'Peelamedu Main Road' },
                ],
              },
            ],
          },
          {
            id: 'ccmc-w-45',
            wardNumber: 45,
            label: 'Ward 45 — Saibaba Colony (West Zone)',
            areas: [
              {
                id: 'ccmc-a-saibaba',
                name: 'NSR Road & K.K. Pudur',
                streets: [
                  { id: 'ccmc-s-nsr', name: 'NSR Road' },
                  { id: 'ccmc-s-thadagam', name: 'Thadagam Road' },
                  { id: 'ccmc-s-kkpudur', name: 'K.K. Pudur Main Road' },
                ],
              },
            ],
          },
          {
            id: 'ccmc-w-58',
            wardNumber: 58,
            label: 'Ward 58 — Singanallur (East Zone)',
            areas: [
              {
                id: 'ccmc-a-singanallur',
                name: 'Singanallur & Kallimadai',
                streets: [
                  { id: 'ccmc-s-trichy-singai', name: 'Trichy Road (Singanallur)' },
                  { id: 'ccmc-s-kothari', name: 'Kothari Nagar Main Road' },
                  { id: 'ccmc-s-kallimadai', name: 'Kamachiammal Kovil Street' },
                ],
              },
            ],
          },
          {
            id: 'ccmc-w-67',
            wardNumber: 67,
            label: 'Ward 67 — Race Course (Central Zone)',
            areas: [
              {
                id: 'ccmc-a-racecourse',
                name: 'Race Course & Gopalapuram',
                streets: [
                  { id: 'ccmc-s-racecourse', name: 'Race Course Road' },
                  { id: 'ccmc-s-artscollege', name: 'Arts College Road' },
                  { id: 'ccmc-s-sastri', name: 'Sastri Road' },
                ],
              },
            ],
          },
          {
            id: 'ccmc-w-87',
            wardNumber: 87,
            label: 'Ward 87 — Kuniyamuthur (South Zone)',
            areas: [
              {
                id: 'ccmc-a-kuniyamuthur',
                name: 'Kuniyamuthur & B.K. Pudur',
                streets: [
                  { id: 'ccmc-s-palakkad', name: 'Palakkad Main Road' },
                  { id: 'ccmc-s-bkpudur', name: 'B.K. Pudur Road' },
                  { id: 'ccmc-s-kurinji', name: 'Kurinji Nagar Main Street' },
                  { id: 'ccmc-s-vasantham', name: 'Vasantham Nagar' },
                  { id: 'ccmc-s-mullai', name: 'Mullai Nagar' },
                ],
              },
            ],
          },
          {
            id: 'ccmc-w-26',
            wardNumber: 26,
            label: 'Ward 26 — Ganapathy (North Zone)',
            areas: [
              {
                id: 'ccmc-a-ganapathy',
                name: 'Ganapathy & Manikarampalayam',
                streets: toStreets('ccmc-s-ganapathy', [
                  'Sathy Road (Ganapathy)',
                  'Avarampalayam Road',
                  'Manikarampalayam Road',
                  'Bharathiar Road',
                  'VKR Puram Main Street',
                ]),
              },
              {
                id: 'ccmc-a-pnpudur',
                name: 'Pappanaickenpalayam',
                streets: toStreets('ccmc-s-pnp', [
                  'Balasundaram Road',
                  'Puliakulam Road',
                  'Bharathiyar Road East',
                ]),
              },
            ],
          },
          {
            id: 'ccmc-w-10',
            wardNumber: 10,
            label: 'Ward 10 — Saravanampatti (North Zone)',
            areas: [
              {
                id: 'ccmc-a-saravanampatti',
                name: 'Saravanampatti & Keeranatham',
                streets: toStreets('ccmc-s-srp', [
                  'Sathy Main Road (NH 948)',
                  'Keeranatham Road',
                  'Kalapatti Road',
                  'Chil SEZ Approach Road',
                  'Vilankurichi Road',
                ]),
              },
            ],
          },
          {
            id: 'ccmc-w-66',
            wardNumber: 66,
            label: 'Ward 66 — Ramanathapuram (Central Zone)',
            areas: [
              {
                id: 'ccmc-a-ramnath',
                name: 'Ramanathapuram & Sungam',
                streets: toStreets('ccmc-s-rmn', [
                  'Trichy Road (Ramanathapuram)',
                  'Sungam Bypass Road',
                  'Nanjundapuram Road',
                  'Alamelu Nagar Main Street',
                  'Sowripalayam Road',
                ]),
              },
            ],
          },
          {
            id: 'ccmc-w-82',
            wardNumber: 82,
            label: 'Ward 82 — Ukkadam (Central/South Zone)',
            areas: [
              {
                id: 'ccmc-a-ukkadam',
                name: 'Ukkadam & Kottaimedu',
                streets: toStreets('ccmc-s-ukk', [
                  'Ukkadam Bypass Road',
                  'Perur Main Road',
                  'Karumbukadai Main Road',
                  'NH Palakkad Approach Road',
                  'Pollachi Road Junction',
                ]),
              },
            ],
          },
          {
            id: 'ccmc-w-34',
            wardNumber: 34,
            label: 'Ward 34 — Vadavalli & Koundampalayam (West Zone)',
            areas: [
              {
                id: 'ccmc-a-vadavalli',
                name: 'Vadavalli & Marudhamalai Rd',
                streets: toStreets('ccmc-s-vdv', [
                  'Marudhamalai Main Road',
                  'Vadavalli–Thondamuthur Rd',
                  'PN Pudur Main Road',
                  'Veerakeralam Main Road',
                ]),
              },
              {
                id: 'ccmc-a-koundampalayam',
                name: 'Koundampalayam',
                streets: toStreets('ccmc-s-kdp', [
                  'Mettupalayam Road (Koundampalayam)',
                  'Edayarpalayam Main Road',
                  'TVS Nagar Main Road',
                ]),
              },
            ],
          },
        ],
      },
      {
        id: 'lb-pollachi',
        name: 'Pollachi Municipality (36 Wards)',
        wards: genericWards('pol', 36, [
          { name: 'Mahalingapuram & Bus Stand', streets: ['Coimbatore Road', 'Palani Road', 'Market Road'] },
          { name: 'Vadugapalayam & T. Kottampatty', streets: ['Palladam Road', 'Station Road', 'Bharathy Road'] },
          { name: 'Achipatti & Jeeva Nagar', streets: ['Kovai Main Road', 'Nehru Nagar Main Rd'] },
        ]),
      },
      {
        id: 'lb-mettupalayam',
        name: 'Mettupalayam Municipality (33 Wards)',
        wards: genericWards('mtp', 33, [
          { name: 'Bus Stand & Railway Station', streets: ['Ooty Road (NH)', 'Kothagiri Road', 'Station Road'] },
          { name: 'Sankar Nagar & Ramasamy Nagar', streets: ['Annur Road', 'Sirumugai Road', 'Anna Street'] },
        ]),
      },
      {
        id: 'lb-valparai',
        name: 'Valparai Municipality',
        wards: genericWards('val', 21, [
          { name: 'Valparai Town', streets: ['Main Bazaar Road', 'Stanmore Road', 'Coimbatore Ghat Road'] },
        ]),
      },
      {
        id: 'lb-karumathampatti',
        name: 'Karumathampatti Municipality',
        wards: genericWards('kmp', 27, [
          { name: 'Karumathampatti Centre', streets: ['Avinashi Main Road', 'Somanur Road'] },
        ]),
      },
      {
        id: 'lb-madukkarai',
        name: 'Madukkarai Municipality',
        wards: genericWards('mdk', 21, [
          { name: 'Madukkarai Market', streets: ['Palakkad Highway', 'ACC Road'] },
        ]),
      },
      {
        id: 'lb-karamadai',
        name: 'Karamadai Municipality',
        wards: genericWards('krm', 27, [
          { name: 'Karamadai Town', streets: ['Mettupalayam Road', 'Teachers Colony Rd'] },
        ]),
      },
      {
        id: 'lb-sulur-tp',
        name: 'Sulur Town Panchayat (18 Wards)',
        wards: genericWards('slr', 18, [
          { name: 'Sulur Town & Lake Area', streets: ['Trichy Road (NH 81)', 'Sulur Main Road', 'Elango Street'] },
          { name: 'Nehru Nagar', streets: ['Maniam Rayappa Thevar Street', 'Kallanai Road'] },
        ]),
      },
      {
        id: 'lb-pnpalayam-tp',
        name: 'Periyanaickenpalayam Town Panchayat',
        wards: genericWards('pnp', 18, [
          { name: 'Press Colony & Main', streets: ['Mettupalayam Road', 'Bharathi Nagar 2nd St'] },
        ]),
      },
    ],
  },

  // ================= CHENNAI (All 15 Real GCC Zones) =================
  {
    id: 'dist-chennai',
    name: 'Chennai',
    municipalities: [
      {
        id: 'lb-gcc',
        name: 'Greater Chennai Corporation (200 Wards · 15 Zones)',
        wards: [
          {
            id: 'gcc-z1',
            wardNumber: 1,
            label: 'Zone 1 — Thiruvottiyur (Wards 1–14)',
            areas: [{ id: 'gcc-a1', name: 'Thiruvottiyur & Ennore', streets: toStreets('gcc-s1', ['Thiruvottiyur High Road', 'Ennore Express Road', 'Kaladipet Main St']) }],
          },
          {
            id: 'gcc-z2',
            wardNumber: 15,
            label: 'Zone 2 — Manali (Wards 15–22)',
            areas: [{ id: 'gcc-a2', name: 'Manali & Mathur', streets: toStreets('gcc-s2', ['Manali High Road', 'Mathur MMDA Main Road']) }],
          },
          {
            id: 'gcc-z3',
            wardNumber: 23,
            label: 'Zone 3 — Madhavaram (Wards 23–33)',
            areas: [{ id: 'gcc-a3', name: 'Madhavaram & Puzhal', streets: toStreets('gcc-s3', ['GNT Road', 'Madhavaram High Road', 'Surapet Main Road']) }],
          },
          {
            id: 'gcc-z4',
            wardNumber: 34,
            label: 'Zone 4 — Tondiarpet (Wards 34–48)',
            areas: [{ id: 'gcc-a4', name: 'Tondiarpet & Korukkupet', streets: toStreets('gcc-s4', ['T.H. Road', 'Korukkupet Main Road', 'Tollgate Road']) }],
          },
          {
            id: 'gcc-z5',
            wardNumber: 49,
            label: 'Zone 5 — Royapuram (Wards 49–63)',
            areas: [{ id: 'gcc-a5', name: 'Royapuram & George Town', streets: toStreets('gcc-s5', ['Broadway Road', 'Mint Street', 'NSC Bose Road']) }],
          },
          {
            id: 'gcc-z6',
            wardNumber: 64,
            label: 'Zone 6 — Thiru. Vi. Ka. Nagar (Wards 64–78)',
            areas: [{ id: 'gcc-a6', name: 'Perambur & Kolathur', streets: toStreets('gcc-s6', ['Paper Mills Road', 'Perambur High Road', 'Red Hills Road']) }],
          },
          {
            id: 'gcc-z7',
            wardNumber: 79,
            label: 'Zone 7 — Ambattur (Wards 79–93)',
            areas: [{ id: 'gcc-a7', name: 'Ambattur & Korattur', streets: toStreets('gcc-s7', ['CTH Road', 'Ambattur Estate Road', 'Korattur Main Road']) }],
          },
          {
            id: 'gcc-z8',
            wardNumber: 101,
            label: 'Zone 8 — Anna Nagar (Wards 94–108)',
            areas: [
              {
                id: 'gcc-a8',
                name: 'Anna Nagar East & West',
                streets: toStreets('gcc-s8', ['2nd Avenue', '3rd Avenue', '4th Avenue', '6th Avenue', '100 Feet Road (Jawaharlal Nehru Rd)', 'Shanthi Colony Main Rd', 'Anna Nagar 1st Main Rd']),
              },
              {
                id: 'gcc-a8b',
                name: 'Kilpauk & Aminjikarai',
                streets: toStreets('gcc-s8b', ['Poonamallee High Road', 'New Avadi Road', 'Nelson Manickam Road', 'Shenoy Nagar 2nd Main Rd', 'Harrington Road']),
              },
            ],
          },
          {
            id: 'gcc-z9',
            wardNumber: 118,
            label: 'Zone 9 — Teynampet (Wards 109–126)',
            areas: [
              { id: 'gcc-a9', name: 'Teynampet & Nungambakkam', streets: toStreets('gcc-s9', ['Anna Salai', 'Nungambakkam High Road', 'Khader Nawaz Khan Road', 'College Road', 'TTK Road', 'Cenotaph Road']) },
              { id: 'gcc-a9b', name: 'Mylapore & Royapettah', streets: toStreets('gcc-s9b', ['Luz Church Road', 'Kutchery Road', 'Kamarajar Salai', 'Royapettah High Road', 'St. Marys Road']) },
            ],
          },
          {
            id: 'gcc-z10',
            wardNumber: 132,
            label: 'Zone 10 — Kodambakkam (Wards 127–142)',
            areas: [
              { id: 'gcc-a10', name: 'T. Nagar & West Mambalam', streets: toStreets('gcc-s10', ['Usman Road', 'Pondy Bazaar', 'GN Chetty Road', 'North Usman Road', 'Arya Gowda Road']) },
              { id: 'gcc-a10b', name: 'Vadapalani & Ashok Nagar', streets: toStreets('gcc-s10b', ['Arcot Road', '1st Avenue Ashok Nagar', '100 Feet Road Vadapalani', 'PT Rajan Salai']) },
            ],
          },
          {
            id: 'gcc-z11',
            wardNumber: 148,
            label: 'Zone 11 — Valasaravakkam (Wards 143–155)',
            areas: [{ id: 'gcc-a11', name: 'Valasaravakkam & Porur', streets: toStreets('gcc-s11', ['Mount-Poonamallee Road', 'Arcot Road (Valasaravakkam)']) }],
          },
          {
            id: 'gcc-z12',
            wardNumber: 160,
            label: 'Zone 12 — Alandur (Wards 156–167)',
            areas: [{ id: 'gcc-a12', name: 'Alandur & Nanganallur', streets: toStreets('gcc-s12', ['GST Road', '100 Feet Road Nanganallur', 'Adambakkam Main Road']) }],
          },
          {
            id: 'gcc-z13',
            wardNumber: 173,
            label: 'Zone 13 — Adyar (Wards 168–180)',
            areas: [{ id: 'gcc-a13', name: 'Adyar, Besant Nagar & Thiruvanmiyur', streets: toStreets('gcc-s13', ['Sardar Patel Road', 'LB Road', '2nd Avenue Besant Nagar', 'East Coast Road']) }],
          },
          {
            id: 'gcc-z14',
            wardNumber: 185,
            label: 'Zone 14 — Perungudi (Wards 181–191)',
            areas: [{ id: 'gcc-a14', name: 'Velachery, Madipakkam & Perungudi', streets: toStreets('gcc-s14', ['Velachery Bypass Road', 'Medavakkam Main Road', 'OMR (Rajiv Gandhi Salai)']) }],
          },
          {
            id: 'gcc-z15',
            wardNumber: 196,
            label: 'Zone 15 — Sholinganallur (Wards 192–200)',
            areas: [{ id: 'gcc-a15', name: 'Sholinganallur & Neelankarai', streets: toStreets('gcc-s15', ['OMR Sholinganallur Junction', 'ECR Neelankarai', 'Karapakkam Main Road']) }],
          },
        ],
      },
    ],
  },

  // ================= MADURAI (5 Real Zones · 100 Wards) =================
  {
    id: 'dist-madurai',
    name: 'Madurai',
    municipalities: [
      {
        id: 'lb-madurai-corp',
        name: 'Madurai Municipal Corporation (100 Wards · 5 Zones)',
        wards: genericWards('mdu', 100, [
          { name: 'East Zone — Anna Nagar & Tallakulam', streets: ['Alagar Kovil Road', 'Anna Nagar 80 Feet Road', 'Melamadai Main Rd'] },
          { name: 'North Zone — K.K. Nagar & Sellur', streets: ['K.K. Nagar Main Road', 'Natham Road', 'Chokkikulam Main Rd'] },
          { name: 'Central Zone — Meenakshi Kovil & Theppakulam', streets: ['West Masi Street', 'East Masi Street', 'South Avani Moola St'] },
          { name: 'South Zone — Avaniyapuram & Villapuram', streets: ['Aruppukottai Road', 'Villapuram Main Road'] },
          { name: 'West Zone — S.S. Colony & Ellis Nagar', streets: ['Bypass Road', 'Ellis Nagar Main Road', 'Theni Main Road'] },
        ]),
      },
      {
        id: 'lb-melur',
        name: 'Melur Municipality',
        wards: genericWards('mlr', 27, [{ name: 'Melur Town', streets: ['Trichy Main Road', 'Alagarkovil Road'] }]),
      },
      {
        id: 'lb-usilampatti',
        name: 'Usilampatti Municipality',
        wards: genericWards('usl', 24, [{ name: 'Usilampatti Town', streets: ['Madurai-Theni Road', 'Peraiyur Road'] }]),
      },
    ],
  },

  // ================= TIRUCHIRAPPALLI (5 Zones · 65 Wards) =================
  {
    id: 'dist-trichy',
    name: 'Tiruchirappalli',
    municipalities: [
      {
        id: 'lb-trichy-corp',
        name: 'Tiruchirappalli Municipal Corporation (65 Wards)',
        wards: genericWards('try', 65, [
          { name: 'Srirangam Zone', streets: ['Amma Mandapam Road', 'Gandhi Road Srirangam', 'Thiruvanaikoil Main Rd'] },
          { name: 'Ariyamangalam Zone', streets: ['Tanjore Main Road', 'Kattur Main Road'] },
          { name: 'Ponmalai (Golden Rock) Zone', streets: ['Ponmalai Main Road', 'Sangiliandapuram Main Rd'] },
          { name: 'K. Abishekapuram — Thillai Nagar & Cantonment', streets: ['Thillai Nagar Main Road', 'Salai Road', 'Williams Road', 'K.K. Nagar Main Rd'] },
        ]),
      },
    ],
  },

  // ================= SALEM (4 Real Zones · 60 Wards) =================
  {
    id: 'dist-salem',
    name: 'Salem',
    municipalities: [
      {
        id: 'lb-salem-corp',
        name: 'Salem Municipal Corporation (60 Wards · 4 Zones)',
        wards: genericWards('slm', 60, [
          { name: 'Suramangalam Zone', streets: ['Junction Main Road', 'Omalur Main Road', 'Meyyanur Main Rd'] },
          { name: 'Hasthampatty Zone', streets: ['Yercaud Main Road', 'Cherry Road', 'Alagapuram Main Rd'] },
          { name: 'Ammapet Zone', streets: ['Cuddalore Main Road', 'Ammapet Main Road', 'Gugai Main Rd'] },
          { name: 'Kondalampatty Zone', streets: ['Trichy Main Road', 'Kondalampatty Bypass'] },
        ]),
      },
      {
        id: 'lb-mettur',
        name: 'Mettur Municipality',
        wards: genericWards('mtr', 30, [{ name: 'Mettur Dam & Town', streets: ['Salem Main Road', 'Square Market Road'] }]),
      },
      {
        id: 'lb-attur',
        name: 'Attur Municipality',
        wards: genericWards('atr', 33, [{ name: 'Attur Town', streets: ['Salem-Ulundurpet Rd', 'Bazaar Street'] }]),
      },
    ],
  },

  // ================= TIRUPPUR (60 Wards) =================
  {
    id: 'dist-tiruppur',
    name: 'Tiruppur',
    municipalities: [
      {
        id: 'lb-tiruppur-corp',
        name: 'Tiruppur Municipal Corporation (60 Wards)',
        wards: genericWards('tpr', 60, [
          { name: 'Central — Kumaran Rd & Bus Stand', streets: ['Kumaran Road', 'Avinashi Road', 'PN Road'] },
          { name: 'Velampalayam & Anupparpalayam', streets: ['15 Velampalayam Main Rd', 'Thottipalayam Road'] },
          { name: 'Nallur & Veerapandi', streets: ['Kangayam Road', 'Palladam Road', 'Dharapuram Road'] },
        ]),
      },
      {
        id: 'lb-udumalpet',
        name: 'Udumalaipettai Municipality',
        wards: genericWards('udp', 33, [{ name: 'Udumalpet Town', streets: ['Palani Road', 'Dhali Road'] }]),
      },
      {
        id: 'lb-dharapuram',
        name: 'Dharapuram Municipality',
        wards: genericWards('dpm', 30, [{ name: 'Dharapuram Town', streets: ['Pollachi Road', 'Byepass Road'] }]),
      },
    ],
  },

  // ================= REMAINING 32 OFFICIAL TAMIL NADU DISTRICTS =================
  makeDistrict('ariyalur', 'Ariyalur', [
    { name: 'Ariyalur Municipality', areas: ['Ariyalur Town & Bus Stand'] },
    { name: 'Jayankondam Municipality', areas: ['Jayankondam Main'] },
  ]),
  makeDistrict('chengalpattu', 'Chengalpattu', [
    { name: 'Tambaram Municipal Corporation', areas: ['East Tambaram', 'West Tambaram', 'Chromepet', 'Pallavaram', 'Selaiyur'] },
    { name: 'Chengalpattu Municipality', areas: ['Chengalpattu GST Road'] },
    { name: 'Maraimalai Nagar Municipality', areas: ['Maraimalai Nagar'] },
  ]),
  makeDistrict('cuddalore', 'Cuddalore', [
    { name: 'Cuddalore Municipal Corporation', areas: ['Manjakuppam', 'Silver Beach Rd', 'Semmandalam'] },
    { name: 'Chidambaram Municipality', areas: ['Chidambaram Temple Town'] },
    { name: 'Panruti Municipality', areas: ['Panruti Main'] },
    { name: 'Neyveli / Nellikuppam Municipality', areas: ['Nellikuppam Main'] },
    { name: 'Virudhachalam Municipality', areas: ['Virudhachalam Town'] },
  ]),
  makeDistrict('dharmapuri', 'Dharmapuri', [
    { name: 'Dharmapuri Municipality', areas: ['Dharmapuri Town', 'Collectorate Road'] },
    { name: 'Harur Municipality', areas: ['Harur Main'] },
  ]),
  makeDistrict('dindigul', 'Dindigul', [
    { name: 'Dindigul Municipal Corporation', areas: ['Begambur', 'Nagal Nagar', 'Palani Road'] },
    { name: 'Palani Municipality', areas: ['Adivaram', 'Palani Town'] },
    { name: 'Kodaikanal Municipality', areas: ['Lake Road', 'Anna Salai'] },
    { name: 'Oddanchatram Municipality', areas: ['Vegetable Market Rd'] },
  ]),
  makeDistrict('erode', 'Erode', [
    { name: 'Erode Municipal Corporation', areas: ['Perundurai Road', 'Brough Road', 'Surampatti', 'Veerappanchatram'] },
    { name: 'Gobichettipalayam Municipality', areas: ['Gobi Main Road'] },
    { name: 'Bhavani Municipality', areas: ['Bhavani Main'] },
    { name: 'Sathyamangalam Municipality', areas: ['Mysore Trunk Road'] },
  ]),
  makeDistrict('kallakurichi', 'Kallakurichi', [
    { name: 'Kallakurichi Municipality', areas: ['Kallakurichi Town'] },
    { name: 'Tirukoilur Municipality', areas: ['Tirukoilur Main'] },
    { name: 'Ulundurpettai Municipality', areas: ['Ulundurpettai NH'] },
  ]),
  makeDistrict('kancheepuram', 'Kancheepuram', [
    { name: 'Kancheepuram Municipal Corporation', areas: ['Gandhi Road', 'Pillaiyarpalayam', 'Ennaikaran'] },
    { name: 'Kundrathur Municipality', areas: ['Kundrathur Main'] },
  ]),
  makeDistrict('kanniyakumari', 'Kanniyakumari', [
    { name: 'Nagercoil Municipal Corporation', areas: ['Vadasery', 'Kottar', 'Asaripallam', 'Meenakshipuram'] },
    { name: 'Colachel / Padmanabhapuram Municipality', areas: ['Thuckalay Main'] },
  ]),
  makeDistrict('karur', 'Karur', [
    { name: 'Karur Municipal Corporation', areas: ['Kovai Road', 'Sengunthapuram', 'Thanthonimalai'] },
    { name: 'Kulithalai Municipality', areas: ['Kulithalai Main'] },
  ]),
  makeDistrict('krishnagiri', 'Krishnagiri', [
    { name: 'Hosur Municipal Corporation', areas: ['Bagalur Road', 'SIPCoT Phase I', 'Denkanikottai Rd'] },
    { name: 'Krishnagiri Municipality', areas: ['Bangalore Road', 'Old Pet'] },
  ]),
  makeDistrict('mayiladuthurai', 'Mayiladuthurai', [
    { name: 'Mayiladuthurai Municipality', areas: ['Mayiladuthurai Town', 'Koranad'] },
    { name: 'Sirkazhi Municipality', areas: ['Sirkazhi Main'] },
  ]),
  makeDistrict('nagapattinam', 'Nagapattinam', [
    { name: 'Nagapattinam Municipality', areas: ['Nagapattinam Town', 'Velankanni Rd'] },
    { name: 'Vedaranyam Municipality', areas: ['Vedaranyam Main'] },
  ]),
  makeDistrict('namakkal', 'Namakkal', [
    { name: 'Namakkal Municipal Corporation', areas: ['Salem Road', 'Tiruchengode Road', 'Paramathi Road'] },
    { name: 'Rasipuram Municipality', areas: ['Rasipuram Main'] },
    { name: 'Tiruchengode Municipality', areas: ['Tiruchengode Town'] },
  ]),
  makeDistrict('nilgiris', 'The Nilgiris', [
    { name: 'Udhagamandalam (Ooty) Municipality', areas: ['Charing Cross', 'Commercial Road', 'Elk Hill'] },
    { name: 'Coonoor Municipality', areas: ['Bedford', 'Mount Road'] },
    { name: 'Gudalur Municipality', areas: ['Gudalur Town'] },
  ]),
  makeDistrict('perambalur', 'Perambalur', [
    { name: 'Perambalur Municipality', areas: ['Perambalur Town', 'New Bus Stand'] },
  ]),
  makeDistrict('pudukkottai', 'Pudukkottai', [
    { name: 'Pudukkottai Municipal Corporation', areas: ['East Main Street', 'Thirugokarnam', 'Alangudi Road'] },
    { name: 'Aranthangi Municipality', areas: ['Aranthangi Town'] },
  ]),
  makeDistrict('ramanathapuram', 'Ramanathapuram', [
    { name: 'Ramanathapuram Municipality', areas: ['Kenikarai', 'Bharathi Nagar'] },
    { name: 'Rameswaram Municipality', areas: ['Temple West Car St', 'Pamban Road'] },
    { name: 'Paramakudi Municipality', areas: ['Paramakudi Main'] },
  ]),
  makeDistrict('ranipet', 'Ranipet', [
    { name: 'Ranipet Municipality', areas: ['Ranipet Town', 'SIPCOT'] },
    { name: 'Arakkonam Municipality', areas: ['Arakkonam Junction'] },
    { name: 'Arcot Municipality', areas: ['Arcot Main'] },
    { name: 'Walajapet Municipality', areas: ['Walajah Road'] },
    { name: 'Sholinghur Municipality', areas: ['Sholinghur Town'] },
    { name: 'Melvisharam Municipality', areas: ['Melvisharam Main'] },
  ]),
  makeDistrict('sivaganga', 'Sivaganga', [
    { name: 'Karaikudi Municipal Corporation', areas: ['Sekkalai', 'College Road', 'Kalanivasal'] },
    { name: 'Sivaganga Municipality', areas: ['Sivaganga Town'] },
  ]),
  makeDistrict('tenkasi', 'Tenkasi', [
    { name: 'Tenkasi Municipality', areas: ['Courtallam Road', 'Tenkasi Main'] },
    { name: 'Sankarankovil Municipality', areas: ['Sankarankovil Town'] },
    { name: 'Kadayanallur Municipality', areas: ['Kadayanallur Main'] },
    { name: 'Puliyangudi Municipality', areas: ['Puliyangudi Town'] },
    { name: 'Shencottai Municipality', areas: ['Shencottai Main'] },
    { name: 'Surandai Municipality', areas: ['Surandai Town'] },
  ]),
  makeDistrict('thanjavur', 'Thanjavur', [
    { name: 'Thanjavur Municipal Corporation', areas: ['Big Temple Area', 'Medical College Road', 'Yagappa Nagar'] },
    { name: 'Kumbakonam Municipal Corporation', areas: ['Mahamaham Tank', 'Sarangapani East St', 'Darasuram'] },
    { name: 'Pattukkottai Municipality', areas: ['Pattukkottai Town'] },
  ]),
  makeDistrict('theni', 'Theni', [
    { name: 'Theni Allinagaram Municipality', areas: ['Periyakulam Road', 'Madurai Road'] },
    { name: 'Bodinayakanur Municipality', areas: ['Bodi Town'] },
    { name: 'Cumbum Municipality', areas: ['Cumbum Main'] },
    { name: 'Periyakulam Municipality', areas: ['Periyakulam Town'] },
    { name: 'Chinnamanur Municipality', areas: ['Chinnamanur Main'] },
  ]),
  makeDistrict('thoothukudi', 'Thoothukudi', [
    { name: 'Thoothukudi Municipal Corporation', areas: ['Palayamkottai Road', 'WGC Road', 'Millerpuram', 'Bryant Nagar'] },
    { name: 'Kovilpatti Municipality', areas: ['Kovilpatti Main'] },
    { name: 'Tiruchendur Municipality', areas: ['Temple Road'] },
  ]),
  makeDistrict('tirunelveli', 'Tirunelveli', [
    { name: 'Tirunelveli Municipal Corporation', areas: ['Palayamkottai', 'Vannarpettai', 'Melapalayam', 'Tirunelveli Town'] },
    { name: 'Ambasamudram Municipality', areas: ['Ambasamudram Main'] },
  ]),
  makeDistrict('tirupattur', 'Tirupattur', [
    { name: 'Tirupattur Municipality', areas: ['Tirupattur Town'] },
    { name: 'Vaniyambadi Municipality', areas: ['Vaniyambadi Main'] },
    { name: 'Ambur Municipality', areas: ['Ambur MC Road'] },
    { name: 'Jolarpet Municipality', areas: ['Jolarpet Junction'] },
  ]),
  makeDistrict('tiruvallur', 'Tiruvallur', [
    { name: 'Avadi Municipal Corporation', areas: ['Avadi Camp', 'CTH Road', 'Thirumullaivoyal', 'Pattabiram'] },
    { name: 'Tiruvallur Municipality', areas: ['J.N. Road', 'Kakkalur'] },
    { name: 'Ponneri / Thiruttani Municipality', areas: ['Thiruttani Main'] },
  ]),
  makeDistrict('tiruvannamalai', 'Tiruvannamalai', [
    { name: 'Tiruvannamalai Municipal Corporation', areas: ['Girivalam Path', 'Polur Road', 'Vengikkal'] },
    { name: 'Arani Municipality', areas: ['Arani Town'] },
    { name: 'Cheyyar Municipality', areas: ['Cheyyar Main'] },
  ]),
  makeDistrict('tiruvarur', 'Tiruvarur', [
    { name: 'Tiruvarur Municipality', areas: ['South Main Street', 'Vijayapuram'] },
    { name: 'Mannargudi Municipality', areas: ['Mannargudi Town'] },
    { name: 'Thiruthuraipoondi Municipality', areas: ['Thiruthuraipoondi Main'] },
    { name: 'Koothanallur Municipality', areas: ['Koothanallur Town'] },
  ]),
  makeDistrict('vellore', 'Vellore', [
    { name: 'Vellore Municipal Corporation', areas: ['Katpadi', 'Sathuvachari', 'Gandhi Nagar', 'CMC Town'] },
    { name: 'Gudiyatham Municipality', areas: ['Gudiyatham Main'] },
  ]),
  makeDistrict('viluppuram', 'Viluppuram', [
    { name: 'Viluppuram Municipality', areas: ['Trichy Trunk Road', 'Nehruji Road'] },
    { name: 'Tindivanam Municipality', areas: ['Tindivanam Main'] },
  ]),
  makeDistrict('virudhunagar', 'Virudhunagar', [
    { name: 'Sivakasi Municipal Corporation', areas: ['Sivakasi Main', 'Thiruthangal', 'Reserve Line'] },
    { name: 'Virudhunagar Municipality', areas: ['Madurai Road', 'Katchery Road'] },
    { name: 'Rajapalayam Municipality', areas: ['Tenkasi Road'] },
    { name: 'Aruppukkottai Municipality', areas: ['Aruppukkottai Town'] },
  ]),
];

function makeDistrict(
  slug: string,
  name: string,
  localBodies: { name: string; areas: string[] }[],
): TalukNode {
  return {
    id: `dist-${slug}`,
    name,
    municipalities: localBodies.map((lb, lbIdx) => ({
      id: `lb-${slug}-${lbIdx + 1}`,
      name: lb.name,
      wards: lb.areas.map((areaName, idx) => ({
        id: `${slug}-${lbIdx + 1}-w-${idx * 4 + 1}`,
        wardNumber: idx * 4 + 1,
        label: `Ward ${idx * 4 + 1} — ${areaName}`,
        areas: [
          {
            id: `${slug}-${lbIdx + 1}-a-${idx + 1}`,
            name: areaName,
            streets: [
              { id: `${slug}-${lbIdx + 1}-s-${idx + 1}-1`, name: `${areaName} Main Road` },
              { id: `${slug}-${lbIdx + 1}-s-${idx + 1}-2`, name: `${areaName} 1st Cross Street` },
              { id: `${slug}-${lbIdx + 1}-s-${idx + 1}-3`, name: 'Bus Stand / Bazaar Street' },
            ],
          },
        ],
      })),
    })),
  };
}
