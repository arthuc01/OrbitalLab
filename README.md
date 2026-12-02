# OrbitalLab

**Explore molecular orbitals, electronic structure and chemical reactivity interactively in your browser.**

[**Launch OrbitalLab →**](https://arthuc01.github.io/OrbitalLab/)

OrbitalLab is an interactive computational chemistry teaching and exploration tool. Enter a SMILES string or draw a molecule, generate a three-dimensional structure, calculate molecular orbitals and investigate the electronic origins of chemical reactivity. No installation or remote calculation server is required.

<p align="center">
  <img src="docs/images/formaldehyde-orbital.webp" alt="Three-dimensional signed molecular orbital surface on formaldehyde, with blue and amber lobes" width="440">
  <br><em>Formaldehyde: signed molecular orbital visualisation.</em>
</p>

## What can you do?

| Capability | Description |
| --- | --- |
| Molecular input | SMILES, chemical drawing, editable XYZ coordinates and teaching examples |
| 3D geometry | Automatic conformer generation with explicit hydrogens and optional MMFF94s minimisation |
| Quantum chemistry | Restricted Hartree–Fock (RHF) calculations, with WebAssembly acceleration where available |
| Orbital exploration | HOMO, LUMO, other occupied and virtual orbitals, orbital energies and frontier orbital gaps |
| Reactivity analysis | Frozen-orbital Fukui approximations, dual descriptor maps, atom-level donor/acceptor populations, Mulliken charges where available and approximate global descriptors |
| Hückel theory | A simplified π-electron model for supported conjugated molecules |
| External results | Import single-orbital Gaussian cube files from other quantum chemistry packages |
| Visualisation | Rotate and zoom, choose molecular and orbital representations, change transparency, isovalue, resolution and background, and export PNG images |

Calculations run locally in the browser. Internet access is needed to load the application and its external libraries.

## Quick start

1. Open [OrbitalLab](https://arthuc01.github.io/OrbitalLab/).
2. Select a teaching example or enter a SMILES string. Alternatively, choose **Draw molecule**.
3. Select a basis set. STO-3G is a good starting point for fast exploration.
4. Leave **Minimise geometry (MMFF94s)** enabled, or preview the 3D structure before calculating.
5. Select **Calculate orbitals**. Once the RHF calculation converges, select the HOMO, LUMO or another orbital.
6. Choose **Reactivity** above the viewer to explore donor and acceptor character. Expand **Atom-level and global descriptors** for numerical results.

The advanced controls allow manual XYZ input, charge selection and backend selection. Visualisation settings are grouped separately and collapse on mobile.

## Molecular orbitals and basis sets

OrbitalLab displays signed orbital amplitudes as three-dimensional isosurfaces. Blue and amber indicate opposite wavefunction phases, not positive and negative charge. Select an orbital to investigate its shape, nodes and energy; adjust the isosurface threshold to examine its spatial extent.

Available basis sets:

| Family | Options |
| --- | --- |
| Minimal | STO-3G, STO-6G |
| Split valence | 3-21G, 6-31G, 6-31G(d,p) |
| Correlation consistent | cc-pVDZ, cc-pVTZ, aug-cc-pVDZ |
| Karlsruhe | def2-SVP, def2-TZVP |

Use larger or polarised basis sets to explore how basis-set flexibility influences orbital shapes and energies. More extensive basis sets require additional computing time and memory.

## Reactivity analysis

<p align="center">
  <img src="docs/images/formaldehyde-dual.webp" alt="Formaldehyde dual descriptor with red electron acceptor and blue electron donor isosurfaces, captured on a mobile device" width="340">
  <br><em>Formaldehyde: dual descriptor map from an earlier mobile capture. Surface appearance is adjustable.</em>
</p>

Explore potential reactive regions using the existing RHF frontier orbitals, without another SCF calculation.

| Map | Interpretation |
| --- | --- |
| Electron donation, f⁻ | Approximate susceptibility to electron donation (nucleophilic character) |
| Electron acceptance, f⁺ | Approximate susceptibility to electron acceptance (electrophilic character) |
| Dual descriptor, Δf = f⁺ − f⁻ | Relative acceptor character (red) and donor character (blue) |

The frozen-orbital approximations are f⁻ ≈ |HOMO|² and f⁺ ≈ |LUMO|², with averaging over degenerate frontier subspaces. The dual descriptor is a difference of spatial densities, not an electrostatic potential or atomic charge. Both signs can occur near the same atom.

The expandable analysis includes atom-condensed frontier populations obtained by nearest-nucleus real-space partitioning, optional atom labels and orbital-energy estimates of global hardness and electrophilicity. Density normalisation diagnostics help identify unreliable grids. Reactivity surfaces are transparent by default, with adjustable opacity.

These descriptors support qualitative chemical reasoning; they do not predict reaction rates, products or mechanisms by themselves.

## Molecules to explore

| Molecule | SMILES | Teaching question |
| --- | --- | --- |
| Formaldehyde | `C=O` | Where are its electron donor and acceptor regions? |
| Ethene | `C=C` | How do bonding π and antibonding π* orbitals differ? |
| Butadiene | `C=CC=C` | How does conjugation influence orbital energies and nodes? |
| Benzene | `c1ccccc1` | What is the relationship between aromaticity and orbital degeneracy? |
| Acrolein | `C=CC=O` | How can conjugation influence susceptibility to nucleophilic addition? |
| Pyridine | `n1ccccc1` | Where is the nitrogen lone pair? |
| Pyrrole | `c1cc[nH]c1` | How does a lone pair contribute to aromaticity? |
| Aspirin | `CC(=O)Oc1ccccc1C(=O)O` | How do different functional groups influence frontier orbitals? |

## Scientific scope

- Live RHF supports closed-shell, even-electron molecules containing elements H–Ne, up to 60 atoms including hydrogens and 160 Cartesian basis functions. Basis coverage varies, and calculations above 80 basis functions prompt a resource warning.
- MMFF94s minimisation is force-field geometry preparation, not RHF geometry optimisation. Displayed bond orders come from input connectivity where available; otherwise they are inferred from distances.
- Hückel mode is an illustrative π-only model, not a full ab initio wavefunction. Cube import accepts a single signed orbital in the supported Bohr-coordinate format.
- Frozen-orbital Fukui approximations omit orbital relaxation, solvent and reaction barriers. Virtual RHF orbital energies should not be treated as reliable electron affinities, and orbital gaps are not excitation energies.
- OrbitalLab is an educational and exploratory tool. Independent numerical and browser validation remains incomplete, particularly for higher-angular-momentum basis functions.

## Underlying software and acknowledgements

OrbitalLab builds on [GANSU Lite](https://github.com/Yasuaki-Ito/GANSU-Lite) for electronic structure calculations, [OpenChemLib JS](https://github.com/cheminfo/openchemlib-js) for chemical structures and conformers, [JSME](https://jsme-editor.github.io/) for drawing, [3Dmol.js](https://3dmol.org/) for interactive rendering and [Basis Set Exchange](https://www.basissetexchange.org/) for basis data.

GANSU Lite is vendored from [the pinned upstream revision](https://github.com/Yasuaki-Ito/GANSU-Lite/tree/58237bc616e9795f393b3d5272805ecef6d377ad); its [licence](vendor/GANSU-LICENSE.txt) is included.

For local use, serve the repository with `python -m http.server 8000` and open `http://localhost:8000`.

---

[**Launch OrbitalLab**](https://arthuc01.github.io/OrbitalLab/) · [Source code and issues](https://github.com/arthuc01/OrbitalLab)
