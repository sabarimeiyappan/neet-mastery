import type { NEETSubject } from '../types/neet';

export const SUBJECTS: NEETSubject[] = ['Botany', 'Zoology', 'Physics', 'Chemistry'];

export const subjectEmoji = (s: NEETSubject): string =>
  s === 'Botany' ? '🌿' : s === 'Zoology' ? '🧬' : s === 'Physics' ? '⚡' : '🧪';

/**
 * NOTE: Zoology Class 12 previously repeated three chapters that already live
 * under Botany ("Biotechnology and its Applications", "Organisms and Populations",
 * "Biodiversity and Conservation"). They were removed so each chapter appears once.
 */
export const COMPLETE_NCERT_SYLLABUS: Record<NEETSubject, { class11: string[]; class12: string[] }> = {
  Physics: {
    class11: [
      'Units and Measurements', 'Motion in a Straight Line', 'Motion in a Plane', 'Laws of Motion',
      'Work, Energy and Power', 'System of Particles and Rotational Motion', 'Gravitation',
      'Mechanical Properties of Solids', 'Mechanical Properties of Fluids', 'Thermal Properties of Matter',
      'Thermodynamics', 'Kinetic Theory', 'Oscillations', 'Waves',
    ],
    class12: [
      'Electric Charges and Fields', 'Electrostatic Potential and Capacitance', 'Current Electricity',
      'Moving Charges and Magnetism', 'Magnetism and Matter', 'Electromagnetic Induction',
      'Alternating Current', 'Electromagnetic Waves', 'Ray Optics and Optical Instruments',
      'Wave Optics', 'Dual Nature of Radiation and Matter', 'Atoms', 'Nuclei',
      'Semiconductor Electronics: Materials, Devices and Simple Circuits',
    ],
  },
  Chemistry: {
    class11: [
      'Some Basic Concepts of Chemistry', 'Structure of Atom', 'Classification of Elements and Periodicity in Properties',
      'Chemical Bonding and Molecular Structure', 'Thermodynamics', 'Equilibrium', 'Redox Reactions',
      'Organic Chemistry: Some Basic Principles and Techniques', 'Hydrocarbons',
    ],
    class12: [
      'Solutions', 'Electrochemistry', 'Chemical Kinetics', 'd- and f-Block Elements',
      'Coordination Compounds', 'Haloalkanes and Haloarenes', 'Alcohols, Phenols and Ethers',
      'Aldehydes, Ketones and Carboxylic Acids', 'Amines', 'Biomolecules',
    ],
  },
  Botany: {
    class11: [
      'The Living World', 'Biological Classification', 'Plant Kingdom', 'Morphology of Flowering Plants',
      'Anatomy of Flowering Plants', 'Cell: The Unit of Life', 'Cell Cycle and Cell Division',
      'Photosynthesis in Higher Plants', 'Respiration in Plants', 'Plant Growth and Development',
    ],
    class12: [
      'Sexual Reproduction in Flowering Plants', 'Principles of Inheritance and Variation',
      'Molecular Basis of Inheritance', 'Microbes in Human Welfare', 'Biotechnology: Principles and Processes',
      'Biotechnology and its Applications', 'Organisms and Populations', 'Ecosystem',
      'Biodiversity and Conservation',
    ],
  },
  Zoology: {
    class11: [
      'Animal Kingdom', 'Structural Organisation in Animals', 'Biomolecules',
      'Breathing and Exchange of Gases', 'Body Fluids and Circulation', 'Excretory Products and their Elimination',
      'Locomotion and Movement', 'Neural Control and Coordination', 'Chemical Coordination and Integration',
    ],
    class12: ['Human Reproduction', 'Reproductive Health', 'Evolution', 'Human Health and Disease'],
  },
};
