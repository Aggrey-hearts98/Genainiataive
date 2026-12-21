/* =====================================================================
   AANLABS — content data
   Plain JavaScript data used by search, the resource library, the
   partner map and the pipeline explorer. Edit freely; no build step.
   ===================================================================== */
window.AAN_DATA = {

  pillars: [
    {
      id: 'open-source', icon: 'code-xml', number: '01', label: 'Open-Source Innovation',
      short: 'Accessible software that puts genomic and public health intelligence in more hands.',
      points: ['Reproducible bioinformatics workflows', 'AI solutions and scientific platforms', 'Built for low- and middle-income settings']
    },
    {
      id: 'discovery', icon: 'dna', number: '02', label: 'Open Science & Discovery',
      short: 'Reproducible research into pathogen evolution, viral genomics and structural biology.',
      points: ['Pathogen genomics and evolution', 'Structural modelling of viral proteins', 'Open data from GISAID, NCBI and others']
    },
    {
      id: 'health-security', icon: 'shield-check', number: '03', label: 'Global Health Security & Preparedness',
      short: 'Turning genomic and epidemiological insight into evidence for preparedness and response.',
      points: ['Pandemic preparedness and biosecurity', 'Outbreak response analytics', 'Decision-ready public health evidence']
    },
    {
      id: 'training', icon: 'graduation-cap', number: '04', label: 'Training & Capacity Building',
      short: 'Practical training, mentorship and open learning in genomics, bioinformatics, AI and data science.',
      points: ['Workshops and fellowships', 'Mentorship and learning networks', 'Open educational resources']
    }
  ],

  people: [
    {
      slug: 'elekiah-anguko', name: 'Elekiah Anguko', role: 'Molecular virology, genomics & AI for infectious diseases',
      specialties: ['Molecular virology', 'Genomics', 'Deep learning'], keywords: 'RSV influenza KEMRI CGHR pathogen genomics bioinformatics Kenya'
    },
    {
      slug: 'aggrey-ongweso', name: 'Aggrey Ongweso', role: 'Data analytics, software development & digital health',
      specialties: ['Data analytics', 'Software engineering', 'Digital health'], keywords: 'R Stata Python FastAPI React PostgreSQL ODK REDCap dashboards surveillance AMR'
    },
    {
      slug: 'shahid-rowles-khalid', name: 'Shahid Rowles-Khalid', role: 'Computational virology, genomics & generative AI',
      specialties: ['Computational virology', 'Neural machine learning', 'Generative AI'], keywords: 'genomic science global public health United Nations GenAI'
    }
  ],

  /* Pipeline explorer: "From sample to decision" */
  pipeline: [
    {
      id: 'sample', icon: 'test-tube', label: 'Sample & metadata',
      title: 'Collect samples with the context that makes them useful.',
      text: 'Good genomic surveillance starts long before sequencing. Structured, quality-controlled metadata (who, where, when, clinical context) is captured alongside every sample using electronic data-capture tools.',
      tools: ['ODK / XLSForm', 'REDCap', 'KoBoToolbox', 'Data dictionaries']
    },
    {
      id: 'sequence', icon: 'scan-search', label: 'Sequencing',
      title: 'Read the genome of the pathogen.',
      text: 'Short- and long-read sequencing platforms turn nucleic acid into millions of reads. Run-level QC, barcode demultiplexing and secure data transfer keep raw data traceable and reproducible.',
      tools: ['Illumina', 'Oxford Nanopore', 'FASTQ', 'Run QC']
    },
    {
      id: 'assemble', icon: 'layers', label: 'QC & assembly',
      title: 'From raw reads to high-confidence genomes.',
      text: 'Reproducible, containerised workflows trim and filter reads, align them to a reference or assemble them de novo, call variants and build consensus genomes, with every parameter documented.',
      tools: ['Nextflow', 'nf-core', 'fastp', 'minimap2', 'iVar']
    },
    {
      id: 'phylo', icon: 'phylo', label: 'Phylogenetics',
      title: 'Place each genome in its evolutionary context.',
      text: 'Multiple sequence alignment and phylogenetic inference reveal lineages, introductions and transmission patterns. Phylogeography connects genetic change to place and time.',
      tools: ['MAFFT', 'IQ-TREE', 'Nextclade', 'Nextstrain']
    },
    {
      id: 'model', icon: 'brain-circuit', label: 'AI & modelling',
      title: 'Learn patterns that people alone would miss.',
      text: 'Machine learning and deep learning models combine genomic, epidemiological and environmental signals to characterise variants, model disease dynamics and support early warning.',
      tools: ['Python', 'PyTorch', 'scikit-learn', 'R']
    },
    {
      id: 'decide', icon: 'activity', label: 'Decision support',
      title: 'Deliver evidence people can act on.',
      text: 'Dashboards, APIs and concise briefs translate complex analysis into decision-ready information for public health teams, with uncertainty and limitations kept visible.',
      tools: ['Dashboards', 'REST APIs', 'Reports', 'Open data']
    }
  ],

  /* Partner and collaboration map. type: hub | partner | collab */
  places: [
    { name: 'Kisumu, Kenya', org: 'AANLABS team base · KEMRI–CGHR · LakeHub Foundation', lat: -0.09, lon: 34.77, type: 'hub' },
    { name: 'Seattle, USA', org: 'Gates Foundation', lat: 47.62, lon: -122.35, type: 'partner' },
    { name: 'Singapore', org: 'National University of Singapore (Saw Swee Hock School of Public Health)', lat: 1.29, lon: 103.78, type: 'partner' },
    { name: 'United Kingdom', org: 'ENVITROS.UK', lat: 52.2, lon: -1.6, type: 'partner' },
    { name: 'Edinburgh, UK', org: 'University of Edinburgh · RSV genomics and phylogeography', lat: 55.95, lon: -3.19, type: 'collab' },
    { name: 'Dakar, Senegal', org: 'Institut Pasteur de Dakar · respiratory virus evolution', lat: 14.69, lon: -17.45, type: 'collab' }
  ],

  resources: [
    { title: 'Nextflow', type: 'Workflows', icon: 'workflow', source: 'Seqera / Nextflow', description: 'Build portable, scalable and reproducible computational workflows across laptops, clusters and the cloud.', url: 'https://www.nextflow.io/docs/latest/', tag: 'Documentation' },
    { title: 'nf-core', type: 'Workflows', icon: 'git-fork', source: 'nf-core community', description: 'Community-curated, peer-reviewed bioinformatics pipelines with standardised, reproducible practices.', url: 'https://nf-co.re/', tag: 'Community pipelines' },
    { title: 'Galaxy', type: 'Workflows', icon: 'layers', source: 'Galaxy Project', description: 'Run accessible, reproducible bioinformatics analyses in a web browser, with no command line required.', url: 'https://usegalaxy.org/', tag: 'Web platform' },
    { title: 'Nextstrain', type: 'Genomic epidemiology', icon: 'phylo', source: 'Nextstrain', description: 'Open-source tools for real-time tracking of pathogen evolution and interactive phylogenetic visualisation.', url: 'https://nextstrain.org/', tag: 'Phylodynamics' },
    { title: 'Nextclade', type: 'Genomic epidemiology', icon: 'scan-search', source: 'Nextstrain', description: 'Clade assignment, mutation calling and sequence quality checks that run entirely in the browser.', url: 'https://clades.nextstrain.org/', tag: 'In-browser QC' },
    { title: 'IQ-TREE', type: 'Genomic epidemiology', icon: 'git-branch', source: 'IQ-TREE', description: 'Efficient maximum-likelihood phylogenetic inference with model selection and ultrafast bootstrap.', url: 'http://www.iqtree.org/', tag: 'Phylogenetics' },
    { title: 'NCBI Datasets', type: 'Data', icon: 'database', source: 'NCBI', description: 'Find and download genome sequences, annotations and metadata for your research.', url: 'https://www.ncbi.nlm.nih.gov/datasets/', tag: 'Open data' },
    { title: 'GISAID', type: 'Data', icon: 'globe', source: 'GISAID', description: 'Global data science initiative sharing influenza and coronavirus genomic data under its access agreement.', url: 'https://gisaid.org/', tag: 'Pathogen genomes', note: 'Access requires registration and agreement to GISAID terms.' },
    { title: 'European Nucleotide Archive', type: 'Data', icon: 'library', source: 'EMBL-EBI', description: 'A comprehensive open record of the world’s nucleotide sequencing information.', url: 'https://www.ebi.ac.uk/ena/browser/home', tag: 'Open data' },
    { title: 'AlphaFold Protein Structure Database', type: 'Data', icon: 'atom', source: 'EMBL-EBI / Google DeepMind', description: 'Open access to predicted protein structures for structural biology and protein modelling.', url: 'https://alphafold.ebi.ac.uk/', tag: 'Structural biology' },
    { title: 'Our World in Data: Health', type: 'Data', icon: 'chart-line', source: 'Our World in Data', description: 'Research, data and visualisations on global health and the challenges shaping our world.', url: 'https://ourworldindata.org/health-meta', tag: 'Data & visualisation' },
    { title: 'Biopython', type: 'Software', icon: 'code-xml', source: 'Biopython', description: 'Freely available Python tools for computational molecular biology and sequence analysis.', url: 'https://biopython.org/', tag: 'Python library' },
    { title: 'Bioconductor', type: 'Software', icon: 'sigma', source: 'Bioconductor', description: 'Open-source R packages for the analysis and comprehension of high-throughput genomic data.', url: 'https://www.bioconductor.org/', tag: 'R ecosystem' },
    { title: 'ODK', type: 'Software', icon: 'table-2', source: 'ODK', description: 'Open-source tools for collecting high-quality data offline in the field, from forms to analysis.', url: 'https://getodk.org/', tag: 'Data collection' },
    { title: 'Galaxy Training Network', type: 'Learning', icon: 'graduation-cap', source: 'Galaxy Project', description: 'Community-maintained, hands-on tutorials and learning pathways in bioinformatics.', url: 'https://training.galaxyproject.org/', tag: 'Practical tutorials' },
    { title: 'The Carpentries', type: 'Learning', icon: 'book-open', source: 'The Carpentries', description: 'Foundational coding and data skills taught through inclusive, community-led workshops.', url: 'https://carpentries.org/', tag: 'Foundational skills' },
    { title: 'EMBL-EBI Training', type: 'Learning', icon: 'dna', source: 'EMBL-EBI', description: 'On-demand courses on biological databases, analysis tools and bioinformatics.', url: 'https://www.ebi.ac.uk/training/', tag: 'On-demand courses' },
    { title: 'H3ABioNet', type: 'Learning', icon: 'network', source: 'H3ABioNet', description: 'Pan-African bioinformatics network supporting genomics research capacity across Africa.', url: 'https://www.h3abionet.org/', tag: 'African network' },
    { title: 'BioRender', type: 'Visualisation', icon: 'microscope', source: 'BioRender', description: 'Create professional scientific figures from a library of specialist life-science icons.', url: 'https://www.biorender.com/', tag: 'Scientific figures', note: 'Publication and web use requires an appropriate BioRender licence.' },
    { title: 'Storyset', type: 'Visualisation', icon: 'sparkles', source: 'Storyset by Freepik', description: 'Customisable, animatable illustrations for accessible science communication.', url: 'https://storyset.com/', tag: 'Illustrations', note: 'Free with attribution.' },
    { title: 'Health Icons', type: 'Visualisation', icon: 'heart-pulse', source: 'Resolve to Save Lives', description: 'Free, open-source (CC0) icons designed for public health projects.', url: 'https://healthicons.org/', tag: 'Icon set' }
  ],

  articles: [
    {
      slug: 'open-science', category: 'Open science', minutes: '4 min read',
      title: 'Good science grows when knowledge is shared.',
      excerpt: 'Why openness, reproducibility and equitable access sit at the heart of our approach.',
      image: 'assets/img/photos/researchers-review.jpg', imageAlt: 'Researchers reviewing documents together in a laboratory'
    },
    {
      slug: 'data-to-decisions', category: 'Research perspective', minutes: '3 min read',
      title: 'From complex data to clearer public health decisions.',
      excerpt: 'Connecting genomics, computational methods and the people who put evidence into practice.',
      image: 'assets/illustrations/data-analysis.svg', imageAlt: 'Illustration of a person analysing data dashboards', illo: true
    },
    {
      slug: 'building-capacity', category: 'Community & learning', minutes: '3 min read',
      title: 'The future of science is a community effort.',
      excerpt: 'Practical skills, open learning and the power of building scientific capacity together.',
      image: 'assets/img/photos/lab-bench-team.jpg', imageAlt: 'Three scientists working together at a laboratory bench'
    }
  ]
};
