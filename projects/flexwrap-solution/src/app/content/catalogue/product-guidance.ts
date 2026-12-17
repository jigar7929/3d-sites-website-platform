interface ProductGuidance {
  readonly overview: string;
  readonly categoryApplications: readonly string[];
  readonly quotePrompt: string;
}

export const productGuidance: Readonly<Record<string, ProductGuidance>> = {
  'sp-transparent': {
    overview:
      'Transparent Surface Protection Film is the clear option in the protective film range. It is a starting point for inquiries where the surface underneath needs to remain visible during handling.',
    categoryApplications: ['Acrylic Sheet', 'Plastic Sheet'],
    quotePrompt:
      'Tell us which surface needs to stay visible, how it will be handled and when the film must be removed.',
  },
  'sp-blue': {
    overview:
      'Blue Surface Protection Film is a coloured option for discussing temporary surface protection where a visible film layer matters to your process.',
    categoryApplications: ['Stainless Steel Sheet & Coil', 'Aluminium Sheet & Profile'],
    quotePrompt:
      'Include the sheet or profile material, its finish and the stages where you need protection.',
  },
  'sp-black-white': {
    overview:
      'Black & White Surface Protection Film is the two-colour option in the range. Describe how you want the covered surface to look during storage, processing or transport.',
    categoryApplications: ['Aluminium Sheet & Profile', 'Roofing Sheet'],
    quotePrompt:
      'Share the surface finish, which face needs protection and how long the film should remain in place.',
  },
  'sp-printed': {
    overview:
      'Printed Surface Protection Film is the option to discuss when you want a printed protective layer. The material you are protecting and the print requirement both shape the quotation.',
    categoryApplications: ['Plastic Sheet', 'High Pressure Laminate'],
    quotePrompt: 'Describe the substrate, the markings you need and the planned removal stage.',
  },
  'stretch-hand': {
    overview:
      'Hand Stretch Film is the option for inquiries involving manual wrapping. Start with the size and shape of what your team wraps and how the load moves after packing.',
    categoryApplications: ['Pallet Wrapping', 'Carton Bundling'],
    quotePrompt: 'Share the load dimensions, your hand-wrapping method and the volume you need.',
  },
  'stretch-machine': {
    overview:
      'Machine Stretch Film is the range option for machine wrapping. Your wrapping equipment and load format are useful starting points when discussing compatibility.',
    categoryApplications: ['Pallet Wrapping', 'Industrial Packaging'],
    quotePrompt:
      'Include the wrapping machine model, roll format it accepts and your typical pallet load.',
  },
  'stretch-mini': {
    overview:
      'Mini Stretch Film is the compact roll option. It is a useful starting point for inquiries about grouping smaller items or wrapping a specific part of a pack.',
    categoryApplications: ['Carton Bundling', 'Warehouse Storage'],
    quotePrompt: 'Tell us the bundle dimensions and how you intend to apply the film.',
  },
  'stretch-jumbo': {
    overview:
      'Jumbo Stretch Film is the large roll format in the range. Start with how you plan to use the roll and the format your handling or converting process requires.',
    categoryApplications: ['Industrial Packaging', 'Export Packaging'],
    quotePrompt: 'Share the roll format, intended use and quantity required.',
  },
  'stretch-black': {
    overview:
      'Black Stretch Film is the dark-coloured option. It gives you a distinct starting point when wrap colour matters to the way you identify or present packed goods.',
    categoryApplications: ['Warehouse Storage', 'Logistics and Transportation'],
    quotePrompt: 'Describe your load, wrapping method and any visibility or coverage requirements.',
  },
  'stretch-transparent': {
    overview:
      'Transparent Stretch Film is the clear option to discuss when you want packed goods or labels to remain visible through the wrap.',
    categoryApplications: ['Warehouse Storage', 'Logistics and Transportation'],
    quotePrompt:
      'Tell us what needs to remain visible and whether the film will be applied by hand or machine.',
  },
  'tape-transparent': {
    overview:
      'Transparent BOPP Tape is the clear tape option for inquiries where the carton surface or markings need to remain visible after sealing.',
    categoryApplications: ['Carton Sealing', 'E-commerce Packaging'],
    quotePrompt:
      'Share the carton surface, where the carton will travel and the dimensions you need.',
  },
  'tape-brown': {
    overview:
      'Brown BOPP Tape is the brown sealing option in the range. It gives buyers a starting point when the seal colour is part of the desired carton finish.',
    categoryApplications: ['Carton Sealing', 'Warehouse Packaging'],
    quotePrompt:
      'Include the carton material, required roll dimensions and the handling conditions after sealing.',
  },
  'tape-white': {
    overview:
      'White BOPP Tape is the white sealing option. Use the inquiry to describe the appearance you want and the carton or packaging surface it will be used on.',
    categoryApplications: ['Carton Sealing', 'Industrial Packaging'],
    quotePrompt: 'Share the required finish, carton surface and application method.',
  },
  'tape-colored': {
    overview:
      'Colored BOPP Tape is the option to discuss when seal colour forms part of your packaging or identification process. Tell us how teams should distinguish cartons during sorting or dispatch.',
    categoryApplications: ['Warehouse Packaging', 'Shipping and Transportation'],
    quotePrompt:
      'Tell us the colour you need, its role in your packaging process and the carton material.',
  },
  'tape-printed': {
    overview:
      'Printed BOPP Tape is the option for buyers who want print on the tape used to seal their packages. The intended print and sealing conditions are both relevant to the inquiry.',
    categoryApplications: ['Carton Sealing', 'E-commerce Packaging'],
    quotePrompt:
      'Describe the artwork or repeated marking, the carton material and your estimated quantity.',
  },
  'tape-jumbo': {
    overview:
      'Jumbo BOPP Rolls are the large roll format in the tape range. Begin with the roll dimensions and the purpose you need the roll to serve.',
    categoryApplications: ['Industrial Packaging', 'Warehouse Packaging'],
    quotePrompt:
      'Share the required master-roll format, core and intended converting or packaging process.',
  },
};

export const categoryCues: Readonly<Record<string, string>> = {
  'surface-protection-film':
    'Protect sensitive sheets, panels and profiles through handling, storage and transportation.',
  'stretch-film': 'Wrap pallets, bundle cartons and stabilize goods for storage and transport.',
  'shrink-film':
    'Use controlled heat to form a packaging layer around multipacks and other bundles.',
  'bopp-self-adhesive-tape':
    'Seal cartons and discuss colour, print and adhesive options for your packaging process.',
};

export const categorySelection: Readonly<Record<string, string>> = {
  'surface-protection-film':
    'Choose a film appearance and discuss customized adhesion for the surface finish, handling conditions and removal stage.',
  'stretch-film':
    'Start with your wrapping method and load. Hand and machine films are listed alongside mini and jumbo formats and black and transparent options.',
  'shrink-film':
    'Describe the bundle size, the heat-shrink process and the packing requirements before discussing a film grade.',
  'bopp-self-adhesive-tape':
    'Start with the carton material, application method and desired appearance. Ask about adhesive, dimensions and printing for your application.',
};
