import { archiveReplacedDayList } from './dayListArchive.ts'
import { INSTRUMENTS } from './instruments.ts'
import { chartMeta } from './meta.ts'
import { OWNER_ID } from './schema.ts'
import { serviceListTitle } from './serviceListTitle.ts'
import type { Sql } from './sql.ts'

const META_KEY = 'saturday_list_2026_12_05'
const SERVICE_DATE = '2026-12-05'
const LIST_ID = 'servicio-6'

// Cifras en el tono de la fuente. semitones lleva cada una al tono del servicio.
const SONGS: { id: string; sourceText: string; semitones: number }[] = [
  { id: "charts/Vivo Estás - Hillsong Young & Free", semitones: 5, sourceText: "{title: Vivo Estás}\n{artist: Hillsong Young & Free}\n{composer: Aodhan King, Alexander Pappas}\n{key: D}\n{bpm: 132}\n{source: https://sendasdeamoryfe.com/musica/vivo-estas/}\n{source: https://www.cifraclub.com/hillsong-young-e-free/vivo-estas/}\n\n{comment: Alive en español. Cifra de Sendas, tonalidad D (la grabación original está en E). Cifra Club trae otra en Bm, con F#m en el verso.}\n\n{start_of_intro}\n[Bm]   [D]   [G]   [G]   [Bm]   [A]\n[Bm]   [D]   [G]   [G]   [Bm]   [A]\n{end_of_intro}\n\n{start_of_verse}\n[Bm]   [D]   [G]\nRoto estaba mi corazón\n[G]   [Bm]   [A]\nPero tu mano me rescató\n[Bm]   [D]   [G]\nDel polvo yo volví a nacer\n[G]   [Bm]   [A]\nLa salvación en ti encontré\n{end_of_verse}\n\n{start_of_verse}\n[Bm]   [D]   [G]\nTu amor no puedo expresar\n[G]   [Bm]   [A]\nTe seguiré por la eternidad\n[Bm]   [D]   [G]\nEn tu gracia caminaré\n[G]   [Bm]   [A]\nEn libertad siempre viviré\n{end_of_verse}\n\n{start_of_prechorus}\n[Bm]   [D/F#]   [G]\nEn ti, en ti, en ti, soy libre\n[G]   [Bm]   [A]\nSé exaltado, sé exaltado\n[Bm]   [D/F#]   [G]\nTu amor, tu amor, tu amor no se acaba\n[G]   [Bm]   [A]\nOh oh oh\n{end_of_prechorus}\n\n{start_of_chorus}\n[Bm]   [D]   [G]\nTú vivo estás en mí\n[G]   [Bm]   [A]\nNo hay nadie en tu lugar\n[Bm]   [D]   [G]\nTe necesito Dios\n[G]   [Bm]   [A]\nEres mi libertad\n{end_of_chorus}\n\n{start_of_interlude}\n[Bm]   [A]   [G]   [G]   [Bm]   [A]\n[Bm]   [A]   [G]   [G]   [Bm]   [A]\n{end_of_interlude}\n\n{start_of_verse}\n[Bm]   [D]   [G]\nAl pasar por la oscuridad\n[G]   [Bm]   [A]\nSu luz siempre me guiará\n[Bm]   [D]   [G]\nMis cadenas Jesús rompió\n[G]   [Bm]   [A]\nCon su mano me rescató\n{end_of_verse}\n\n{start_of_verse}\n[Bm]   [D]   [G]\nEste mundo terminará\n[G]   [Bm]   [A]\nYo seguiré hasta el final\n[Bm]   [D]   [G]\nHaz en mí Dios tu voluntad\n[G]   [Bm]   [A]\nVenga tu reino a este lugar\n{end_of_verse}\n\n{start_of_prechorus}\n[Bm]   [D/F#]   [G]\nEn ti, en ti, en ti, soy libre\n[G]   [Bm]   [A]\nSé exaltado, sé exaltado\n[Bm]   [D/F#]   [G]\nTu amor, tu amor, tu amor no se acaba\n[G]   [Bm]   [A]\nOh oh oh\n{end_of_prechorus}\n\n{start_of_chorus}\n[Bm]   [D]   [G]\nTú vivo estás en mí\n[G]   [Bm]   [A]\nNo hay nadie en tu lugar\n[Bm]   [D]   [G]\nTe necesito Dios\n[G]   [Bm]   [A]\nEres mi libertad\n{end_of_chorus}\n\n{start_of_interlude}\n[Bm]   [A]   [G]   [G]   [Bm]   [A]\n[Bm]   [A]   [G]   [G]   [Bm]   [A]\n{end_of_interlude}\n\n{start_of_prechorus}\n[Bm]   [D/F#]   [G]\nEn ti, en ti, en ti, soy libre\n[G]   [Bm]   [A]\nSé exaltado, sé exaltado\n{end_of_prechorus}\n\n{start_of_chorus}\n[Bm]   [D]   [G]\nTú vivo estás en mí\n[G]   [Bm]   [A]\nNo hay nadie en tu lugar\n[Bm]   [D]   [G]\nTe necesito Dios\n[G]   [Bm]   [A]\nEres mi libertad\n[Bm]   [D]   [G]\nTú vivo estás en mí\n[G]   [Bm]   [A]\nNo hay nadie en tu lugar\n[Bm]   [D]   [G]\nTe necesito Dios\n[G]   [Bm]   [A]\nEres mi libertad\n{end_of_chorus}\n\n{start_of_outro}\n[Bm]   [D]   [G]   [G]   [Bm]   [A]   [D]\n{end_of_outro}\n" },
  { id: "charts/Soberano - Hillsong UNITED", semitones: -2, sourceText: "{title: Soberano}\n{artist: Hillsong UNITED}\n{composer: Mia Fieldes}\n{key: C}\n{duration_ms: 330000}\n{source: https://acordes.lacuerda.net/hillsong_united/soberano.shtml}\n{source: https://www.cifraclub.com/hillsong-united/soberano/}\n{source: https://www.youtube.com/watch?v=i1zY0zm1jDE | YouTube}\n\n{comment: Unidos Permanecemos (2006). Cifra en C de LaCuerda.}\n\n{start_of_verse}\n[C]   [Csus4]   [Am]\nManos que\n[F/A]   [Am9]\nFueron clavadas por mí\n[C]   [Csus4]   [Am]\nHeridas que\n[F/A]   [Am9]\nHablan de tu inmenso amor\n{end_of_verse}\n\n{start_of_prechorus}\n[Dm]   [F]   [C]   [G]   [Dm]\nPor eso te llamo mi Cristo\n[F]\nPor eso te canto\n{end_of_prechorus}\n\n{start_of_chorus}\n[G]   [Dm]\nDios del universo\n[F]\nSalvador eterno\n[C]   [G]\nRey de toda la creación\n[Dm]\nRedentor divino\n[F]\nDios a ti me rindo\n[C]\nGloria te doy\n{end_of_chorus}\n\n{start_of_verse}\n[C]   [Csus4]   [Am]\nSanto Dios\n[F/A]   [Am9]\nTu plan soberano es\n[C]   [Csus4]   [Am]\nAl enviar\n[F/A]   [Am9]\nTu hijo a la humanidad\n{end_of_verse}\n\n{start_of_prechorus}\n[Dm]   [F]   [C]   [G]   [Dm]\nPor eso te llamo mi Cristo\n[F]\nPor eso te canto\n{end_of_prechorus}\n\n{start_of_chorus}\n[G]   [Dm]\nDios del universo\n[F]\nSalvador eterno\n[C]   [G]\nRey de toda la creación\n[Dm]\nRedentor divino\n[F]\nDios a ti me rindo\n[C]\nGloria te doy\n{end_of_chorus}\n\n{start_of_bridge}\n[G]   [Dm]   [F]   [C]\nSanto, Santo, Santo Dios\n[G]   [Dm]   [F]   [C]\nSanto, Santo, Santo Dios\n{end_of_bridge}\n\n{start_of_verse}\n[C]   [Csus4]   [Am]\nManos que\n[F/A]   [Am9]\nSe entregaron por amor\n[C]   [Csus4]   [Am]\nLo que soy\n[F/A]   [Am9]\nSiempre te daré Señor\n{end_of_verse}\n\n{start_of_prechorus}\n[Dm]   [F]   [C]   [G]   [Dm]\nPor eso te llamo mi Cristo\n[F]\nPor eso te canto\n{end_of_prechorus}\n\n{start_of_chorus}\n[G]   [Dm]\nDios del universo\n[F]\nSalvador eterno\n[C]   [G]\nRey de toda la creación\n[Dm]\nRedentor divino\n[F]\nDios a ti me rindo\n[C]\nGloria te doy\n[G]   [Dm]\nDios del universo\n[F]\nSalvador eterno\n[C]   [G]\nRey de toda la creación\n[Dm]\nRedentor divino\n[F]\nDios a ti me rindo\n[C]\nGloria te doy\n{end_of_chorus}\n\n{start_of_bridge}\n[G]   [Dm]   [F]   [C]\nSanto, Santo, Santo Dios\n[G]   [Dm]   [F]   [C]\nSanto, Santo, Santo Dios\n{end_of_bridge}\n" },
  { id: "charts/A Ti Me Rindo - Hillsong Worship", semitones: 5, sourceText: "{title: A Ti Me Rindo}\n{artist: Hillsong Worship}\n{composer: Matt Crocker}\n{key: F}\n{bpm: 77}\n{source: https://www.e-chords.com/chords/hillsong-worship/a-ti-me-rindo}\n{source: https://www.worshiptogether.com/es/canciones/a-ti-me-rindo-hillsong-worship/}\n{source: https://www.youtube.com/watch?v=YPs-akTj_P0 | YouTube}\n\n{comment: I Surrender. Tono original F. La cifra empieza en Dm, el vi. Worship Together la marca en F.}\n\n{start_of_intro}\n[Dm]   [F]   [C]   [Bb]\n{end_of_intro}\n\n{start_of_verse}\n[Dm]                 [F]\nAnte ti postrado estoy aquí\n             [C]\nTe rindo mi ser\n             [Bb]\nTe rindo mi ser\n{end_of_verse}\n\n{start_of_verse}\n[Dm]                [F]\nCon tu amor atráeme Señor\n             [C]\nVengo a tus pies\n             [Bb]\nVengo a tus pies\n         [Dm]\nA ti me rindo\n{end_of_verse}\n\n{start_of_verse}\n[Dm]                   [F]\nLléname, de gracia inúndame\n          [C]\nSacia mi sed\n          [Bb]\nSacia mi sed\n{end_of_verse}\n\n{start_of_verse}\n[Dm]                 [F]\nMi corazón levanta un clamor\n         [C]\nHáblame Dios\n         [Bb]\nHáblame Dios\n{end_of_verse}\n\n{start_of_chorus}\n[Dm]                      [F]\nA ti me rindo, a ti me rindo\n           [Gm]\nTe quiero conocer\n           [Bb]\nMás de ti conocer\n[Dm]                      [F]\nA ti me rindo, a ti me rindo\n           [Gm]\nTe quiero conocer\n           [Bb]\nMás de ti conocer\n{end_of_chorus}\n\n{start_of_bridge}\n         [Bb]     [F]            [Dm]       [C]\nCon tu aliento Dios sopla en mi interior\n         [Gm]           [Bb]    [C]\nCumple Señor tu voluntad en mí\n         [Bb]     [F]       [Dm]       [C]\nCon tu gran poder muévete en mi ser\n         [Gm]           [Bb]    [C]\nCumple Señor tu voluntad en mí\n         [Bb]     [F]            [Dm]       [C]\nCon tu aliento Dios sopla en mi interior\n         [Gm]           [Bb]    [C]\nCumple Señor tu voluntad en mí\n         [Bb]     [F]       [Dm]       [C]\nCon tu gran poder muévete en mi ser\n         [Gm]           [Bb]    [C]\nCumple Señor tu voluntad en mí\n{end_of_bridge}\n\n{start_of_solo}\n[Gm]   [F]   [Dm]   [C]\n[Gm]   [F]   [Dm]   [C]\n{end_of_solo}\n\n{start_of_bridge}\n         [Bb]     [F]            [Dm]       [C]\nCon tu aliento Dios sopla en mi interior\n         [Gm]           [Bb]    [C]\nCumple Señor tu voluntad en mí\n         [Bb]     [F]       [Dm]       [C]\nCon tu gran poder muévete en mi ser\n         [Gm]           [Bb]    [C]\nCumple Señor tu voluntad en mí\n         [Gm]           [Bb]    [C]\nCumple Señor tu voluntad en mí\n{end_of_bridge}\n\n{start_of_chorus}\n         [Dm]             [F]\nA ti me rindo, a ti me rindo\n           [Gm]\nTe quiero conocer\n           [Bb]\nMás de ti conocer\n         [Dm]             [F]\nA ti me rindo, a ti me rindo\n           [Gm]\nTe quiero conocer\n           [Bb]\nMás de ti conocer\n{end_of_chorus}\n" },
  { id: "charts/Sólo Cristo - Hillsong UNITED", semitones: -1, sourceText: "{title: Sólo Cristo}\n{artist: Hillsong UNITED}\n{composer: Brooke Fraser}\n{key: B}\n{source: https://www.cifraclub.com/hillsong-united/solo-cristo/}\n\n{comment: None But Jesus en español, álbum Unidos Permanecemos. Cifra en B de Cifra Club. No es Solo Cristo (Only Jesus) de El Gran YO SOY (2026).}\n\n{start_of_verse}\n[B]   [E]   [C#m7]   [F#]\nEn reposo, en silencio sé que tú eres Señor\n[B]   [E]   [C#m7]   [F#]\nAl estar en tu presencia sé que hay restauración\n{end_of_verse}\n\n{start_of_prechorus}\n[C#m]   [F#]   [B]   [E]   [B]   [F#]\nAl oír tu dulce voz\n[C#m]   [F#]   [B]   [E]   [B]   [F#]\nTe seguiré mi rey, mi Dios\n{end_of_prechorus}\n\n{start_of_chorus}\n[G#m]   [E]   [B]   [F#]   [C#m]\nNo hay nadie como tú, sólo Cristo\n[G#m]   [E]   [B]   [F#]   [C#m]\nMoriste por mí en la cruz, viviré para alabar\n{end_of_chorus}\n\n{start_of_verse}\n[B]   [E]   [C#m]\nEn el caos, en tormenta sé que\n[F#]\nSigues siendo Dios\n[B]   [E]   [C#m]\nCuando siento que soy débil me das\n[F#]\nLa gracia para seguir\n{end_of_verse}\n\n{start_of_prechorus}\n[C#m]   [F#]   [B]   [E]   [B]   [F#]\nAl oír tu dulce voz\n[C#m]   [F#]   [B]   [E]   [B]   [F#]\nCantaré esta canción\n{end_of_prechorus}\n\n{start_of_chorus}\n[G#m]   [E]   [B]   [F#]   [C#m]\nNo hay nadie como tú, sólo Cristo\n[G#m]   [E]   [B]   [F#]   [C#m]\nMoriste por mí en la cruz, viviré para alabar\n{end_of_chorus}\n\n{start_of_interlude}\n[G#m]   [E]   [F#]   [B]\n{end_of_interlude}\n\n{start_of_bridge}\n[G#m]   [E]   [B]   [F#]\nMi deleite está en ti\n[C#m7]   [G#m]\nMi corazón, toda mi fe\n[E]   [B]   [F#]   [C#m7]\nMi deleite está en ti, por siempre\n{end_of_bridge}\n\n{start_of_chorus}\n[G#m]   [E]   [B]   [F#]   [C#m]\nNo hay nadie como tú, sólo Cristo\n[G#m]   [E]   [B]   [F#]   [C#m]\nMoriste por mí en la cruz, viviré para alabar\n{end_of_chorus}\n" },
]

