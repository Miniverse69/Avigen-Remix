
/**
 * TetasQ Database Schema - SQL Definition
 * Fokus: Offline-first, Integrity, & Fast Lookups
 */

export const DATABASE_SCHEMA = {
  version: 1,
  tables: {
    species: `
      CREATE TABLE species (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        hatch_period INTEGER DEFAULT 14,
        image_url TEXT
      );
    `,
    birds: `
      CREATE TABLE birds (
        id TEXT PRIMARY KEY,
        species_id TEXT NOT NULL,
        ring_id TEXT UNIQUE,
        name TEXT,
        gender TEXT CHECK(gender IN ('Jantan', 'Betina', 'Unknown')),
        birth_date DATE,
        father_id TEXT,
        mother_id TEXT,
        status TEXT DEFAULT 'Aktif',
        image_url TEXT,
        notes TEXT,
        FOREIGN KEY(species_id) REFERENCES species(id),
        FOREIGN KEY(father_id) REFERENCES birds(id),
        FOREIGN KEY(mother_id) REFERENCES birds(id)
      );
    `,
    cages: `
      CREATE TABLE cages (
        id TEXT PRIMARY KEY,
        code TEXT UNIQUE NOT NULL,
        name TEXT,
        type TEXT DEFAULT 'Ternak',
        current_male_id TEXT,
        current_female_id TEXT,
        FOREIGN KEY(current_male_id) REFERENCES birds(id),
        FOREIGN KEY(current_female_id) REFERENCES birds(id)
      );
    `,
    breeding_cycles: `
      CREATE TABLE breeding_cycles (
        id TEXT PRIMARY KEY,
        cage_id TEXT NOT NULL,
        male_id TEXT NOT NULL,
        female_id TEXT NOT NULL,
        start_date DATE NOT NULL,
        status TEXT DEFAULT 'Bertelur',
        total_eggs INTEGER DEFAULT 0,
        total_hatches INTEGER DEFAULT 0,
        FOREIGN KEY(cage_id) REFERENCES cages(id),
        FOREIGN KEY(male_id) REFERENCES birds(id),
        FOREIGN KEY(female_id) REFERENCES birds(id)
      );
    `,
    eggs: `
      CREATE TABLE eggs (
        id TEXT PRIMARY KEY,
        cycle_id TEXT NOT NULL,
        egg_number INTEGER NOT NULL,
        lay_date DATE NOT NULL,
        expected_hatch_date DATE NOT NULL,
        actual_hatch_date DATE,
        status TEXT DEFAULT 'Isi',
        FOREIGN KEY(cycle_id) REFERENCES breeding_cycles(id)
      );
    `,
    media: `
      CREATE TABLE media (
        id TEXT PRIMARY KEY,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        file_path TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `
  },
  indices: [
    "CREATE INDEX idx_birds_species ON birds(species_id);",
    "CREATE INDEX idx_cycles_cage ON breeding_cycles(cage_id);",
    "CREATE INDEX idx_eggs_cycle ON eggs(cycle_id);",
    "CREATE INDEX idx_birds_ring ON birds(ring_id);"
  ]
};