async function upsertCatalogSong(sql: Sql, song: { id: string; sourceText: string }): Promise<void> {
  const meta = chartMeta(song.sourceText, song.id)
  const now = new Date().toISOString()
  const existing = await sql.get<{ id: string; catalog_source: string }>(
    `SELECT id, catalog_source FROM songs WHERE id = ?`,
    [song.id],
  )
  if (existing?.catalog_source === song.sourceText) return
  if (!existing) {
    await sql.run(
      `INSERT INTO songs (
        id, title, artist, composer, key_name, source, lyrics_text, origin, catalog_id,
        owner_id, creator_id, shared, hidden, catalog_source, bpm, duration_ms, audio_url, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'catalog', NULL, ?, ?, 0, 0, ?, ?, ?, '', ?, ?)`,
      [
        song.id, meta.title, meta.artist, meta.composer, meta.key, meta.source, meta.lyrics,
        OWNER_ID, OWNER_ID, song.sourceText, meta.bpm, meta.durationMs, now, now,
      ],
    )
  } else {
    await sql.run(
      `UPDATE songs SET title = ?, artist = ?, composer = ?, key_name = ?, source = ?, lyrics_text = ?,
        catalog_source = ?, bpm = ?, duration_ms = ?, updated_at = ?, revision = revision + 1
       WHERE id = ? AND origin = 'catalog'`,
      [
        meta.title, meta.artist, meta.composer, meta.key, meta.source, meta.lyrics,
        song.sourceText, meta.bpm, meta.durationMs, now, song.id,
      ],
    )
  }
  for (const instrument of INSTRUMENTS) {
    await sql.run(
      `INSERT INTO instrument_parts (song_id, instrument, source_text, revision) VALUES (?, ?, ?, 1)
       ON CONFLICT(song_id, instrument) DO UPDATE SET source_text = excluded.source_text, revision = instrument_parts.revision + 1`,
      [song.id, instrument, song.sourceText],
    )
  }
}

export async function applySaturdayList20261205(sql: Sql): Promise<void> {
  for (const song of SONGS) {
    await upsertCatalogSong(sql, song)
  }
  const done = await sql.get<{ value: string }>(`SELECT value FROM app_meta WHERE key = ?`, [META_KEY])
  if (done) return
  await archiveReplacedDayList(sql, { listId: LIST_ID, weekday: 6 })
  await sql.run(`DELETE FROM setlist_items WHERE setlist_id = ?`, [LIST_ID])
  for (let position = 0; position < SONGS.length; position += 1) {
    const item = SONGS[position]!
    await sql.run(
      `INSERT INTO setlist_items (setlist_id, position, song_id, semitones) VALUES (?, ?, ?, ?)`,
      [LIST_ID, position, item.id, item.semitones],
    )
  }
  await sql.run(`UPDATE setlists SET service_date = ?, name = ? WHERE id = ?`, [
    SERVICE_DATE,
    serviceListTitle(6, SERVICE_DATE),
    LIST_ID,
  ])
  await sql.run(`INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, '1')`, [META_KEY])
}
